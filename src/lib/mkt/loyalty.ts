// Points ledger and partner-funded perks.
//
// Points have no cash value in this release, cannot be cashed out, and every
// row is marked non-production by a database check. Points are pending when a
// booking is paid, earned only after fulfillment, and released or reversed
// when a booking is refunded or its payment returns. Idempotency keys make a
// second award for the same booking impossible.
//
// Perks are funded by partners, by EXJET or shared. Their real cost to EXJET
// is recorded in the EXPAY ledger as loyalty cost, separate from revenue.
import { q, one, tx } from "../db";
import { type Actor, audit, conflict, invalid, isStaff, notFound, ref, requireStaff } from "./core";
import { convert, exponent } from "./money";
import { getRule } from "./rules";
import { isActiveMember } from "./membership";

export type PointsRule = { pointsPerUsd: number; membersOnly: boolean; expiryMonths: number; cashValue: null; cashOut: false };
const DEFAULT_POINTS: PointsRule = { pointsPerUsd: 1, membersOnly: true, expiryMonths: 24, cashValue: null, cashOut: false };

export async function pointsRule(): Promise<PointsRule> {
  const v = (await getRule<Partial<PointsRule>>("points")) ?? {};
  // cashValue and cashOut are fixed: no live cash value, no cash-out.
  return { ...DEFAULT_POINTS, pointsPerUsd: v.pointsPerUsd ?? 1, membersOnly: v.membersOnly ?? true, expiryMonths: v.expiryMonths ?? 24, cashValue: null, cashOut: false };
}

export async function pointsBalance(userId: string) {
  const r = (await one<{ available: string | null; pending: string | null }>(
    `select sum(case when kind in ('earn','redeem','expire','reverse') then points else 0 end)::int available,
            sum(case when kind in ('pending','release') then points else 0 end)::int pending
       from points_entries where user_id = $1`, [userId]))!;
  return { available: Number(r.available ?? 0), pending: Number(r.pending ?? 0) };
}

export async function pointsHistory(userId: string) {
  return q<{ kind: string; points: number; note: string | null; created_at: string; expires_at: string | null }>(
    "select kind, points, note, created_at, expires_at from points_entries where user_id = $1 order by created_at desc limit 100", [userId]);
}

async function addEntry(e: { userId: string; kind: string; points: number; key: string; bookingId?: string | null; redemptionId?: string | null; note: string; expiresAt?: Date | null }) {
  if (!Number.isInteger(e.points) || e.points === 0) return false;
  const r = await one<{ id: string }>(
    "insert into points_entries (user_id, kind, points, booking_id, redemption_id, idempotency_key, note, expires_at) values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (idempotency_key) do nothing returning id",
    [e.userId, e.kind, e.points, e.bookingId ?? null, e.redemptionId ?? null, e.key, e.note, e.expiresAt?.toISOString() ?? null]);
  return !!r;
}

/** Points a booking would earn, from the eligible pre-tax subtotal converted to USD. */
async function pointsForBooking(bookingId: string) {
  const c = await one<{ currency: string; subtotal_minor: string; lines: { kind: string; minor: number; included?: boolean }[] }>(
    "select currency, subtotal_minor, lines from checkouts where booking_id = $1 and status = 'paid' order by version desc limit 1", [bookingId]);
  if (!c) return null;
  const eligible = c.lines.filter((l) => l.kind !== "tax" && !l.included).reduce((a, l) => a + l.minor, 0);
  let usdMinor = eligible;
  if (c.currency !== "USD") {
    const fx = await one<{ rate_ppm: string }>("select rate_ppm from fx_rates where base = $1 and quote = 'USD' order by as_of desc limit 1", [c.currency]);
    if (!fx) return { points: 0, note: `No ${c.currency} to USD rate for points` };
    usdMinor = convert(eligible, c.currency, "USD", Number(fx.rate_ppm));
  }
  const rule = await pointsRule();
  return { points: Math.floor(usdMinor / 10 ** exponent("USD")) * rule.pointsPerUsd, note: "Pending until the trip is fulfilled. No cash value." };
}

