"use server";
// EXJET operations and finance actions. Every function below re-checks the
// actor's role on the server; hiding a button is never the only control.
import { headers } from "next/headers";
import { one } from "@/lib/db";
import { actionActor, run, str } from "@/lib/mkt/actions-util";
import { reviewShortlist, sendRfqs, receiveInboundEmail, matchInbound, ignoreInbound, quoteFromEmail, TEST_INBOX } from "@/lib/mkt/rfq";
import { recordApproval, publishOffer } from "@/lib/mkt/offers";
import { setLegFbo, confirmFulfillment, recordChange, cancelBooking } from "@/lib/mkt/bookings";
import { sandboxEvent, createRefund, approvePayout, initiatePayout, resolveException, importStatement, queuePayoutsForBooking } from "@/lib/mkt/expay";
import { completeBooking } from "@/lib/mkt/loyalty";
import { approveForRfq } from "@/lib/mkt/operators";
import { invalid, isFinance, forbidden } from "@/lib/mkt/core";
import { toMinor } from "@/lib/mkt/money";

const back = (f: FormData, d = "/ops") => { const b = str(f, "back"); return b.startsWith("/ops") ? b : d; };

async function baseUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
}

export async function shortlistAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f), "Shortlist saved.", async () => {
    const approve = f.getAll("approve").map(String);
    const all = f.getAll("candidate").map(String);
    await reviewShortlist(actor, str(f, "requestId"), approve, all.filter((x) => !approve.includes(x)));
  });
}

export async function sendRfqsAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f), "", async () => {
    const sent = await sendRfqs(actor, str(f, "requestId"), { baseUrl: await baseUrl() });
    return `${sent.length} RFQ${sent.length === 1 ? "" : "s"} recorded in the staging email sink. Nothing was delivered to a real mailbox.`;
  });
}

export async function testInboundAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/inbound"), "Test email received into the staging inbox.", async () => {
    if (!actor.role || !["admin", "ops"].includes(actor.role)) throw forbidden();
    await receiveInboundEmail({ messageId: `test-${Date.now()}@inbox.exjet.test`, from: str(f, "from"), to: TEST_INBOX, subject: str(f, "subject"), body: str(f, "body"), isTest: true, mailbox: TEST_INBOX });
  });
}

export async function matchInboundAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/inbound"), "Email matched to the RFQ.", () => matchInbound(actor, str(f, "emailId"), str(f, "rfqRef")));
}

export async function ignoreInboundAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/inbound"), "Email marked as not a quote.", () => ignoreInbound(actor, str(f, "emailId")));
}

export async function quoteFromEmailAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/inbound"), "Quote entered. It stays unpublished until reviewed and approved.", async () => {
    const seqs = str(f, "seqs").split(",").map(Number).filter(Boolean);
    const [unitId, modelId] = str(f, "unit").split("|");
    const tax = str(f, "taxAmount");
    await quoteFromEmail(actor, str(f, "emailId"), {
      aircraftModelId: modelId, aircraftUnitId: unitId || undefined, currency: str(f, "currency"), seats: str(f, "seats"),
      legPrices: seqs.map((seq) => ({ seq, amount: str(f, `price_${seq}`) })),
      schedule: seqs.map((seq) => ({ seq, departLocal: str(f, `dep_${seq}`), arriveLocal: str(f, `arr_${seq}`) })),
      taxLines: tax && Number(tax) > 0 ? [{ label: str(f, "taxLabel") || "Taxes and fees", amount: tax }] : [],
      terms: { cancellation: str(f, "cancellation") }, includesChauffeur: f.get("includesChauffeur") === "on",
      validUntil: new Date(`${str(f, "validUntil")}Z`).toISOString(),
      ...(str(f, "approvalName") && str(f, "approvalRole") ? { approval: { name: str(f, "approvalName"), role: str(f, "approvalRole") } } : {}),
    });
  });
}

export async function approvalAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f), "Operator approval recorded.", () => recordApproval(actor, str(f, "versionId"), { name: str(f, "name"), role: str(f, "role") === "dispatch" ? "dispatch" : "owner" }));
}

export async function publishAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f), "Quote published to the traveler.", () => publishOffer(actor, str(f, "versionId")).then(() => undefined));
}

export async function fboAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "FBO saved.", async () => {
    const [legSeq, side] = str(f, "where").split(":");
    await setLegFbo(actor, str(f, "bookingRef"), { legSeq: Number(legSeq), side: side === "arrival" ? "arrival" : "departure", fboId: str(f, "fboId"), confirm: true });
  });
}

export async function confirmContractAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "Supplier confirmation recorded.", () => confirmFulfillment(actor, str(f, "contractId")).then(() => undefined));
}

/** Staging only: stands in for the bank rail reporting a transfer. */
export async function simulateBankAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "", async () => {
    if (!isFinance(actor)) throw forbidden("Finance only");
    const type = str(f, "type");
    if (!["payment.pending", "payment.cleared", "payment.returned", "payment.failed"].includes(type)) throw invalid("Unknown event");
    const p = await one<{ provider_ref: string }>("select provider_ref from payment_intents where ref = $1", [str(f, "paymentRef")]);
    if (!p) throw invalid("Unknown payment");
    const { outcome } = await sandboxEvent(type, p.provider_ref);
    return `Sandbox bank event ${type}: ${outcome.result}. ${outcome.detail}`;
  });
}

