// EXPAY: EXJET's own payment records, gateway, ledger, reconciliation and
// payout controls. External rails sit behind replaceable provider adapters.
// This release ships sandbox adapters only: no live funds, no escrow, no
// stored balances, and no claim that a country or rail is supported live.
//
// Rules this module keeps:
// - Money is integer minor units with an explicit currency.
// - Every ledger transaction balances per currency and is idempotent.
// - Provider events are signature-checked, deduplicated and ranked so a late
//   or repeated event can never move a payment backwards or pay twice.
// - A payment notification never confirms a booking by itself; the booking
//   rules in bookings.ts decide that. A client-uploaded receipt changes nothing.
// - Payout details are tokenized; a changed payout account needs one person to
//   verify it and a different person to approve it before it is used.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { q, one, tx } from "../db";
import { type Actor, MktError, audit, conflict, forbidden, invalid, isFinance, isStaff, notFound, notify, notifyOrg, ref, requireFinance, requireOrgAccess, requireStaff } from "./core";
import { bpsOf, formatMoney, sum } from "./money";

// ------------------------------------------------------------ adapters
export type Method = "bank_transfer" | "card";
export type ProviderStart = { providerRef: string; instructions: Record<string, unknown> };
export interface PaymentProvider {
  name: string;
  live: false; // no live adapter exists in this release
  start(input: { intentRef: string; method: Method; currency: string; amountMinor: number }): ProviderStart;
  refund(input: { providerRef: string; refundRef: string; currency: string; amountMinor: number }): { providerRef: string };
  payout(input: { payoutRef: string; token: string; currency: string; amountMinor: number }): { providerRef: string };
  /** Sandbox rail cost assumption, labeled as such in reports. */
  costMinor(method: Method, amountMinor: number, currency: string): number;
}

const sandbox: PaymentProvider = {
  name: "expay_sandbox",
  live: false,
  start({ intentRef, method, currency, amountMinor }) {
    const providerRef = `sbx_${method === "card" ? "card" : "bank"}_${randomBytes(8).toString("hex")}`;
    if (method === "bank_transfer") {
      return { providerRef, instructions: {
        kind: "bank_transfer", sandbox: true, currency, amountMinor,
        beneficiary: "EXJET sandbox collection account (not a real account)",
        reference: intentRef,
        note: "Sandbox only. No real bank account is shown and no real transfer is possible. Funds count as cleared only when the bank rail reports them, never from an uploaded receipt.",
      } };
    }
    return { providerRef, instructions: { kind: "hosted_card", sandbox: true, currency, amountMinor, hostedPath: `/expay/sandbox/card/${providerRef}`, note: "Card details are entered only on the provider-hosted page. EXJET never sees or stores card numbers." } };
  },
  refund({ refundRef }) { return { providerRef: `sbx_rf_${refundRef}_${randomBytes(4).toString("hex")}` }; },
  payout({ payoutRef }) { return { providerRef: `sbx_po_${payoutRef}_${randomBytes(4).toString("hex")}` }; },
  costMinor(method, amountMinor, currency) {
    // Placeholder costs for reporting in staging only. Replace with the
    // contracted rates of the regulated provider before any live use.
    if (method === "card") return bpsOf(amountMinor, 290) + (currency === "JPY" ? 30 : 30);
    return currency === "JPY" ? 2500 : 2500;
  },
};

const PROVIDERS: Record<string, PaymentProvider> = { [sandbox.name]: sandbox };
export function provider(name = sandbox.name) {
  const p = PROVIDERS[name];
  if (!p) throw invalid(`Unknown payment provider ${name}`);
  return p;
}

// ------------------------------------------------------------- ledger
export type Account =
  | "cash_cleared" | "fx_clearing" | "supplier_payable" | "fee_revenue" | "ground_margin" | "tax_payable"
  | "payment_costs" | "payout_in_transit" | "refunds_payable" | "ops_chauffeur_expense" | "membership_revenue"
  | "loyalty_cost" | "partner_payable" | "hospitality_payable" | "supplier_recoverable";

type Entry = { account: Account; currency: string; debit?: number; credit?: number; orgId?: string | null; contractId?: string | null };

/** Post a balanced, idempotent ledger transaction. Returns false if it already exists. */
export async function post(kind: string, key: string, entries: Entry[], meta: { bookingId?: string | null; memo?: string; fx?: unknown } = {}) {
  const per = new Map<string, number>();
  for (const e of entries) {
    const d = e.debit ?? 0, c = e.credit ?? 0;
    if (!Number.isSafeInteger(d) || !Number.isSafeInteger(c) || d < 0 || c < 0 || (d === 0) === (c === 0)) throw new Error(`Bad ledger line ${JSON.stringify(e)}`);
    per.set(e.currency, (per.get(e.currency) ?? 0) + d - c);
  }
  for (const [cur, bal] of per) if (bal !== 0) throw new Error(`Unbalanced ledger transaction ${kind} in ${cur}: ${bal}`);
  return tx(async () => {
    const t = await one<{ id: string }>("insert into ledger_txns (kind, idempotency_key, booking_id, memo, fx) values ($1,$2,$3,$4,$5) on conflict (idempotency_key) do nothing returning id",
      [kind, key, meta.bookingId ?? null, meta.memo ?? null, meta.fx ? JSON.stringify(meta.fx) : null]);
    if (!t) return false;
    for (const e of entries.filter((x) => (x.debit ?? 0) + (x.credit ?? 0) > 0))
      await q("insert into ledger_entries (txn_id, account, org_id, booking_id, contract_id, currency, debit_minor, credit_minor) values ($1,$2,$3,$4,$5,$6,$7,$8)",
        [t.id, e.account, e.orgId ?? null, meta.bookingId ?? null, e.contractId ?? null, e.currency, e.debit ?? 0, e.credit ?? 0]);
    return true;
  });
}

/** Per currency and account: sum of debits minus credits. */
export async function balances(filter: { bookingId?: string; orgId?: string } = {}) {
  return q<{ account: string; currency: string; balance: string }>(
    `select account, currency, sum(debit_minor - credit_minor)::bigint balance from ledger_entries
      where ($1::uuid is null or booking_id = $1) and ($2::uuid is null or org_id = $2) group by account, currency order by account, currency`,
    [filter.bookingId ?? null, filter.orgId ?? null]);
}

/** Every transaction must balance per currency. Returns the unbalanced ones (should be empty). */
export async function ledgerCheck() {
  return q<{ txn_id: string; currency: string; diff: string }>(
    "select txn_id, currency, sum(debit_minor - credit_minor)::bigint diff from ledger_entries group by txn_id, currency having sum(debit_minor - credit_minor) <> 0");
}