/** Called by EXPAY when a booking payment clears. */
export async function awardPendingForBooking(bookingId: string) {
  const b = await one<{ user_id: string; ref: string }>("select user_id, ref from bookings where id = $1", [bookingId]);
  if (!b) return null;
  const rule = await pointsRule();
  if (rule.membersOnly && !(await isActiveMember(b.user_id))) return null;
  const p = await pointsForBooking(bookingId);
  if (!p || p.points <= 0) return null;
  await addEntry({ userId: b.user_id, kind: "pending", points: p.points, key: `pending:${bookingId}`, bookingId, note: `${b.ref}: ${p.note}` });
  return p.points;
}

/** Operations mark a confirmed booking fulfilled; pending points become earned. */
export async function completeBooking(actor: Actor, bookingRef: string, now = new Date()) {
  requireStaff(actor);
  const b = await one<{ id: string; user_id: string; ref: string; booking_status: string; payment_status: string }>("select * from bookings where ref = $1", [bookingRef]);
  if (!b) throw notFound("Booking");
  if (b.booking_status !== "confirmed") throw conflict("Only a confirmed booking can be marked fulfilled");
  if (b.payment_status !== "cleared") throw conflict("Payment must be cleared, with no refund, before points are earned");
  return tx(async () => {
    await q("update bookings set booking_status = 'completed', updated_at = now() where id = $1", [b.id]);
    const pending = await one<{ points: number }>("select points from points_entries where idempotency_key = $1", [`pending:${b.id}`]);
    const released = await one("select 1 from points_entries where idempotency_key = $1", [`release:${b.id}`]);
    let earned = 0;
    if (pending && !released) {
      const rule = await pointsRule();
      const exp = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + rule.expiryMonths, now.getUTCDate()));
      await addEntry({ userId: b.user_id, kind: "release", points: -pending.points, key: `release:${b.id}`, bookingId: b.id, note: `${b.ref}: moved from pending to earned` });
      await addEntry({ userId: b.user_id, kind: "earn", points: pending.points, key: `earn:${b.id}`, bookingId: b.id, note: `${b.ref}: earned after fulfillment. No cash value.`, expiresAt: exp });
      earned = pending.points;
    }
    await audit(actor, "booking.completed", "booking", b.id, { pointsEarned: earned });
    return { earned };
  });
}

/** Called on refunds and returned payments. Partial refunds reverse proportionally. */
export async function reverseForBooking(bookingId: string, reason: string, partialRefundMinor?: number) {
  const b = await one<{ user_id: string; ref: string }>("select user_id, ref from bookings where id = $1", [bookingId]);
  if (!b) return;
  const pending = await one<{ points: number }>("select points from points_entries where idempotency_key = $1", [`pending:${bookingId}`]);
  const earned = await one<{ points: number }>("select points from points_entries where idempotency_key = $1", [`earn:${bookingId}`]);
  const released = await one("select 1 from points_entries where idempotency_key = $1", [`release:${bookingId}`]);
  const prior = (await one<{ n: string; total: string | null }>("select count(*) n, sum(-points) total from points_entries where booking_id = $1 and (kind = 'reverse' or idempotency_key like 'release_refund:%')", [bookingId]))!;
  let share = 1;
  if (partialRefundMinor !== undefined) {
    const c = await one<{ total_minor: string }>("select total_minor from checkouts where booking_id = $1 and status = 'paid' order by version desc limit 1", [bookingId]);
    share = c ? Math.min(1, partialRefundMinor / Number(c.total_minor)) : 1;
  }
  const n = Number(prior.n);
  if (pending && !released) {
    const already = Number(prior.total ?? 0);
    const pts = Math.min(pending.points - already, Math.ceil(pending.points * share));
    await addEntry({ userId: b.user_id, kind: "release", points: -pts, key: `release_refund:${bookingId}:${n}`, bookingId, note: `${b.ref}: pending points removed (${reason})` });
  } else if (earned) {
    const already = Number(prior.total ?? 0);
    const pts = Math.min(earned.points - already, Math.ceil(earned.points * share));
    await addEntry({ userId: b.user_id, kind: "reverse", points: -pts, key: `reverse:${bookingId}:${n}`, bookingId, note: `${b.ref}: points reversed (${reason})` });
  }
}

export async function expirePoints(now = new Date()) {
  const due = await q<{ id: string; user_id: string; points: number }>("select id, user_id, points from points_entries where kind = 'earn' and expires_at <= $1 and not exists (select 1 from points_entries x where x.idempotency_key = 'expire:' || points_entries.id)", [now.toISOString()]);
  let expired = 0;
  for (const e of due) {
    const bal = await pointsBalance(e.user_id);
    const pts = Math.min(e.points, Math.max(bal.available, 0));
    if (pts > 0 && await addEntry({ userId: e.user_id, kind: "expire", points: -pts, key: `expire:${e.id}`, note: "Points expired" })) expired += pts;
  }
  return { expired };
}