export async function completeAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "", async () => {
    const r = await completeBooking(actor, str(f, "bookingRef"));
    return `Trip completed. ${(r as { earned?: number }).earned ?? 0} points earned.`;
  });
}

export async function refundAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "Refund created. It settles when the provider reports it.", async () => {
    const cur = str(f, "currency");
    const fee = toMinor(str(f, "fee") || "0", cur), tax = toMinor(str(f, "tax") || "0", cur), sup = toMinor(str(f, "supplier") || "0", cur);
    await createRefund(actor, str(f, "bookingRef"), {
      amountMinor: fee + tax + sup, reason: str(f, "reason") || "Refund",
      allocation: { fee, tax, suppliers: sup ? [{ contractId: str(f, "contractId"), minor: sup }] : [] },
      idempotencyKey: `ops:${str(f, "bookingRef")}:${str(f, "nonce")}`,
    });
  });
}

export async function refundSettleAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "", async () => {
    if (!isFinance(actor)) throw forbidden("Finance only");
    const r = await one<{ provider_ref: string }>("select provider_ref from refunds where ref = $1", [str(f, "refundRef")]);
    if (!r) throw invalid("Unknown refund");
    const { outcome } = await sandboxEvent("refund.settled", r.provider_ref);
    return `Sandbox refund event: ${outcome.result}.`;
  });
}

export async function cancelAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "Booking cancelled.", () => cancelBooking(actor, str(f, "bookingRef"), str(f, "reason") || "Cancelled by operations").then(() => undefined));
}

export async function scheduleChangeAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/bookings"), "Change recorded. Linked car, hotel and event plans are flagged for review.", () =>
    recordChange(actor, str(f, "bookingRef"), { kind: "schedule", seq: Number(str(f, "seq")), departLocal: str(f, "departLocal"), arriveLocal: str(f, "arriveLocal"), note: str(f, "note") || undefined, material: f.get("material") === "on" }).then(() => undefined));
}

export async function payoutAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/finance"), "", async () => {
    const id = str(f, "payoutId");
    const step = str(f, "step");
    if (step === "queue") { if (!isFinance(actor)) throw forbidden("Finance only"); await queuePayoutsForBooking(str(f, "bookingId")); return "Payouts queued for review."; }
    if (step === "approve") { await approvePayout(actor, id); return "Payout approved."; }
    if (step === "initiate") { await initiatePayout(actor, id); return "Payout sent to the sandbox rail."; }
    if (step === "paid") {
      if (!isFinance(actor)) throw forbidden("Finance only");
      const p = await one<{ provider_ref: string | null }>("select provider_ref from payouts where id = $1", [id]);
      if (!p?.provider_ref) throw invalid("Initiate the payout first");
      const { outcome } = await sandboxEvent("payout.paid", p.provider_ref);
      return `Sandbox payout event: ${outcome.result}.`;
    }
    throw invalid("Unknown step");
  });
}

export async function resolveExceptionAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/finance"), "Exception resolved.", () => resolveException(actor, str(f, "id")));
}

export async function statementAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/finance"), "", async () => {
    const lines = str(f, "csv").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
      const [providerRef, currency, amount] = l.split(",").map((x) => x.trim());
      return { providerRef, currency: currency.toUpperCase(), amountMinor: toMinor(amount, currency.toUpperCase()) };
    });
    const r = await importStatement(actor, { statementDate: str(f, "date") || new Date().toISOString().slice(0, 10), lines });
    return `Statement imported: ${r.matched} matched, ${r.exceptions} exceptions, ${r.duplicates} duplicates.`;
  });
}

export async function approveOperatorAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f, "/ops/directory"), "Operator RFQ approval updated.", () => approveForRfq(actor, str(f, "orgId"), str(f, "approve") === "1").then(() => undefined));
}

export async function resolveFlagAction(f: FormData) {
  const actor = await actionActor("/ops");
  await run(back(f), "Flag resolved.", async () => {
    const { requireStaff, audit } = await import("@/lib/mkt/core");
    const { q } = await import("@/lib/db");
    requireStaff(actor);
    await q("update ops_flags set status = 'resolved' where id = $1", [str(f, "id")]);
    await audit(actor, "ops_flag.resolved", "ops_flag", str(f, "id"), {});
  });
}

export async function decideAccountAction(f: FormData) {
  const actor = await actionActor("/ops/accounts");
  const decision = str(f, "decision") === "declined" ? "declined" : "approved";
  await run("/ops/accounts", "", async () => {
    const { decideAccount } = await import("@/lib/mkt/approval");
    const email = await decideAccount(actor, str(f, "userId"), decision, str(f, "note"));
    return decision === "approved" ? `${email} approved. They can now send trip requests.` : `${email} declined.`;
  });
}