// ------------------------------------------------------------ payments
type Intent = { id: string; ref: string; booking_id: string | null; checkout_id: string | null; method: Method; provider: string; provider_ref: string; currency: string; amount_minor: string; status: string; cleared_minor: string; refunded_minor: string; purpose: string; membership_invoice_id: string | null; last_event_at: string | null; instructions: Record<string, unknown> };

const RANK: Record<string, number> = { requires_action: 0, pending: 1, cleared: 2, failed: 2, cancelled: 2, returned: 3 };

export async function capabilityFor(currency: string, method: Method, country?: string | null) {
  const rows = await q<{ country: string; status: string; partner: string }>("select country, status, partner from payment_capabilities where currency = $1 and method = $2 and ($3::text is null or country = $3)", [currency, method, country ?? null]);
  const usable = rows.filter((r) => r.status !== "not_supported");
  return { available: usable.length > 0, live: usable.some((r) => r.status === "live_verified"), rows };
}

/** Default rail: bank transfer for jets, card for chauffeur. */
export function defaultMethod(kind: string): Method {
  return kind === "chauffeur" ? "card" : "bank_transfer";
}

/** Start (or return) the payment for the booking's signed, open checkout. */
export async function startBookingPayment(actor: Actor, bookingRef: string, opts: { method?: Method; now?: Date } = {}) {
  const b = await one<{ id: string; ref: string; user_id: string; kind: string; signature_status: string; payment_status: string; booking_status: string }>("select * from bookings where ref = $1", [bookingRef]);
  if (!b || (b.user_id !== actor.userId && !isStaff(actor))) throw notFound("Booking");
  if (b.booking_status === "cancelled") throw conflict("This booking is cancelled");
  if (b.signature_status !== "signed") throw invalid("Sign the agreement before paying");
  if (["cleared", "partially_refunded", "refunded"].includes(b.payment_status)) throw conflict("This booking is already paid");
  const now = opts.now ?? new Date();
  const c = await one<{ id: string; pay_currency: string; pay_total_minor: string; valid_until: string; tax_status: string }>(
    `select c.id, c.pay_currency, c.pay_total_minor, c.valid_until, c.tax_status from checkouts c join contract_documents d on d.checkout_id = c.id and d.status = 'signed'
      where c.booking_id = $1 and c.status = 'open' order by c.version desc limit 1`, [b.id]);
  if (!c) throw conflict("The signed price is no longer current. Review and sign the latest version.");
  if (c.tax_status !== "provided") throw invalid("Taxes are still being reviewed");
  const method = opts.method ?? defaultMethod(b.kind);
  const cap = await capabilityFor(c.pay_currency, method);
  if (!cap.available) throw invalid(`${method === "card" ? "Card" : "Bank transfer"} in ${c.pay_currency} is not available in this staging release`);
  const live = await one<Intent>("select * from payment_intents where checkout_id = $1 and status in ('requires_action','pending','cleared') order by created_at desc limit 1", [c.id]);
  if (live) {
    if (live.method === method) return { intent: live, created: false, sandbox: true };
    if (live.status !== "requires_action") throw conflict("A payment is already in progress for this booking");
    await q("update payment_intents set status = 'cancelled', updated_at = now() where id = $1", [live.id]);
  }
  if (new Date(c.valid_until) <= now) throw new MktError("expired", "The price has expired. Review the updated price and sign again.");
  const p = provider();
  const intentRef = ref("PAY");
  const started = p.start({ intentRef, method, currency: c.pay_currency, amountMinor: Number(c.pay_total_minor) });
  const intent = (await one<Intent>(
    `insert into payment_intents (ref, booking_id, checkout_id, method, provider, provider_ref, currency, amount_minor, idempotency_key, instructions, purpose)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'booking') returning *`,
    [intentRef, b.id, c.id, method, p.name, started.providerRef, c.pay_currency, Number(c.pay_total_minor), `booking:${c.id}:${method}:${Date.now()}`, JSON.stringify(started.instructions)]))!;
  await q("update bookings set payment_method = $2, payment_status = case when payment_status in ('unpaid','failed','returned') then 'pending' else payment_status end, updated_at = now() where id = $1", [b.id, method]);
  await audit(actor, "payment.started", "payment_intent", intent.id, { method, provider: p.name, sandbox: true });
  return { intent, created: true, sandbox: true };
}

export async function startMembershipPayment(actor: Actor, invoiceId: string, method: Method = "bank_transfer") {
  const inv = await one<{ id: string; user_id: string; currency: string; amount_minor: string; status: string }>("select i.*, m.user_id from membership_invoices i join memberships m on m.id = i.membership_id where i.id = $1", [invoiceId]);
  if (!inv || (inv.user_id !== actor.userId && !isStaff(actor))) throw notFound("Invoice");
  if (inv.status === "paid") throw conflict("This invoice is paid");
  const live = await one<Intent>("select * from payment_intents where membership_invoice_id = $1 and status not in ('failed','cancelled','returned')", [invoiceId]);
  if (live) return { intent: live, created: false, sandbox: true };
  const p = provider();
  const intentRef = ref("PAY");
  const started = p.start({ intentRef, method, currency: inv.currency, amountMinor: Number(inv.amount_minor) });
  const intent = (await one<Intent>(
    `insert into payment_intents (ref, method, provider, provider_ref, currency, amount_minor, idempotency_key, instructions, purpose, membership_invoice_id)
     values ($1,$2,$3,$4,$5,$6,$7,$8,'membership',$9) returning *`,
    [intentRef, method, p.name, started.providerRef, inv.currency, Number(inv.amount_minor), `membership:${invoiceId}`, JSON.stringify(started.instructions), invoiceId]))!;
  await audit(actor, "payment.started", "payment_intent", intent.id, { purpose: "membership", sandbox: true });
  return { intent, created: true, sandbox: true };
}

// --------------------------------------------------------- provider events
export type ProviderEvent = { id: string; type: string; object: string; amount_minor?: number; currency?: string; occurred_at: string; reason?: string };

let ephemeralWebhookSecret: string | null = null;
const webhookSecret = () => {
  const s = process.env.EXPAY_SANDBOX_WEBHOOK_SECRET;
  if (s) return s;
  if (process.env.VERCEL_ENV === "production") throw new Error("EXPAY_SANDBOX_WEBHOOK_SECRET is not set");
  // Random per process when unset, so no committed value can sign a webhook.
  if (!ephemeralWebhookSecret) ephemeralWebhookSecret = randomBytes(32).toString("hex");
  return ephemeralWebhookSecret;
};