// ---------------------------------------------------------------- perks
type Perk = { id: string; code: string; partner_org_id: string; listing_id: string | null; title: string; description: string; kind: string; funded_by: string; exjet_cost_currency: string; exjet_cost_minor: string; points_cost: number; members_only: boolean; quantity_total: number | null; quantity_redeemed: number; valid_from: string | null; valid_to: string | null; conditions: string | null; fictional: boolean; active: boolean };

/** Members see the full catalog. Nonmembers see only perks open to everyone. */
export async function perkCatalog(actor: Actor | null, now = new Date()) {
  const member = actor ? await isActiveMember(actor.userId, now) : false;
  const rows = await q<Perk & { partner_name: string; partner_bases: string[] | null }>(
    `select p.*, coalesce(o.trade_name, o.legal_name) partner_name,
            (select jsonb_agg(coalesce(a.icao, a.iata)) from org_bases b join mkt_airports a on a.id = b.airport_id where b.org_id = o.id) partner_bases
       from perks p join organizations o on o.id = p.partner_org_id
      where p.active and (p.valid_to is null or p.valid_to >= $1::date) and (p.valid_from is null or p.valid_from <= $1::date) order by p.kind, p.title`, [now.toISOString().slice(0, 10)]);
  return rows.filter((p) => member || !p.members_only || (actor && isStaff(actor))).map((p) => ({
    code: p.code, listingId: p.listing_id ?? null, title: p.title, description: p.description, kind: p.kind, partner: p.partner_name, pointsCost: p.points_cost, membersOnly: p.members_only,
    remaining: p.quantity_total === null ? null : Math.max(p.quantity_total - p.quantity_redeemed, 0), conditions: p.conditions, fictional: p.fictional, fundedBy: p.funded_by,
    // Airports the partner serves. A perk tied to a place only fits trips that touch it.
    airports: p.partner_bases ?? [],
  }));
}

export async function redeemPerk(actor: Actor, input: { perkCode: string; tripRef?: string; hospitalityRequestRef?: string; idempotencyKey: string }, now = new Date()) {
  const existing = await one<{ id: string; ref: string; status: string }>("select id, ref, status from perk_redemptions where idempotency_key = $1", [input.idempotencyKey]);
  if (existing) return { redemption: existing, created: false };
  const p = await one<Perk>("select * from perks where code = $1 and active", [input.perkCode]);
  if (!p) throw notFound("Perk");
  const today = now.toISOString().slice(0, 10);
  if ((p.valid_from && p.valid_from > today) || (p.valid_to && String(p.valid_to).slice(0, 10) < today)) throw invalid("This perk is not available on these dates");
  if (p.members_only && !(await isActiveMember(actor.userId, now))) throw invalid("This perk is for EXJET members");
  let tripId: string | null = null, hrId: string | null = null;
  if (input.tripRef) {
    const t = await one<{ id: string; user_id: string }>("select id, user_id from mkt_trips where ref = $1", [input.tripRef]);
    if (!t || t.user_id !== actor.userId) throw notFound("Trip");
    tripId = t.id;
  }
  if (input.hospitalityRequestRef) {
    const h = await one<{ id: string; user_id: string; trip_id: string | null; listing_id: string }>("select id, user_id, trip_id, listing_id from hospitality_requests where ref = $1", [input.hospitalityRequestRef]);
    if (!h || h.user_id !== actor.userId) throw notFound("Request");
    if (p.listing_id && p.listing_id !== h.listing_id) throw invalid("This perk belongs to a different property or event");
    hrId = h.id; tripId = tripId ?? h.trip_id;
  }
  return tx(async () => {
    if (p.quantity_total !== null) {
      const ok = await one("update perks set quantity_redeemed = quantity_redeemed + 1 where id = $1 and quantity_redeemed < quantity_total returning id", [p.id]);
      if (!ok) throw conflict("This perk is fully redeemed");
    } else await q("update perks set quantity_redeemed = quantity_redeemed + 1 where id = $1", [p.id]);
    if (p.points_cost > 0) {
      const bal = await pointsBalance(actor.userId);
      if (bal.available < p.points_cost) throw invalid(`This perk needs ${p.points_cost.toLocaleString("en-US")} points. You have ${bal.available.toLocaleString("en-US")} available.`);
    }
    const r = (await one<{ id: string; ref: string; status: string }>(
      "insert into perk_redemptions (ref, perk_id, user_id, trip_id, hospitality_request_id, points_spent, idempotency_key) values ($1,$2,$3,$4,$5,$6,$7) returning id, ref, status",
      [ref("PRK"), p.id, actor.userId, tripId, hrId, p.points_cost, input.idempotencyKey]))!;
    if (p.points_cost > 0) await addEntry({ userId: actor.userId, kind: "redeem", points: -p.points_cost, key: `redeem:${r.id}`, redemptionId: r.id, note: `Redeemed ${p.title}` });
    if (hrId) await q("update hospitality_requests set perk_redemption_id = $2, updated_at = now() where id = $1", [hrId, r.id]);
    const cost = p.funded_by === "partner" ? 0 : Number(p.exjet_cost_minor);
    if (cost > 0) {
      const { post } = await import("./expay");
      await post("perk_cost", `perk:${r.id}`, [
        { account: "loyalty_cost", currency: p.exjet_cost_currency, debit: cost },
        { account: "partner_payable", currency: p.exjet_cost_currency, credit: cost, orgId: p.partner_org_id },
      ], { memo: `EXJET-funded share of perk ${p.code} (${r.ref})` });
    }
    await audit(actor, "perk.redeemed", "perk_redemption", r.id, { perk: p.code, points: p.points_cost, fundedBy: p.funded_by, exjetCost: cost });
    return { redemption: r, created: true };
  });
}