export function signEvent(body: string, at = Math.floor(Date.now() / 1000)) {
  const sig = createHmac("sha256", webhookSecret()).update(`${at}.${body}`).digest("hex");
  return `t=${at},v1=${sig}`;
}

export function verifySignature(body: string, header: string | null, nowSec = Math.floor(Date.now() / 1000)) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(nowSec - t) > 300 || !parts.v1) return false;
  const expected = createHmac("sha256", webhookSecret()).update(`${t}.${body}`).digest("hex");
  const a = Buffer.from(expected), bb = Buffer.from(String(parts.v1));
  return a.length === bb.length && timingSafeEqual(a, bb);
}

/** Entry point for provider webhooks. The raw body is verified before parsing. */
export async function handleProviderWebhook(rawBody: string, signature: string | null, opts: { providerName?: string; nowSec?: number } = {}) {
  const pname = opts.providerName ?? sandbox.name;
  const valid = verifySignature(rawBody, signature, opts.nowSec);
  let ev: ProviderEvent;
  try { ev = JSON.parse(rawBody); } catch { return { result: "rejected" as const, detail: "Body is not JSON" }; }
  if (!valid) {
    if (ev?.id) await q("insert into provider_events (provider, event_id, type, object_ref, payload, signature_valid, result, detail) values ($1,$2,$3,$4,$5,false,'rejected','Bad signature') on conflict do nothing",
      [pname, `invalid:${String(ev.id).slice(0, 80)}:${Date.now()}`, String(ev.type ?? "unknown"), String(ev.object ?? ""), rawBody.slice(0, 10_000)]);
    return { result: "rejected" as const, detail: "Bad signature" };
  }
  return applyEvent(pname, ev);
}

async function applyEvent(pname: string, ev: ProviderEvent) {
  const ins = await one<{ id: string }>(
    "insert into provider_events (provider, event_id, type, object_ref, occurred_at, payload, signature_valid) values ($1,$2,$3,$4,$5,$6,true) on conflict (provider, event_id) do nothing returning id",
    [pname, ev.id, ev.type, ev.object, ev.occurred_at, JSON.stringify(ev)]);
  if (!ins) return { result: "duplicate" as const, detail: "Event already processed" };
  let out: { result: "applied" | "stale_ignored" | "exception"; detail: string };
  try {
    if (ev.type.startsWith("payment.")) out = await applyPaymentEvent(ev);
    else if (ev.type.startsWith("refund.")) out = await applyRefundEvent(ev);
    else if (ev.type.startsWith("payout.")) out = await applyPayoutEvent(ev);
    else out = { result: "exception", detail: `Unknown event type ${ev.type}` };
  } catch (e) {
    out = { result: "exception", detail: (e as Error).message };
  }
  await q("update provider_events set result = $2, detail = $3, processed_at = now() where id = $1", [ins.id, out.result, out.detail]);
  if (out.result === "exception") await q("insert into payment_exceptions (kind, ref, detail) values ('provider_event',$1,$2)", [ev.object, `${ev.type}: ${out.detail}`]);
  return out;
}

async function applyPaymentEvent(ev: ProviderEvent): Promise<{ result: "applied" | "stale_ignored" | "exception"; detail: string }> {
  const to = ev.type.slice("payment.".length);
  if (!(to in RANK)) return { result: "exception", detail: `Unknown payment status ${to}` };
  return tx(async () => {
    const i = await one<Intent>("select * from payment_intents where provider_ref = $1 for update", [ev.object]);
    if (!i) return { result: "exception" as const, detail: "No payment matches this event" };
    const at = new Date(ev.occurred_at);
    const from = i.status;
    // Ranking makes events order-independent: a lower-ranked or equal status
    // never overwrites a later one. "returned" only follows "cleared".
    if (RANK[to] < RANK[from] || (RANK[to] === RANK[from] && to !== from) || (to === "returned" && from !== "cleared") || from === to) {
      return { result: "stale_ignored" as const, detail: `Payment is ${from}; ${to} ignored` };
    }
    if (to === "cleared") {
      if (ev.currency !== i.currency || Number(ev.amount_minor) !== Number(i.amount_minor)) {
        await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('amount_mismatch',$1,$2,$3)",
          [i.booking_id, i.ref, `Expected ${formatMoney(Number(i.amount_minor), i.currency)}, provider reported ${ev.amount_minor} ${ev.currency}. Payment left uncleared for operations.`]);
        return { result: "exception" as const, detail: "Amount or currency does not match" };
      }
      await q("update payment_intents set status = 'cleared', cleared_minor = amount_minor, last_event_at = $2, updated_at = now() where id = $1", [i.id, at.toISOString()]);
      await onCleared({ ...i, status: "cleared" });
      return { result: "applied" as const, detail: `${from} to cleared` };
    }
    await q("update payment_intents set status = $2, last_event_at = $3, updated_at = now() where id = $1", [i.id, to, at.toISOString()]);
    if (i.purpose === "booking" && i.booking_id) {
      if (to === "pending") await q("update bookings set payment_status = 'pending', updated_at = now() where id = $1 and payment_status in ('unpaid','pending','failed')", [i.booking_id]);
      if (to === "failed") await q("update bookings set payment_status = 'failed', updated_at = now() where id = $1 and payment_status in ('unpaid','pending')", [i.booking_id]);
      if (to === "returned") await onReturned(i, ev.reason);
      const { recomputeBookingStatus } = await import("./bookings");
      await recomputeBookingStatus(i.booking_id);
    }
    return { result: "applied" as const, detail: `${from} to ${to}` };
  });
}

type CheckoutForLedger = { id: string; currency: string; lines: { kind: string; minor: number; included?: boolean; contractId?: string }[]; fee_minor: string; tax_minor: string; total_minor: string; pay_currency: string; pay_total_minor: string; fx: unknown; booking_id: string };

async function onCleared(i: Intent) {
  const p = provider(i.provider);
  if (i.purpose === "membership" && i.membership_invoice_id) {
    await post("membership_payment", `pay:${i.id}`, [
      { account: "cash_cleared", currency: i.currency, debit: Number(i.amount_minor) },
      { account: "membership_revenue", currency: i.currency, credit: Number(i.amount_minor) },
    ], { memo: `Membership invoice paid by ${i.ref}` });
    await postRailCost(i, p);
    const { onMembershipInvoicePaid } = await import("./membership");
    await onMembershipInvoicePaid(i.membership_invoice_id);
    return;
  }
  if (!i.booking_id || !i.checkout_id) return;
  const c = (await one<CheckoutForLedger>("select * from checkouts where id = $1", [i.checkout_id]))!;
  const contracts = await q<{ id: string; org_id: string; role: string; amount_minor: string; traveler_price_minor: string; cost_bearer: string; currency: string }>("select * from booking_contracts where booking_id = $1", [i.booking_id]);
  const cur = c.currency;
  const entries: Entry[] = [];
  if (c.pay_currency !== cur) {
    entries.push({ account: "cash_cleared", currency: c.pay_currency, debit: Number(c.pay_total_minor) });
    entries.push({ account: "fx_clearing", currency: c.pay_currency, credit: Number(c.pay_total_minor) });
    entries.push({ account: "fx_clearing", currency: cur, debit: Number(c.total_minor) });
  } else {
    entries.push({ account: "cash_cleared", currency: cur, debit: Number(c.total_minor) });
  }
  for (const ct of contracts) {
    const cost = Number(ct.amount_minor);
    if (ct.role === "air_carrier") { entries.push({ account: "supplier_payable", currency: ct.currency, credit: cost, orgId: ct.org_id, contractId: ct.id }); continue; }
    if (ct.cost_bearer === "exjet") {
      // Included car: no traveler charge, EXJET carries the supplier cost.
      entries.push({ account: "ops_chauffeur_expense", currency: ct.currency, debit: cost, orgId: ct.org_id, contractId: ct.id });
      entries.push({ account: "supplier_payable", currency: ct.currency, credit: cost, orgId: ct.org_id, contractId: ct.id });
      continue;
    }
    const price = Number(ct.traveler_price_minor);
    entries.push({ account: "supplier_payable", currency: ct.currency, credit: cost, orgId: ct.org_id, contractId: ct.id });
    if (price > cost) entries.push({ account: "ground_margin", currency: ct.currency, credit: price - cost, contractId: ct.id });
    if (price < cost) entries.push({ account: "ops_chauffeur_expense", currency: ct.currency, debit: cost - price, contractId: ct.id });
  }
  entries.push({ account: "fee_revenue", currency: cur, credit: Number(c.fee_minor) });
  entries.push({ account: "tax_payable", currency: cur, credit: Number(c.tax_minor) });
  await post("booking_payment", `pay:${i.id}`, entries.filter((e) => (e.debit ?? 0) + (e.credit ?? 0) > 0), { bookingId: i.booking_id, memo: `Payment ${i.ref} cleared`, fx: c.fx });
  await postRailCost(i, p);
  await q("update checkouts set status = 'paid' where id = $1 and status = 'open'", [c.id]);
  await q("update bookings set payment_status = 'cleared', updated_at = now() where id = $1", [i.booking_id]);
  const b = (await one<{ ref: string; user_id: string }>("select ref, user_id from bookings where id = $1", [i.booking_id]))!;
  await notify({ kind: "payment_cleared", userId: b.user_id, subject: `Payment cleared for ${b.ref}`, body: "Your payment has cleared (sandbox). Your booking is confirmed once every supplier confirms.", related: b.ref });
  const { recomputeBookingStatus } = await import("./bookings");
  await recomputeBookingStatus(i.booking_id);
  try { const { awardPendingForBooking } = await import("./loyalty"); await awardPendingForBooking(i.booking_id); } catch (e) { await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('loyalty',$1,$2,$3)", [i.booking_id, i.ref, (e as Error).message]); }
}

async function postRailCost(i: Intent, p: PaymentProvider) {
  const cost = p.costMinor(i.method, Number(i.amount_minor), i.currency);
  if (cost > 0) await post("payment_cost", `cost:${i.id}`, [
    { account: "payment_costs", currency: i.currency, debit: cost },
    { account: "cash_cleared", currency: i.currency, credit: cost },
  ], { bookingId: i.booking_id, memo: `Sandbox rail cost assumption for ${i.ref}` });
}

async function onReturned(i: Intent, reason?: string) {
  if (!i.booking_id) return;
  // Reverse the cleared payment entries exactly.
  const lines = await q<{ account: Account; currency: string; debit_minor: string; credit_minor: string; org_id: string | null; contract_id: string | null }>(
    "select e.account, e.currency, e.debit_minor, e.credit_minor, e.org_id, e.contract_id from ledger_entries e join ledger_txns t on t.id = e.txn_id where t.idempotency_key = $1", [`pay:${i.id}`]);
  if (lines.length) await post("payment_return", `return:${i.id}`, lines.map((l) => ({ account: l.account, currency: l.currency, debit: Number(l.credit_minor) || undefined, credit: Number(l.debit_minor) || undefined, orgId: l.org_id, contractId: l.contract_id })), { bookingId: i.booking_id, memo: `Payment ${i.ref} returned` });
  await q("update bookings set payment_status = 'returned', updated_at = now() where id = $1", [i.booking_id]);
  await q("update payouts set status = 'cancelled', updated_at = now() where contract_id in (select id from booking_contracts where booking_id = $1) and status in ('pending_review','approved')", [i.booking_id]);
  const sent = await q<{ ref: string }>("select p.ref from payouts p join booking_contracts c on c.id = p.contract_id where c.booking_id = $1 and p.status in ('initiated','paid')", [i.booking_id]);
  await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('payment_returned',$1,$2,$3)", [i.booking_id, i.ref,
    `The bank returned this payment${reason ? ` (${reason})` : ""}. Booking moved back to awaiting payment.${sent.length ? ` Payouts already sent: ${sent.map((s) => s.ref).join(", ")}. Operations must recover or settle these.` : ""}`]);
  await q("update chauffeur_rides set status = 'requested' where booking_id = $1 and status = 'confirmed'", [i.booking_id]);
  await q("update booking_contracts set confirmation_status = 'pending' where booking_id = $1", [i.booking_id]);
  await q("update bookings set booking_status = 'awaiting_payment', confirmed_at = null where id = $1 and booking_status in ('confirmed','awaiting_supplier_confirmation')", [i.booking_id]);
  try { const { reverseForBooking } = await import("./loyalty"); await reverseForBooking(i.booking_id, "payment_returned"); } catch { /* loyalty is best effort here, recorded below */ }
}