export async function setRedemptionStatus(actor: Actor, redemptionRef: string, status: "confirmed" | "cancelled") {
  requireStaff(actor);
  const r = await one<{ id: string; user_id: string; perk_id: string; status: string; points_spent: number }>("select * from perk_redemptions where ref = $1", [redemptionRef]);
  if (!r) throw notFound("Redemption");
  if (r.status !== "requested" && !(r.status === "confirmed" && status === "cancelled")) throw conflict(`This redemption is ${r.status}`);
  await tx(async () => {
    await q("update perk_redemptions set status = $2 where id = $1", [r.id, status]);
    if (status === "cancelled") {
      await q("update perks set quantity_redeemed = greatest(quantity_redeemed - 1, 0) where id = $1", [r.perk_id]);
      if (r.points_spent > 0) await addEntry({ userId: r.user_id, kind: "redeem", points: r.points_spent, key: `redeem_cancel:${r.id}`, redemptionId: r.id, note: "Perk cancelled, points returned" });
      const cost = await q<{ account: "loyalty_cost" | "partner_payable"; currency: string; debit_minor: string; credit_minor: string; org_id: string | null }>(
        "select e.account, e.currency, e.debit_minor, e.credit_minor, e.org_id from ledger_entries e join ledger_txns t on t.id = e.txn_id where t.idempotency_key = $1", [`perk:${r.id}`]);
      if (cost.length) {
        const { post } = await import("./expay");
        await post("perk_cost_reversed", `perk_cancel:${r.id}`, cost.map((c) => ({ account: c.account, currency: c.currency, debit: Number(c.credit_minor) || undefined, credit: Number(c.debit_minor) || undefined, orgId: c.org_id })), { memo: "Perk cancelled" });
      }
    }
  });
  await audit(actor, `perk.${status}`, "perk_redemption", r.id, {});
}

export async function myRedemptions(actor: Actor) {
  return q<{ ref: string; title: string; status: string; points_spent: number; created_at: string }>(
    "select r.ref, p.title, r.status, r.points_spent, r.created_at from perk_redemptions r join perks p on p.id = r.perk_id where r.user_id = $1 order by r.created_at desc", [actor.userId]);
}

/** Staff demo helper: grant goodwill points with a reason. Non-production only. */
export async function grantPoints(actor: Actor, userId: string, points: number, reason: string) {
  requireStaff(actor);
  if (!Number.isInteger(points) || points <= 0 || points > 1_000_000) throw invalid("Points must be a whole positive number");
  if (reason.trim().length < 5) throw invalid("Give a reason");
  await addEntry({ userId, kind: "earn", points, key: `grant:${userId}:${Date.now()}`, note: `Staging grant: ${reason.trim()}` });
  await audit(actor, "points.granted", "user", userId, { points, reason });
}