/** Sandbox helper: build a signed event and send it through the real webhook path. */
export async function sandboxEvent(type: string, object: string, extra: Partial<ProviderEvent> = {}) {
  const i = type.startsWith("payment.") ? await one<Intent>("select * from payment_intents where provider_ref = $1", [object]) : null;
  const ev: ProviderEvent = { id: extra.id ?? `evt_${randomBytes(8).toString("hex")}`, type, object, occurred_at: extra.occurred_at ?? new Date().toISOString(),
    amount_minor: extra.amount_minor ?? (i ? Number(i.amount_minor) : undefined), currency: extra.currency ?? i?.currency, reason: extra.reason };
  const body = JSON.stringify(ev);
  return { event: ev, outcome: await handleProviderWebhook(body, signEvent(body)) };
}

/** The traveler completes the provider-hosted sandbox card page. */
export async function completeSandboxCard(actor: Actor, providerRef: string, outcome: "approve" | "decline") {
  const i = await one<Intent & { user_id: string | null }>(
    "select p.*, coalesce(b.user_id, mm.user_id) user_id from payment_intents p left join bookings b on b.id = p.booking_id left join membership_invoices mi on mi.id = p.membership_invoice_id left join memberships mm on mm.id = mi.membership_id where p.provider_ref = $1", [providerRef]);
  if (!i || (i.user_id !== actor.userId && !isStaff(actor))) throw notFound("Payment");
  if (i.method !== "card") throw invalid("Not a card payment");
  return sandboxEvent(outcome === "approve" ? "payment.cleared" : "payment.failed", providerRef);
}

// ------------------------------------------------------------- refunds
export type RefundAllocation = { fee: number; tax: number; suppliers: { contractId: string; minor: number }[]; exjetGoodwill?: number };

export async function createRefund(actor: Actor, bookingRef: string, input: { amountMinor: number; reason: string; allocation: RefundAllocation; idempotencyKey: string }) {
  requireFinance(actor);
  if (input.reason.trim().length < 5) throw invalid("Give a reason for the refund");
  const b = await one<{ id: string; ref: string; user_id: string }>("select id, ref, user_id from bookings where ref = $1", [bookingRef]);
  if (!b) throw notFound("Booking");
  const existing = await one<{ id: string; ref: string; status: string }>("select id, ref, status from refunds where idempotency_key = $1", [input.idempotencyKey]);
  if (existing) return { refund: existing, created: false };
  return tx(async () => {
    const i = await one<Intent>("select * from payment_intents where booking_id = $1 and status = 'cleared' for update", [b.id]);
    if (!i) throw conflict("There is no cleared payment to refund");
    const c = (await one<CheckoutForLedger>("select * from checkouts where id = $1", [i.checkout_id]))!;
    if (c.pay_currency !== c.currency) throw conflict("Refunds on a converted payment need a fresh rate. Handle this one manually in operations.");
    const a = input.allocation;
    const supplierTotal = sum(a.suppliers.map((s) => s.minor));
    const total = a.fee + a.tax + supplierTotal + (a.exjetGoodwill ?? 0);
    if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0) throw invalid("Refund amount must be more than zero");
    if (total !== input.amountMinor) throw invalid("The refund allocation must add up to the refund amount");
    const remaining = Number(i.cleared_minor) - Number(i.refunded_minor);
    if (input.amountMinor > remaining) throw invalid(`Only ${formatMoney(remaining, i.currency)} remains refundable`);
    const already = await refundedByAccount(b.id);
    if (a.fee > Number(c.fee_minor) - already.fee) throw invalid("Fee refund exceeds the fee collected");
    if (a.tax > Number(c.tax_minor) - already.tax) throw invalid("Tax refund exceeds the tax collected");
    const contracts = await q<{ id: string; org_id: string; amount_minor: string }>("select id, org_id, amount_minor from booking_contracts where booking_id = $1", [b.id]);
    for (const s of a.suppliers) {
      const ct = contracts.find((x) => x.id === s.contractId);
      if (!ct) throw invalid("Unknown supplier contract");
      if (s.minor > Number(ct.amount_minor) - (already.suppliers[s.contractId] ?? 0)) throw invalid("Supplier refund exceeds what is owed to that supplier");
    }
    const rf = (await one<{ id: string; ref: string; status: string }>(
      "insert into refunds (ref, booking_id, payment_intent_id, currency, amount_minor, allocation, reason, idempotency_key, created_by) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id, ref, status",
      [ref("RFD"), b.id, i.id, i.currency, input.amountMinor, JSON.stringify(a), input.reason.trim(), input.idempotencyKey, actor.userId]))!;
    const entries: Entry[] = [{ account: "refunds_payable", currency: i.currency, credit: input.amountMinor }];
    if (a.fee) entries.push({ account: "fee_revenue", currency: i.currency, debit: a.fee });
    if (a.tax) entries.push({ account: "tax_payable", currency: i.currency, debit: a.tax });
    if (a.exjetGoodwill) entries.push({ account: "ops_chauffeur_expense", currency: i.currency, debit: a.exjetGoodwill });
    for (const s of a.suppliers) {
      const ct = contracts.find((x) => x.id === s.contractId)!;
      const payout = await one<{ id: string; status: string; amount_minor: string }>("select id, status, amount_minor from payouts where contract_id = $1", [s.contractId]);
      if (payout && ["initiated", "paid"].includes(payout.status)) {
        // Supplier was already paid: the refund is owed back by the supplier.
        entries.push({ account: "supplier_recoverable", currency: i.currency, debit: s.minor, orgId: ct.org_id, contractId: ct.id });
        await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('supplier_recovery',$1,$2,$3)", [b.id, rf.ref, `Recover ${formatMoney(s.minor, i.currency)} from the supplier; payout already sent.`]);
      } else {
        entries.push({ account: "supplier_payable", currency: i.currency, debit: s.minor, orgId: ct.org_id, contractId: ct.id });
        if (payout && ["pending_review", "approved"].includes(payout.status))
          await q("update payouts set amount_minor = greatest(amount_minor - $2, 0), status = 'pending_review', approved_by = null, approved_at = null, updated_at = now() where id = $1", [payout.id, s.minor]);
      }
    }
    await post("refund_created", `refund:${rf.id}`, entries, { bookingId: b.id, memo: `Refund ${rf.ref}: ${input.reason.trim()}` });
    const sent = provider(i.provider).refund({ providerRef: i.provider_ref, refundRef: rf.ref, currency: i.currency, amountMinor: input.amountMinor });
    await q("update refunds set provider_ref = $2 where id = $1", [rf.id, sent.providerRef]);
    await q("update payment_intents set refunded_minor = refunded_minor + $2, updated_at = now() where id = $1", [i.id, input.amountMinor]);
    const full = Number(i.refunded_minor) + input.amountMinor >= Number(i.cleared_minor);
    await q("update bookings set payment_status = $2, updated_at = now() where id = $1", [b.id, full ? "refunded" : "partially_refunded"]);
    await audit(actor, "refund.created", "refund", rf.id, { amount: input.amountMinor, currency: i.currency });
    await notify({ kind: "refund", userId: b.user_id, subject: `Refund started for ${b.ref}`, body: `A refund of ${formatMoney(input.amountMinor, i.currency)} is on its way (sandbox).`, related: b.ref });
    try { const { reverseForBooking } = await import("./loyalty"); await reverseForBooking(b.id, full ? "refunded" : "partially_refunded", full ? undefined : input.amountMinor); } catch (e) {
      await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('loyalty',$1,$2,$3)", [b.id, rf.ref, (e as Error).message]);
    }
    return { refund: { ...rf, provider_ref: sent.providerRef }, created: true };
  });
}

async function refundedByAccount(bookingId: string) {
  const rows = await q<{ allocation: RefundAllocation }>("select allocation from refunds where booking_id = $1 and status <> 'failed'", [bookingId]);
  const out = { fee: 0, tax: 0, suppliers: {} as Record<string, number> };
  for (const r of rows) {
    out.fee += r.allocation.fee; out.tax += r.allocation.tax;
    for (const s of r.allocation.suppliers) out.suppliers[s.contractId] = (out.suppliers[s.contractId] ?? 0) + s.minor;
  }
  return out;
}

async function applyRefundEvent(ev: ProviderEvent): Promise<{ result: "applied" | "stale_ignored" | "exception"; detail: string }> {
  const r = await one<{ id: string; status: string; currency: string; amount_minor: string; booking_id: string; payment_intent_id: string }>("select * from refunds where provider_ref = $1", [ev.object]);
  if (!r) return { result: "exception", detail: "No refund matches this event" };
  if (r.status !== "pending") return { result: "stale_ignored", detail: `Refund already ${r.status}` };
  if (ev.type === "refund.settled") {
    await post("refund_settled", `refund_settled:${r.id}`, [
      { account: "refunds_payable", currency: r.currency, debit: Number(r.amount_minor) },
      { account: "cash_cleared", currency: r.currency, credit: Number(r.amount_minor) },
    ], { bookingId: r.booking_id, memo: "Refund settled" });
    await q("update refunds set status = 'settled' where id = $1", [r.id]);
    return { result: "applied", detail: "Refund settled" };
  }
  if (ev.type === "refund.failed") {
    await q("update refunds set status = 'failed' where id = $1", [r.id]);
    await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('refund_failed',$1,$2,'The provider could not send this refund. Retry or pay it another way.')", [r.booking_id, ev.object]);
    return { result: "applied", detail: "Refund failed, left for operations" };
  }
  return { result: "exception", detail: `Unknown refund event ${ev.type}` };
}

// ------------------------------------------------------------- payouts
export async function queuePayoutsForBooking(bookingId: string) {
  const contracts = await q<{ id: string; org_id: string; currency: string; amount_minor: string }>("select id, org_id, currency, amount_minor from booking_contracts where booking_id = $1", [bookingId]);
  for (const c of contracts) {
    if (Number(c.amount_minor) <= 0) continue;
    const refunded = (await refundedByAccount(bookingId)).suppliers[c.id] ?? 0;
    await q("insert into payouts (ref, org_id, contract_id, currency, amount_minor) values ($1,$2,$3,$4,$5) on conflict (contract_id) do nothing",
      [ref("PO"), c.org_id, c.id, c.currency, Math.max(Number(c.amount_minor) - refunded, 0)]);
  }
}

async function usablePayoutAccount(orgId: string, currency: string) {
  return one<{ id: string; token: string; account_last4: string; bank_name: string }>(
    "select id, token, account_last4, bank_name from payout_accounts where org_id = $1 and currency = $2 and status = 'verified' and approved_at is not null order by version desc limit 1", [orgId, currency]);
}

export async function approvePayout(actor: Actor, payoutId: string) {
  requireFinance(actor);
  const p = await one<{ id: string; org_id: string; currency: string; status: string; booking_status: string; payment_status: string; amount_minor: string }>(
    "select p.*, b.booking_status, b.payment_status from payouts p join booking_contracts c on c.id = p.contract_id join bookings b on b.id = c.booking_id where p.id = $1", [payoutId]);
  if (!p) throw notFound("Payout");
  if (p.status !== "pending_review") throw conflict(`This payout is ${p.status.replace("_", " ")}`);
  if (!["cleared", "partially_refunded"].includes(p.payment_status)) throw conflict("The traveler's payment has not cleared");
  if (p.booking_status !== "confirmed" && p.booking_status !== "completed") throw conflict("The booking is not confirmed");
  const acct = await usablePayoutAccount(p.org_id, p.currency);
  if (!acct) throw conflict(`The supplier has no verified and approved ${p.currency} payout account`);
  await q("update payouts set status = 'approved', payout_account_id = $2, approved_by = $3, approved_at = now(), updated_at = now() where id = $1", [p.id, acct.id, actor.userId]);
  await audit(actor, "payout.approved", "payout", p.id, { account: acct.id });
}

export async function initiatePayout(actor: Actor, payoutId: string) {
  requireFinance(actor);
  return tx(async () => {
    const p = await one<{ id: string; ref: string; org_id: string; contract_id: string; currency: string; status: string; amount_minor: string; payout_account_id: string | null; approved_by: string | null; booking_id: string }>(
      "select p.*, c.booking_id from payouts p join booking_contracts c on c.id = p.contract_id where p.id = $1 for update of p", [payoutId]);
    if (!p) throw notFound("Payout");
    if (p.status !== "approved") throw conflict("Approve the payout first");
    const acct = await usablePayoutAccount(p.org_id, p.currency);
    if (!acct || acct.id !== p.payout_account_id) throw conflict("The payout account changed after approval. Review the payout again.");
    const sent = provider().payout({ payoutRef: p.ref, token: acct.token, currency: p.currency, amountMinor: Number(p.amount_minor) });
    await q("update payouts set status = 'initiated', provider_ref = $2, updated_at = now() where id = $1", [p.id, sent.providerRef]);
    if (Number(p.amount_minor) > 0) await post("payout_initiated", `payout:${p.id}`, [
      { account: "supplier_payable", currency: p.currency, debit: Number(p.amount_minor), orgId: p.org_id, contractId: p.contract_id },
      { account: "payout_in_transit", currency: p.currency, credit: Number(p.amount_minor), orgId: p.org_id, contractId: p.contract_id },
    ], { bookingId: p.booking_id, memo: `Payout ${p.ref} sent (sandbox)` });
    await audit(actor, "payout.initiated", "payout", p.id, { provider: "expay_sandbox" });
    return { providerRef: sent.providerRef };
  });
}

async function applyPayoutEvent(ev: ProviderEvent): Promise<{ result: "applied" | "stale_ignored" | "exception"; detail: string }> {
  const p = await one<{ id: string; ref: string; org_id: string; contract_id: string; currency: string; status: string; amount_minor: string; booking_id: string }>(
    "select p.*, c.booking_id from payouts p join booking_contracts c on c.id = p.contract_id where p.provider_ref = $1", [ev.object]);
  if (!p) return { result: "exception", detail: "No payout matches this event" };
  if (p.status !== "initiated") return { result: "stale_ignored", detail: `Payout already ${p.status}` };
  if (ev.type === "payout.paid") {
    await post("payout_paid", `payout_paid:${p.id}`, [
      { account: "payout_in_transit", currency: p.currency, debit: Number(p.amount_minor), orgId: p.org_id, contractId: p.contract_id },
      { account: "cash_cleared", currency: p.currency, credit: Number(p.amount_minor) },
    ], { bookingId: p.booking_id, memo: `Payout ${p.ref} paid (sandbox)` });
    await q("update payouts set status = 'paid', updated_at = now() where id = $1", [p.id]);
    await notifyOrg(p.org_id, "payout", `Payout ${p.ref} sent`, `${formatMoney(Number(p.amount_minor), p.currency)} was paid (sandbox).`, p.ref);
    return { result: "applied", detail: "Payout paid" };
  }
  if (ev.type === "payout.failed") {
    await post("payout_failed", `payout_failed:${p.id}`, [
      { account: "payout_in_transit", currency: p.currency, debit: Number(p.amount_minor), orgId: p.org_id, contractId: p.contract_id },
      { account: "supplier_payable", currency: p.currency, credit: Number(p.amount_minor), orgId: p.org_id, contractId: p.contract_id },
    ], { bookingId: p.booking_id, memo: `Payout ${p.ref} failed` });
    await q("update payouts set status = 'failed', updated_at = now() where id = $1", [p.id]);
    await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('payout_failed',$1,$2,'Payout failed. Check the payout account before trying again.')", [p.booking_id, p.ref]);
    return { result: "applied", detail: "Payout failed" };
  }
  return { result: "exception", detail: `Unknown payout event ${ev.type}` };
}

// ------------------------------------------------------- payout accounts
/**
 * A supplier submits payout details. The account number goes to the provider
 * for tokenization; EXJET keeps only the token and the last four digits.
 */
export async function submitPayoutAccount(actor: Actor, orgId: string, input: { currency: string; country: string; bankName: string; accountNumber: string }) {
  requireOrgAccess(actor, orgId, ["owner"]);
  const digits = input.accountNumber.replace(/[\s-]/g, "");
  if (!/^[A-Z0-9]{6,34}$/i.test(digits)) throw invalid("Enter a valid account number or IBAN");
  if (!/^[A-Z]{3}$/.test(input.currency) || !/^[A-Z]{2}$/.test(input.country)) throw invalid("Choose a currency and country");
  const token = `tok_sbx_${randomBytes(12).toString("hex")}`; // sandbox tokenization; the number is not stored
  const last = (await one<{ v: number | null }>("select max(version) v from payout_accounts where org_id = $1", [orgId]))!;
  const row = (await one<{ id: string; version: number }>(
    "insert into payout_accounts (org_id, version, currency, country, bank_name, account_last4, token, submitted_by) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id, version",
    [orgId, Number(last.v ?? 0) + 1, input.currency, input.country, input.bankName.trim().slice(0, 120), digits.slice(-4), token, actor.userId]))!;
  await audit(actor, "payout_account.submitted", "payout_account", row.id, { version: row.version, last4: digits.slice(-4) });
  await q("insert into payment_exceptions (kind, ref, detail) values ('payout_details_changed',$1,$2)", [row.id,
    "New payout details submitted. Verify them by calling the supplier's verified quote desk at the number on file (not a number in the request), then have a second person approve."]);
  return row;
}

export async function verifyPayoutAccount(actor: Actor, accountId: string, method: string) {
  requireStaff(actor);
  if (method.trim().length < 10) throw invalid("Describe how the details were verified, for example a call back to the number on file");
  const a = await one<{ id: string; status: string; submitted_by: string | null }>("select id, status, submitted_by from payout_accounts where id = $1", [accountId]);
  if (!a) throw notFound("Payout account");
  if (a.status !== "pending_verification") throw conflict("This payout account is not waiting for verification");
  await q("update payout_accounts set verified_by = $2, verification_method = $3, verified_at = now() where id = $1", [accountId, actor.userId, method.trim()]);
  await audit(actor, "payout_account.verified", "payout_account", accountId, { method: method.trim() });
}

export async function approvePayoutAccount(actor: Actor, accountId: string) {
  requireFinance(actor);
  const a = await one<{ id: string; org_id: string; currency: string; verified_by: string | null; status: string }>("select * from payout_accounts where id = $1", [accountId]);
  if (!a) throw notFound("Payout account");
  if (!a.verified_by) throw conflict("Verify the details before approving");
  if (a.verified_by === actor.userId) throw forbidden("A different person must approve payout details they verified");
  if (a.status !== "pending_verification") throw conflict("This payout account is not waiting for approval");
  await tx(async () => {
    await q("update payout_accounts set status = 'superseded' where org_id = $1 and currency = $2 and status = 'verified'", [a.org_id, a.currency]);
    await q("update payout_accounts set status = 'verified', approved_by = $2, approved_at = now() where id = $1", [accountId, actor.userId]);
    // Approved payouts tied to an older account go back for review.
    await q("update payouts set status = 'pending_review', approved_by = null, approved_at = null, payout_account_id = null, updated_at = now() where org_id = $1 and currency = $2 and status = 'approved'", [a.org_id, a.currency]);
  });
  await audit(actor, "payout_account.approved", "payout_account", accountId, {});
}

// --------------------------------------------------------- reconciliation
export async function importStatement(actor: Actor, input: { provider?: string; statementDate: string; lines: { providerRef: string; currency: string; amountMinor: number; description?: string }[] }) {
  requireFinance(actor);
  const pname = input.provider ?? sandbox.name;
  let matched = 0, exceptions = 0, duplicates = 0;
  for (const l of input.lines) {
    const ins = await one<{ id: string }>(
      "insert into statement_lines (provider, statement_date, provider_ref, currency, amount_minor, description) values ($1,$2,$3,$4,$5,$6) on conflict do nothing returning id",
      [pname, input.statementDate, l.providerRef, l.currency, l.amountMinor, l.description ?? null]);
    if (!ins) { duplicates++; continue; }
    const i = await one<{ id: string; amount_minor: string; currency: string; status: string }>("select id, amount_minor, currency, status from payment_intents where provider_ref = $1", [l.providerRef]);
    if (i && i.currency === l.currency && Number(i.amount_minor) === l.amountMinor && i.status === "cleared") {
      await q("update statement_lines set match_status = 'matched', matched_intent_id = $2 where id = $1", [ins.id, i.id]); matched++;
    } else {
      const note = !i ? "No EXPAY payment has this reference" : i.status !== "cleared" ? `EXPAY shows this payment as ${i.status}` : "Amount or currency differs";
      await q("update statement_lines set match_status = 'exception', matched_intent_id = $2, note = $3 where id = $1", [ins.id, i?.id ?? null, note]); exceptions++;
    }
  }
  await audit(actor, "reconciliation.imported", "statement", null, { matched, exceptions, duplicates });
  return { matched, exceptions, duplicates };
}

export async function reconciliation(actor: Actor) {
  requireFinance(actor);
  const unmatchedCleared = await q<{ ref: string; currency: string; amount_minor: string }>(
    "select p.ref, p.currency, p.amount_minor from payment_intents p where p.status = 'cleared' and not exists (select 1 from statement_lines s where s.matched_intent_id = p.id and s.match_status = 'matched')");
  const lines = await q<{ provider_ref: string; currency: string; amount_minor: string; match_status: string; note: string | null; statement_date: string }>("select * from statement_lines order by statement_date desc, created_at desc limit 200");
  return { unmatchedCleared, lines, unbalanced: await ledgerCheck() };
}

export async function exceptions(actor: Actor, status: "open" | "resolved" = "open") {
  requireStaff(actor);
  return q<{ id: string; kind: string; ref: string | null; detail: string; created_at: string }>("select id, kind, ref, detail, created_at from payment_exceptions where status = $1 order by created_at desc limit 200", [status]);
}

export async function resolveException(actor: Actor, id: string) {
  requireStaff(actor);
  await q("update payment_exceptions set status = 'resolved', resolved_by = $2 where id = $1", [id, actor.userId]);
  await audit(actor, "payment_exception.resolved", "payment_exception", id, {});
}

// ------------------------------------------------------------- metrics
/**
 * Reported separately per currency, from the ledger. GMV is the value of
 * cleared bookings; fee, membership and margin are EXJET revenue; payouts and
 * internal transfers are never counted as revenue. All values are sandbox.
 */
export async function metrics(actor: Actor) {
  if (!isFinance(actor) && !isStaff(actor)) throw forbidden();
  const acct = await q<{ account: string; currency: string; debit: string; credit: string }>(
    "select account, currency, sum(debit_minor)::bigint debit, sum(credit_minor)::bigint credit from ledger_entries group by account, currency");
  const net = (a: string, cur: string, side: "credit" | "debit") => {
    const r = acct.find((x) => x.account === a && x.currency === cur);
    if (!r) return 0;
    return side === "credit" ? Number(r.credit) - Number(r.debit) : Number(r.debit) - Number(r.credit);
  };
  const gmv = await q<{ currency: string; gmv: string; bookings: string }>(
    `select c.currency, sum(c.subtotal_minor)::bigint gmv, count(*)::bigint bookings from checkouts c join bookings b on b.id = c.booking_id
      where c.status = 'paid' and b.payment_status in ('cleared','partially_refunded','refunded') group by c.currency`);
  const currencies = [...new Set([...acct.map((a) => a.currency), ...gmv.map((g) => g.currency)])].sort();
  return {
    sandbox: true,
    note: "Sandbox data from staging test flows. Not live results and not projections.",
    byCurrency: currencies.map((cur) => ({
      currency: cur,
      gmv: Number(gmv.find((g) => g.currency === cur)?.gmv ?? 0),
      bookings: Number(gmv.find((g) => g.currency === cur)?.bookings ?? 0),
      feeRevenue: net("fee_revenue", cur, "credit"),
      groundMargin: net("ground_margin", cur, "credit"),
      membershipRevenue: net("membership_revenue", cur, "credit"),
      paymentCosts: net("payment_costs", cur, "debit"),
      rewardsCosts: net("loyalty_cost", cur, "debit"),
      includedGroundCost: net("ops_chauffeur_expense", cur, "debit"),
      supplierPayables: net("supplier_payable", cur, "credit"),
      payoutsInTransit: net("payout_in_transit", cur, "credit"),
      taxPayable: net("tax_payable", cur, "credit"),
      refundsPayable: net("refunds_payable", cur, "credit"),
      cash: net("cash_cleared", cur, "debit"),
    })),
  };
}

export async function payoutsQueue(actor: Actor) {
  requireFinance(actor);
  return q<{ id: string; ref: string; org_name: string; booking_ref: string; currency: string; amount_minor: string; status: string; booking_status: string; payment_status: string; has_account: boolean }>(
    `select p.id, p.ref, coalesce(o.trade_name, o.legal_name) org_name, b.ref booking_ref, p.currency, p.amount_minor, p.status, b.booking_status, b.payment_status,
            exists (select 1 from payout_accounts a where a.org_id = p.org_id and a.currency = p.currency and a.status = 'verified' and a.approved_at is not null) has_account
       from payouts p join organizations o on o.id = p.org_id join booking_contracts c on c.id = p.contract_id join bookings b on b.id = c.booking_id order by p.created_at desc limit 200`);
}

export async function supplierPayouts(actor: Actor, orgId: string) {
  requireOrgAccess(actor, orgId);
  return q<{ ref: string; booking_ref: string; currency: string; amount_minor: string; status: string; updated_at: string }>(
    "select p.ref, b.ref booking_ref, p.currency, p.amount_minor, p.status, p.updated_at from payouts p join booking_contracts c on c.id = p.contract_id join bookings b on b.id = c.booking_id where p.org_id = $1 order by p.created_at desc", [orgId]);
}

export async function paymentsForBooking(bookingId: string) {
  return q<{ ref: string; method: string; status: string; currency: string; amount_minor: string; refunded_minor: string; instructions: Record<string, unknown>; provider_ref: string; created_at: string }>(
    "select ref, method, status, currency, amount_minor, refunded_minor, instructions, provider_ref, created_at from payment_intents where booking_id = $1 order by created_at desc", [bookingId]);
}
