// Bookings: choosing an offer, the server-side checkout snapshot, contract
// acceptance, FBO selection, supplier confirmation and the booking status.
//
// Four statuses stay separate: the quote (offer version), the signature, the
// booking and the payment. A booking is confirmed only when the current
// contract is signed, the payment has cleared and every supplier contract is
// confirmed (an air carrier confirms only after each leg's FBOs are confirmed).
// An uploaded wire receipt or a payment notification never confirms a booking.
import { createHash } from "node:crypto";
import { q, one, tx } from "../db";
import { type Actor, MktError, audit, conflict, forbidden, invalid, isStaff, memberRole, notFound, notify, notifyOrg, ref, requireOrgAccess, requireStaff, tzAbbr, zonedToUtc } from "./core";
import { bpsOf, convert, formatBps, formatMoney, sum } from "./money";
import { feeRule } from "./rules";
import { eligibleSupplierIds, legsForTrip } from "./requests";
import { renderTemplate } from "./contract-text";

export type BookingRow = {
  id: string; ref: string; trip_id: string; user_id: string; kind: "charter" | "chauffeur"; offer_version_id: string | null;
  booking_status: string; signature_status: string; payment_status: string; payment_method: string | null; confirmed_at: string | null; created_at: string;
};
export type ContractRow = { id: string; booking_id: string; org_id: string; role: "air_carrier" | "chauffeur"; leg_seqs: number[]; currency: string; amount_minor: string; traveler_price_minor: string; cost_bearer: string; confirmation_status: string };
export type CheckoutRow = {
  id: string; booking_id: string; version: number; offer_version_id: string | null; currency: string; lines: CheckoutLine[]; subtotal_minor: string; fee_bps: number; fee_minor: string;
  tax_minor: string; tax_status: string; total_minor: string; pay_currency: string; pay_total_minor: string; fx: FxSnapshot | null; valid_until: string; status: string; fingerprint: string; created_at: string;
};
export type CheckoutLine = { kind: "charter" | "chauffeur" | "tax"; label: string; minor: number; included?: boolean; contractId?: string };
export type FxSnapshot = { from: string; to: string; ratePpm: number; asOf: string; expiresAt: string; source: string };

const CHAUFFEUR_INCLUDED_WITH_CHARTER = () => process.env.CHARTER_CHAUFFEUR_INCLUDED !== "off";

// ---------------------------------------------------------------- access
export async function bookingForActor(actor: Actor, bookingRef: string) {
  const b = await one<BookingRow>("select * from bookings where ref = $1", [bookingRef]);
  if (!b) throw notFound("Booking");
  if (b.user_id === actor.userId || isStaff(actor)) return b;
  throw notFound("Booking");
}

async function bookingById(id: string) {
  return (await one<BookingRow>("select * from bookings where id = $1", [id]))!;
}

// --------------------------------------------------------- choose an offer
export async function selectOffer(actor: Actor, versionId: string, opts: { now?: Date } = {}) {
  const now = opts.now ?? new Date();
  const v = await one<{ id: string; status: string; valid_until: string; approval_status: string; trip_id: string; user_id: string; leg_prices: { seq: number; minor: number; carrier_org_id: string }[]; currency: string; offer_id: string }>(
    `select v.id, v.status, v.valid_until, v.approval_status, v.leg_prices, v.currency, v.offer_id, t.id trip_id, t.user_id
       from offer_versions v join offers o on o.id = v.offer_id join mkt_requests r on r.id = o.request_id join mkt_trips t on t.id = r.trip_id where v.id = $1`, [versionId]);
  if (!v || v.user_id !== actor.userId) throw notFound("Offer");
  if (v.status !== "published") throw conflict("This quote is no longer available");
  if (new Date(v.valid_until) <= now) throw new MktError("expired", "This quote has expired");
  const existing = await one<BookingRow>("select * from bookings where trip_id = $1 and booking_status <> 'cancelled'", [v.trip_id]);
  if (existing && existing.payment_status !== "unpaid") throw conflict("This trip already has a booking in payment");
  return tx(async () => {
    let b = existing;
    if (b) {
      await supersedeOpenCheckout(b.id, "Traveler chose a different offer");
      await q("delete from chauffeur_rides where booking_id = $1", [b.id]);
      await q("delete from booking_contracts where booking_id = $1", [b.id]);
      await q("delete from leg_fbos where booking_id = $1", [b.id]);
      await q("update bookings set offer_version_id = $2, signature_status = 'unsigned', booking_status = 'pending_acceptance', updated_at = now() where id = $1", [b.id, versionId]);
      b = await bookingById(b.id);
    } else {
      b = (await one<BookingRow>("insert into bookings (ref, trip_id, user_id, kind, offer_version_id, payment_method) values ($1,$2,$3,'charter',$4,'bank_transfer') returning *", [ref("BKG"), v.trip_id, actor.userId, versionId]))!;
    }
    await createCarrierContracts(b.id, v.leg_prices, v.currency);
    await audit(actor, "booking.offer_selected", "booking", b.id, { version: versionId });
    return b;
  });
}

async function createCarrierContracts(bookingId: string, legPrices: { seq: number; minor: number; carrier_org_id: string }[], currency: string) {
  const byCarrier = new Map<string, { seqs: number[]; minor: number }>();
  for (const l of legPrices) {
    const c = byCarrier.get(l.carrier_org_id) ?? { seqs: [], minor: 0 };
    c.seqs.push(l.seq); c.minor += l.minor;
    byCarrier.set(l.carrier_org_id, c);
  }
  for (const [orgId, c] of byCarrier) {
    await q("insert into booking_contracts (booking_id, org_id, role, leg_seqs, currency, amount_minor, traveler_price_minor, cost_bearer) values ($1,$2,'air_carrier',$3,$4,$5,$5,'traveler')",
      [bookingId, orgId, JSON.stringify(c.seqs.sort()), currency, c.minor]);
  }
}

// ---------------------------------------------- chauffeur with a charter
export async function attachCharterChauffeur(actor: Actor, bookingRef: string, input: { vehicleClassId: string; legSeq: number; side: "arrival" | "departure"; address?: string }) {
  const b = await bookingForActor(actor, bookingRef);
  if (b.kind !== "charter") throw invalid("Attach a chauffeur to a charter booking");
  if (b.payment_status !== "unpaid") throw conflict("Ask EXJET support to change ground transport after payment");
  const legs = await legsForTrip(b.trip_id);
  const leg = legs.find((l) => l.seq === input.legSeq);
  if (!leg) throw invalid("Unknown leg");
  const airport = input.side === "arrival" ? leg.to : leg.from;
  const vc = await one<{ id: string; org_id: string; currency: string; transfer_minor: string; passengers: number; name: string }>("select * from vehicle_classes where id = $1 and active", [input.vehicleClassId]);
  if (!vc) throw invalid("Unknown vehicle");
  const covers = await one("select 1 from chauffeur_markets where org_id = $1 and airport_ids @> $2::jsonb", [vc.org_id, JSON.stringify([airport.id])]);
  if (!covers) throw invalid("That chauffeur partner does not serve this airport");
  if (vc.passengers < leg.passengers) throw invalid(`Choose a vehicle for at least ${leg.passengers} passengers`);
  const sched = await scheduleForBooking(b);
  const s = sched.find((x) => x.seq === input.legSeq)!;
  const pickupLocal = input.side === "arrival" ? s.arrive_local : shiftLocal(s.depart_local, -90);
  const included = CHAUFFEUR_INCLUDED_WITH_CHARTER();
  const supplierCost = Number(vc.transfer_minor);
  return tx(async () => {
    await supersedeOpenCheckout(b.id, "Ground transport changed");
    await q("delete from chauffeur_rides where booking_id = $1 and leg_seq = $2 and mode = $3", [b.id, input.legSeq, input.side === "arrival" ? "charter_pickup" : "charter_dropoff"]);
    const pickup = input.side === "arrival" ? { kind: "fbo", airportId: airport.id, airport: airport.code, fboId: null, fboName: null, fboStatus: "pending", instructions: null } : { kind: "address", address: input.address ?? "Address to be confirmed" };
    const dropoff = input.side === "arrival" ? { kind: "address", address: input.address ?? "Address to be confirmed" } : { kind: "fbo", airportId: airport.id, airport: airport.code, fboId: null, fboName: null, fboStatus: "pending" };
    await q(
      `insert into chauffeur_rides (ref, trip_id, booking_id, leg_seq, mode, org_id, vehicle_class_id, pickup, dropoff, pickup_local, pickup_tz, passengers, luggage, currency, supplier_cost_minor, traveler_price_minor, included_with_charter)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [ref("CHF"), b.trip_id, b.id, input.legSeq, input.side === "arrival" ? "charter_pickup" : "charter_dropoff", vc.org_id, vc.id, JSON.stringify(pickup), JSON.stringify(dropoff), pickupLocal, airport.tz,
        leg.passengers, leg.luggage.checked + leg.luggage.carryOn, vc.currency, supplierCost, included ? 0 : supplierCost, included],
    );
    await syncChauffeurContracts(b.id);
    if (b.signature_status === "signed") await q("update bookings set signature_status = 'needs_reacceptance', booking_status = 'pending_acceptance' where id = $1", [b.id]);
    await audit(actor, "booking.chauffeur_attached", "booking", b.id, { included, vehicle: vc.name });
  });
}

async function syncChauffeurContracts(bookingId: string) {
  const rides = await q<{ org_id: string; currency: string; supplier_cost_minor: string; traveler_price_minor: string; included_with_charter: boolean; leg_seq: number | null }>("select * from chauffeur_rides where booking_id = $1 and status <> 'cancelled'", [bookingId]);
  await q("delete from booking_contracts where booking_id = $1 and role = 'chauffeur'", [bookingId]);
  const byOrg = new Map<string, { currency: string; cost: number; price: number; included: boolean; seqs: number[] }>();
  for (const r of rides) {
    const c = byOrg.get(r.org_id) ?? { currency: r.currency, cost: 0, price: 0, included: true, seqs: [] };
    c.cost += Number(r.supplier_cost_minor); c.price += Number(r.traveler_price_minor); c.included = c.included && r.included_with_charter;
    if (r.leg_seq) c.seqs.push(r.leg_seq);
    byOrg.set(r.org_id, c);
  }
  for (const [orgId, c] of byOrg)
    await q("insert into booking_contracts (booking_id, org_id, role, leg_seqs, currency, amount_minor, traveler_price_minor, cost_bearer) values ($1,$2,'chauffeur',$3,$4,$5,$6,$7)",
      [bookingId, orgId, JSON.stringify(c.seqs), c.currency, c.cost, c.price, c.included ? "exjet" : "traveler"]);
}

function shiftLocal(local: string, minutes: number) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local)!;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + minutes * 60_000);
  return d.toISOString().slice(0, 16);
}

type Sched = { seq: number; depart_local: string; arrive_local: string; depart_tz: string; arrive_tz: string; depart_utc: string; arrive_utc: string };
async function scheduleForBooking(b: BookingRow): Promise<Sched[]> {
  if (b.offer_version_id) {
    const v = (await one<{ schedule: Sched[] }>("select schedule from offer_versions where id = $1", [b.offer_version_id]))!;
    const overrides = await q<{ detail: { seq: number; departLocal: string; arriveLocal: string } }>("select detail from booking_changes where booking_id = $1 and kind = 'schedule' order by created_at", [b.id]);
    return v.schedule.map((s) => {
      const o = [...overrides].reverse().find((x) => x.detail.seq === s.seq);
      if (!o) return s;
      return { ...s, depart_local: o.detail.departLocal, arrive_local: o.detail.arriveLocal, depart_utc: zonedToUtc(o.detail.departLocal, s.depart_tz).toISOString(), arrive_utc: zonedToUtc(o.detail.arriveLocal, s.arrive_tz).toISOString() };
    });
  }
  return [];
}

// ---------------------------------------------------------------- checkout
// The server builds the price snapshot from current records, never from what
// the browser sends. Any material difference supersedes the open checkout
// and requires fresh acceptance.
async function buildSnapshot(b: BookingRow, opts: { payCurrency?: string; now: Date }) {
  const contracts = await q<ContractRow & { org_name: string }>("select c.*, coalesce(o.trade_name, o.legal_name) org_name from booking_contracts c join organizations o on o.id = c.org_id where c.booking_id = $1 order by c.role, c.created_at", [b.id]);
  if (!contracts.length) throw invalid("Nothing to check out");
  let currency: string, taxLines: { label: string; minor: number }[] = [], taxStatus = "provided", validUntil = new Date(opts.now.getTime() + 24 * 3600_000), terms: Record<string, string> = {}, carrierIds: string[] = [];
  if (b.kind === "charter") {
    const v = await one<{ status: string; valid_until: string; approval_status: string; currency: string; tax_lines: typeof taxLines; tax_status: string; terms: Record<string, string>; carrier: string }>(
      "select v.status, v.valid_until, v.approval_status, v.currency, v.tax_lines, v.tax_status, v.terms, o.operating_carrier_org_id carrier from offer_versions v join offers o on o.id = v.offer_id where v.id = $1", [b.offer_version_id]);
    if (!v) throw notFound("Offer");
    if (v.approval_status !== "approved") throw invalid("The operator's approval is missing for this quote");
    if (!["published", "accepted"].includes(v.status)) throw new MktError("expired", "This quote is no longer available");
    if (v.status !== "accepted" && new Date(v.valid_until) <= opts.now) throw new MktError("expired", "This quote has expired. Ask for a fresh quote.");
    currency = v.currency; taxLines = v.tax_lines; taxStatus = v.tax_status; terms = v.terms;
    if (v.status !== "accepted") validUntil = new Date(v.valid_until);
    carrierIds = contracts.filter((c) => c.role === "air_carrier").map((c) => c.org_id);
  } else {
    currency = contracts[0].currency;
    terms = { cancellation: "Free cancellation up to 24 hours before pickup (staging draft)." };
  }
  const eligible = new Set(await eligibleSupplierIds());
  for (const c of contracts) {
    const org = (await one<{ kind: string; status: string; approved_for_rfq: boolean }>("select kind, status, approved_for_rfq from organizations where id = $1", [c.org_id]))!;
    if (c.role === "air_carrier" && !eligible.has(c.org_id)) throw invalid("The operating carrier is no longer approved by EXJET");
    if (c.role === "chauffeur" && !(org.status === "verified" && org.approved_for_rfq)) throw invalid("The chauffeur partner is not approved");
    if (c.currency !== currency && Number(c.traveler_price_minor) > 0) throw invalid("Priced items in one checkout must share a currency");
  }
  const lines: CheckoutLine[] = [];
  for (const c of contracts) {
    if (c.role === "air_carrier") lines.push({ kind: "charter", label: `Operator's quoted price, ${c.org_name}`, minor: Number(c.amount_minor), contractId: c.id });
    else lines.push({ kind: "chauffeur", label: `Chauffeur, ${c.org_name}`, minor: Number(c.traveler_price_minor), included: c.cost_bearer === "exjet", contractId: c.id });
  }
  const subtotal = sum(lines.map((l) => l.minor));
  // One disclosed fee on the eligible pre-tax quoted subtotal. An included car
  // has no traveler price, so it is never charged again.
  const charterRule = await feeRule("charter");
  const groundRule = await feeRule("ground");
  const charterBase = sum(lines.filter((l) => l.kind === "charter").map((l) => l.minor));
  const groundBase = sum(lines.filter((l) => l.kind === "chauffeur" && !l.included).map((l) => l.minor));
  const feeBps = charterRule.applies ? charterRule.bps : 0;
  const fee = bpsOf(charterBase, feeBps) + bpsOf(groundBase, groundRule.applies ? groundRule.bps : 0);
  for (const t of taxLines) lines.push({ kind: "tax", label: t.label, minor: t.minor });
  const tax = sum(taxLines.map((t) => t.minor));
  const total = subtotal + fee + tax;
  let payCurrency = currency, payTotal = total, fx: FxSnapshot | null = null;
  if (opts.payCurrency && opts.payCurrency !== currency) {
    const rate = await one<{ rate_ppm: string; as_of: string; expires_at: string; source: string }>("select * from fx_rates where base = $1 and quote = $2 and expires_at > $3 order by as_of desc limit 1", [currency, opts.payCurrency, opts.now.toISOString()]);
    if (!rate) throw invalid(`Paying in ${opts.payCurrency} is not available for this quote right now`);
    fx = { from: currency, to: opts.payCurrency, ratePpm: Number(rate.rate_ppm), asOf: new Date(rate.as_of).toISOString(), expiresAt: new Date(rate.expires_at).toISOString(), source: rate.source };
    payCurrency = opts.payCurrency; payTotal = convert(total, currency, opts.payCurrency, fx.ratePpm);
    if (new Date(rate.expires_at) < validUntil) validUntil = new Date(rate.expires_at);
  }
  const sched = await scheduleForBooking(b);
  const rides = await q<{ ref: string; mode: string; pickup_local: string; vehicle_class_id: string; traveler_price_minor: string }>("select ref, mode, pickup_local, vehicle_class_id, traveler_price_minor from chauffeur_rides where booking_id = $1 and status <> 'cancelled' order by ref", [b.id]);
  const material = { offer: b.offer_version_id, lines: lines.map(({ kind, label, minor, included }) => ({ kind, label, minor, included: !!included })), fee, tax, taxStatus, total, payCurrency, fxRate: fx?.ratePpm ?? null,
    itinerary: sched.map((s) => [s.seq, s.depart_local, s.arrive_local]), terms, rides: rides.map((r) => [r.mode, r.pickup_local, r.vehicle_class_id, r.traveler_price_minor]) };
  const fingerprint = createHash("sha256").update(JSON.stringify(material)).digest("hex").slice(0, 32);
  return { currency, lines, subtotal, feeBps, fee, tax, taxStatus, total, payCurrency, payTotal, fx, validUntil, fingerprint, carrierIds };
}

async function supersedeOpenCheckout(bookingId: string, reason: string) {
  const open = await q<{ id: string }>("update checkouts set status = 'superseded' where booking_id = $1 and status = 'open' returning id", [bookingId]);
  if (open.length) {
    await q("update contract_documents set status = 'superseded' where checkout_id = any($1::uuid[]) and status in ('presented','signed')", [open.map((o) => o.id)]);
    await q("insert into booking_changes (booking_id, kind, material, detail) values ($1,'checkout_superseded',true,$2)", [bookingId, JSON.stringify({ reason })]);
  }
  return open.length > 0;
}

// Returns the current open checkout, creating or replacing it when needed.
// `material` is true when an earlier accepted snapshot was replaced.
export async function prepareCheckout(actor: Actor, bookingRef: string, opts: { payCurrency?: string; now?: Date } = {}) {
  const b = await bookingForActor(actor, bookingRef);
  if (b.booking_status === "cancelled") throw conflict("This booking is cancelled");
  const now = opts.now ?? new Date();
  return tx(async () => {
    const open = await one<CheckoutRow>("select * from checkouts where booking_id = $1 and status = 'open'", [b.id]);
    let snap;
    try {
      snap = await buildSnapshot(b, { payCurrency: opts.payCurrency ?? open?.pay_currency, now });
    } catch (e) {
      if (e instanceof MktError && e.code === "expired" && open && b.payment_status === "unpaid") await q("update checkouts set status = 'expired' where id = $1", [open.id]);
      throw e;
    }
    if (open && open.fingerprint === snap.fingerprint && new Date(open.valid_until) > now) return { checkout: open, material: false, booking: await bookingById(b.id) };
    let material = false;
    if (open) {
      if (b.payment_status !== "unpaid" && b.payment_status !== "failed") {
        if (open.fingerprint !== snap.fingerprint) {
          await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('material_change_after_payment',$1,$2,$3)", [b.id, b.ref, "Price, terms or itinerary changed after payment started. Fresh acceptance needed and any difference must be settled by operations."]);
        } else {
          return { checkout: open, material: false, booking: await bookingById(b.id) };
        }
      }
      const accepted = await one("select 1 from contract_documents where checkout_id = $1 and status = 'signed'", [open.id]);
      material = !!accepted && open.fingerprint !== snap.fingerprint;
      if (open.fingerprint !== snap.fingerprint) await supersedeOpenCheckout(b.id, "Price, terms or itinerary changed");
      else await q("update checkouts set status = 'expired' where id = $1", [open.id]);
      if (material) {
        await q("update bookings set signature_status = 'needs_reacceptance', updated_at = now() where id = $1", [b.id]);
        await notify({ kind: "material_change", userId: b.user_id, subject: `Booking ${b.ref} changed`, body: "The price, terms or itinerary of your booking changed. Please review and accept the new version.", related: b.ref });
      }
    }
    const last = (await one<{ v: number | null }>("select max(version) v from checkouts where booking_id = $1", [b.id]))!;
    const checkout = (await one<CheckoutRow>(
      `insert into checkouts (booking_id, version, offer_version_id, currency, lines, subtotal_minor, fee_bps, fee_minor, tax_minor, tax_status, total_minor, pay_currency, pay_total_minor, fx, valid_until, fingerprint)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) returning *`,
      [b.id, Number(last.v ?? 0) + 1, b.offer_version_id, snap.currency, JSON.stringify(snap.lines), snap.subtotal, snap.feeBps, snap.fee, snap.tax, snap.taxStatus, snap.total, snap.payCurrency, snap.payTotal, snap.fx ? JSON.stringify(snap.fx) : null, snap.validUntil.toISOString(), snap.fingerprint],
    ))!;
    if (b.signature_status === "signed" && material) { /* already flagged above */ }
    else if (b.signature_status === "signed") await q("update bookings set signature_status = 'needs_reacceptance' where id = $1", [b.id]);
    await presentContract(b, checkout);
    await recomputeBookingStatus(b.id);
    return { checkout, material, booking: await bookingById(b.id) };
  });
}

async function presentContract(b: BookingRow, c: CheckoutRow) {
  const code = b.kind === "charter" ? "charter_booking" : "chauffeur_booking";
  const tpl = (await one<{ id: string; code: string; version: number; body: string }>("select * from contract_templates where code = $1 order by version desc limit 1", [code]))!;
  const user = (await one<{ first_name: string | null; last_name: string | null; email: string }>("select first_name, last_name, email from users where id = $1", [b.user_id]))!;
  const contracts = await q<ContractRow & { legal_name: string; trade_name: string | null; kind: string }>("select c.*, o.legal_name, o.trade_name, o.kind from booking_contracts c join organizations o on o.id = c.org_id where c.booking_id = $1", [b.id]);
  const carrier = contracts.find((x) => x.role === "air_carrier") ?? contracts[0];
  const cert = await one<{ authority: string; certificate_number: string }>("select authority, certificate_number from operator_certificates where org_id = $1 and verification_status = 'verified' limit 1", [carrier.org_id]);
  let broker = "";
  if (b.offer_version_id) {
    const sub = await one<{ legal_name: string; kind: string }>("select so.legal_name, so.kind from offer_versions v join offers o on o.id = v.offer_id join organizations so on so.id = o.org_id where v.id = $1", [b.offer_version_id]);
    if (sub?.kind === "broker") broker = `This quote was arranged by ${sub.legal_name}, acting as broker. The broker does not operate the flight.`;
  }
  const sched = await scheduleForBooking(b);
  const legs = await legsForTrip(b.trip_id);
  const itinerary = b.kind === "charter"
    ? sched.map((s) => { const l = legs.find((x) => x.seq === s.seq)!; return `Leg ${s.seq}: ${l.from.code} ${l.from.name} to ${l.to.code} ${l.to.name}. Departs ${s.depart_local.replace("T", " ")} ${tzAbbr(s.depart_tz, new Date(s.depart_utc))}, arrives ${s.arrive_local.replace("T", " ")} ${tzAbbr(s.arrive_tz, new Date(s.arrive_utc))}. ${l.passengers} passengers.`; }).join("\n")
    : (await q<{ mode: string; pickup_local: string; pickup_tz: string; pickup: { address?: string; airport?: string }; dropoff: { address?: string; airport?: string } | null }>("select mode, pickup_local, pickup_tz, pickup, dropoff from chauffeur_rides where booking_id = $1", [b.id]))
        .map((r) => `${r.mode.replace(/_/g, " ")}: ${r.pickup_local.replace("T", " ")} ${tzAbbr(r.pickup_tz)} from ${r.pickup.address ?? r.pickup.airport} to ${r.dropoff?.address ?? r.dropoff?.airport ?? "as directed (hourly)"}`).join("\n");
  let aircraft = "";
  if (b.offer_version_id) {
    const m = await one<{ manufacturer: string; model: string; seats: number }>("select m.manufacturer, m.model, v.seats from offer_versions v join aircraft_models m on m.id = v.aircraft_model_id where v.id = $1", [b.offer_version_id]);
    aircraft = m ? `${m.manufacturer} ${m.model}, ${m.seats} seats` : "";
  }
  const terms = b.offer_version_id ? (await one<{ terms: Record<string, string> }>("select terms from offer_versions where id = $1", [b.offer_version_id]))!.terms : { cancellation: "Free cancellation up to 24 hours before pickup (staging draft)." };
  const chauffeurLine = c.lines.filter((l) => l.kind === "chauffeur").map((l) => `${l.label}: ${l.included ? "Included" : formatMoney(l.minor, c.currency)}`).join("\n");
  const rendered = renderTemplate(tpl.body, {
    booking_ref: b.ref, traveler_name: [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email, template_code: tpl.code, template_version: String(tpl.version), checkout_version: String(c.version),
    carrier_name: carrier.legal_name, carrier_authority: cert ? `${cert.authority} ${cert.certificate_number}` : "verified by EXJET", broker_clause: broker, itinerary, aircraft,
    subtotal: formatMoney(Number(c.subtotal_minor), c.currency), fee: formatMoney(Number(c.fee_minor), c.currency), fee_rate: formatBps(Number(c.fee_bps)),
    taxes: c.tax_status === "provided" ? (Number(c.tax_minor) ? formatMoney(Number(c.tax_minor), c.currency) : "None listed by the operator") : "Pending review. Payment is not possible until taxes are confirmed.",
    total: formatMoney(Number(c.total_minor), c.currency),
    fx_clause: c.fx ? `Paid in ${c.pay_currency}: ${formatMoney(Number(c.pay_total_minor), c.pay_currency)} at ${(c.fx.ratePpm / 1e6).toFixed(6)} ${c.fx.to} per ${c.fx.from} (sandbox rate, as of ${c.fx.asOf}, valid until ${c.fx.expiresAt}).` : "",
    chauffeur_clause: chauffeurLine ? `Ground transport:\n${chauffeurLine}` : "",
    terms: Object.entries(terms).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`).join("\n"),
    signed_at: "{{signed_at}}",
  });
  const sha = createHash("sha256").update(rendered).digest("hex");
  await q("insert into contract_documents (booking_id, checkout_id, template_id, rendered, sha256) values ($1,$2,$3,$4,$5)", [b.id, c.id, tpl.id, rendered, sha]);
}

export async function currentContract(bookingId: string) {
  return one<{ id: string; checkout_id: string; rendered: string; sha256: string; status: string; signed_name: string | null; signed_at: string | null }>(
    "select d.* from contract_documents d join checkouts c on c.id = d.checkout_id where d.booking_id = $1 and c.status in ('open','paid') and d.status in ('presented','signed') order by d.created_at desc limit 1", [bookingId]);
}

export async function signContract(actor: Actor, bookingRef: string, input: { checkoutId: string; contractId: string; signedName: string; agreed: boolean; ip?: string | null }, opts: { now?: Date } = {}) {
  if (!input.agreed) throw invalid("Tick the box to accept the agreement");
  if (input.signedName.trim().length < 3) throw invalid("Type your full name to sign");
  const b = await bookingForActor(actor, bookingRef);
  if (b.user_id !== actor.userId) throw forbidden("Only the traveler can sign");
  // Recheck price, validity and approvals on the server before accepting.
  const { checkout } = await prepareCheckout(actor, bookingRef, { now: opts.now });
  if (checkout.id !== input.checkoutId) throw new MktError("conflict", "The price or terms changed. Review the new version before signing.");
  if (checkout.tax_status !== "provided") throw invalid("Taxes for this trip are still being reviewed. You can sign once they are confirmed.");
  const doc = await one<{ id: string; status: string; rendered: string }>("select id, status, rendered from contract_documents where id = $1 and checkout_id = $2", [input.contractId, checkout.id]);
  if (!doc || doc.status !== "presented") throw conflict("This agreement version is no longer current");
  const signedAt = (opts.now ?? new Date()).toISOString();
  const final = doc.rendered.replace("{{signed_at}}", signedAt);
  return tx(async () => {
    await q("update contract_documents set status = 'signed', signed_name = $2, signed_at = $3, signer_user_id = $4, signer_ip = $5, rendered = $6, sha256 = $7 where id = $1",
      [doc.id, input.signedName.trim(), signedAt, actor.userId, input.ip ?? null, final, createHash("sha256").update(final).digest("hex")]);
    await q("update bookings set signature_status = 'signed', updated_at = now() where id = $1", [b.id]);
    if (b.offer_version_id) await q("update offer_versions set status = 'accepted', accepted_at = now() where id = $1 and status = 'published'", [b.offer_version_id]);
    await audit(actor, "contract.signed", "booking", b.id, { checkout: checkout.id, contract: doc.id });
    await notify({ kind: "signature", userId: b.user_id, subject: `Agreement signed for ${b.ref}`, body: "Your signed agreement is saved in your trip. Payment is the next step.", related: b.ref });
    await recomputeBookingStatus(b.id);
    return bookingById(b.id);
  });
}

// Called when ops publish a revision of an offer the traveler already chose.
export async function applyOfferRevision(actor: Actor, offerId: string, newVersionId: string) {
  const bookings = await q<BookingRow>(
    "select b.* from bookings b join offer_versions v on v.id = b.offer_version_id where v.offer_id = $1 and b.offer_version_id <> $2 and b.booking_status <> 'cancelled'", [offerId, newVersionId]);
  for (const b of bookings) {
    if (b.payment_status === "unpaid" || b.payment_status === "failed") {
      const nv = (await one<{ leg_prices: { seq: number; minor: number; carrier_org_id: string }[]; currency: string }>("select leg_prices, currency from offer_versions where id = $1", [newVersionId]))!;
      await supersedeOpenCheckout(b.id, "The operator revised the quote");
      await q("delete from booking_contracts where booking_id = $1 and role = 'air_carrier'", [b.id]);
      await createCarrierContracts(b.id, nv.leg_prices, nv.currency);
      await q("update bookings set offer_version_id = $2, signature_status = case when signature_status = 'unsigned' then 'unsigned' else 'needs_reacceptance' end, updated_at = now() where id = $1", [b.id, newVersionId]);
      await q("insert into booking_changes (booking_id, kind, material, detail, requested_by) values ($1,'offer_revised',true,$2,$3)", [b.id, JSON.stringify({ newVersionId }), actor.userId]);
      await notify({ kind: "material_change", userId: b.user_id, subject: `Quote revised for ${b.ref}`, body: "The operator revised your quote. Review the new price and terms and accept again before paying.", related: b.ref });
      await recomputeBookingStatus(b.id);
    } else {
      await q("insert into payment_exceptions (kind, booking_id, ref, detail) values ('offer_revised_after_payment',$1,$2,$3)", [b.id, b.ref, "The operator published a revision after payment started. The accepted version stays in force until operations resolve it with the traveler."]);
    }
  }
}

// Ops records a schedule or passenger change. Material changes need fresh
// acceptance and supplier reconfirmation.
export async function recordChange(actor: Actor, bookingRef: string, input: { kind: "schedule" | "passengers" | "other"; seq?: number; departLocal?: string; arriveLocal?: string; passengers?: number; note?: string; material: boolean }) {
  requireStaff(actor);
  const b = await bookingForActor(actor, bookingRef);
  return tx(async () => {
    if (input.kind === "schedule") {
      if (!input.seq || !input.departLocal || !input.arriveLocal) throw invalid("Give the leg and new local times");
      await q("insert into booking_changes (booking_id, kind, material, detail, requested_by) values ($1,'schedule',$2,$3,$4)", [b.id, input.material, JSON.stringify({ seq: input.seq, departLocal: input.departLocal, arriveLocal: input.arriveLocal, note: input.note }), actor.userId]);
      const s = (await scheduleForBooking(b)).find((x) => x.seq === input.seq)!;
      // Downstream car, hotel and event arrangements are flagged for
      // operations, never changed silently.
      for (const r of await q<{ id: string; ref: string; mode: string; pickup_local: string }>("select id, ref, mode, pickup_local from chauffeur_rides where trip_id = $1 and status <> 'cancelled' and (leg_seq = $2 or leg_seq is null)", [b.trip_id, input.seq])) {
        const suggested = r.mode === "charter_pickup" ? s.arrive_local : r.mode === "charter_dropoff" ? shiftLocal(s.depart_local, -90) : null;
        await q("insert into ops_flags (kind, booking_id, trip_id, entity, entity_id, detail) values ('flight_changed',$1,$2,'chauffeur_ride',$3,$4)",
          [b.id, b.trip_id, r.id, `Leg ${input.seq} now departs ${input.departLocal.replace("T", " ")} and arrives ${input.arriveLocal.replace("T", " ")} local. Ride ${r.ref} is still set for ${r.pickup_local.replace("T", " ")}.${suggested ? ` Suggested new pickup ${suggested.replace("T", " ")}; confirm with the chauffeur partner and traveler.` : ""}`]);
      }
      for (const h of await q<{ id: string; ref: string; start_date: string; name: string }>("select h.id, h.ref, h.start_date, l.name from hospitality_requests h join hospitality_listings l on l.id = h.listing_id where h.trip_id = $1 and h.status in ('requested','quoted','accepted','confirmed')", [b.trip_id]))
        await q("insert into ops_flags (kind, booking_id, trip_id, entity, entity_id, detail) values ('flight_changed',$1,$2,'hospitality_request',$3,$4)",
          [b.id, b.trip_id, h.id, `Leg ${input.seq} changed. Check ${h.name} (${h.ref}, from ${String(h.start_date).slice(0, 10)}) still fits the new arrival.`]);
    } else if (input.kind === "passengers") {
      if (!input.seq || !input.passengers) throw invalid("Give the leg and passenger count");
      const v = b.offer_version_id ? await one<{ seats: number }>("select seats from offer_versions where id = $1", [b.offer_version_id]) : null;
      if (v && input.passengers > v.seats) throw invalid(`The aircraft seats ${v.seats}`);
      await q("update mkt_legs set passengers = $3 where trip_id = $1 and seq = $2", [b.trip_id, input.seq, input.passengers]);
      await q("insert into booking_changes (booking_id, kind, material, detail, requested_by) values ($1,'passengers',$2,$3,$4)", [b.id, input.material, JSON.stringify(input), actor.userId]);
    } else {
      await q("insert into booking_changes (booking_id, kind, material, detail, requested_by) values ($1,'other',$2,$3,$4)", [b.id, input.material, JSON.stringify({ note: input.note }), actor.userId]);
    }
    if (input.material) {
      await q("update booking_contracts set confirmation_status = 'pending', confirmed_at = null, confirmed_by = null where booking_id = $1", [b.id]);
      await q("update leg_fbos set status = 'proposed', confirmed_at = null where booking_id = $1", [b.id]);
      await prepareCheckout(actor, bookingRef);
      if (b.signature_status === "signed") await q("update bookings set signature_status = 'needs_reacceptance' where id = $1", [b.id]);
      await notify({ kind: "material_change", userId: b.user_id, subject: `Booking ${b.ref} changed`, body: "Your itinerary changed. Review and accept the update.", related: b.ref });
      for (const c of await q<{ org_id: string }>("select org_id from booking_contracts where booking_id = $1", [b.id]))
        await notifyOrg(c.org_id, "material_change", `Booking ${b.ref} changed`, "A booking you are fulfilling changed. Please review and reconfirm.", b.ref);
    }
    await audit(actor, "booking.change", "booking", b.id, input);
    await recomputeBookingStatus(b.id);
  });
}

// ------------------------------------------------------------------ FBOs
/** A traveler asks for a change. Operations handle it; nothing changes until they confirm. */
export async function requestChangeByTraveler(actor: Actor, bookingRef: string, note: string) {
  const b = await bookingForActor(actor, bookingRef);
  if (b.user_id !== actor.userId) throw forbidden("Only the traveler can request a change here");
  const text = note.trim().slice(0, 1000);
  if (text.length < 5) throw invalid("Describe the change");
  await q("insert into ops_flags (kind, booking_id, trip_id, entity, entity_id, detail) values ('traveler_change_request',$1,$2,'booking',$1,$3)", [b.id, b.trip_id, text]);
  await audit(actor, "booking.change_requested", "booking", b.id, {});
  return { ok: true };
}

export async function fbosForAirport(airportId: string) {
  return q<{ id: string; name: string; hours: string | null; services: string[]; pickup_instructions: string | null; fictional: boolean }>("select id, name, hours, services, pickup_instructions, fictional from fbos where airport_id = $1 order by name", [airportId]);
}

async function carrierForLeg(bookingId: string, seq: number) {
  const cs = await q<ContractRow>("select * from booking_contracts where booking_id = $1 and role = 'air_carrier'", [bookingId]);
  return cs.find((c) => c.leg_seqs.map(Number).includes(seq)) ?? null;
}

export async function setLegFbo(actor: Actor, bookingRef: string, input: { legSeq: number; side: "departure" | "arrival"; fboId: string; confirm?: boolean }) {
  const b = await one<BookingRow>("select * from bookings where ref = $1", [bookingRef]);
  if (!b) throw notFound("Booking");
  const carrier = await carrierForLeg(b.id, input.legSeq);
  if (!carrier) throw invalid("Unknown leg");
  if (!isStaff(actor)) requireOrgAccess(actor, carrier.org_id, ["dispatcher", "agent"]);
  const leg = (await legsForTrip(b.trip_id)).find((l) => l.seq === input.legSeq)!;
  const airportId = input.side === "departure" ? leg.from.id : leg.to.id;
  const fbo = await one<{ id: string; name: string; pickup_instructions: string | null; airport_id: string }>("select id, name, pickup_instructions, airport_id from fbos where id = $1", [input.fboId]);
  if (!fbo || fbo.airport_id !== airportId) throw invalid("That FBO is not at this airport");
  // Only the operating carrier's dispatch (or EXJET ops) can confirm.
  const canConfirm = isStaff(actor) || ["owner", "admin", "dispatcher"].includes(memberRole(actor, carrier.org_id) ?? "");
  const status = input.confirm && canConfirm ? "confirmed" : "proposed";
  await q(`insert into leg_fbos (booking_id, leg_seq, side, fbo_id, status, confirmed_by, confirmed_at) values ($1,$2,$3,$4,$5,$6,$7)
           on conflict (booking_id, leg_seq, side) do update set fbo_id = excluded.fbo_id, status = excluded.status, confirmed_by = excluded.confirmed_by, confirmed_at = excluded.confirmed_at`,
    [b.id, input.legSeq, input.side, fbo.id, status, status === "confirmed" ? actor.userId : null, status === "confirmed" ? new Date().toISOString() : null]);
  // Share the exact FBO with the chauffeur ride tied to this leg and side.
  const mode = input.side === "arrival" ? "charter_pickup" : "charter_dropoff";
  const field = input.side === "arrival" ? "pickup" : "dropoff";
  const ride = await one<{ id: string; org_id: string; pickup: Record<string, unknown>; dropoff: Record<string, unknown> }>("select id, org_id, pickup, dropoff from chauffeur_rides where booking_id = $1 and leg_seq = $2 and mode = $3", [b.id, input.legSeq, mode]);
  if (ride) {
    const loc = { ...(ride[field] ?? {}), fboId: fbo.id, fboName: fbo.name, fboStatus: status, instructions: fbo.pickup_instructions };
    await q(`update chauffeur_rides set ${field} = $2 where id = $1`, [ride.id, JSON.stringify(loc)]);
    if (status === "confirmed") await notifyOrg(ride.org_id, "material_change", `FBO confirmed for ${b.ref}`, `${input.side === "arrival" ? "Pickup" : "Drop off"} is at ${fbo.name}.`, b.ref);
  }
  if (status !== "confirmed" && b.booking_status === "confirmed") await recomputeBookingStatus(b.id);
  await audit(actor, `fbo.${status}`, "booking", b.id, input);
  return { status };
}

// ---------------------------------------------------- supplier confirmation
export async function confirmFulfillment(actor: Actor, contractId: string) {
  const c = await one<ContractRow & { booking_ref: string }>("select c.*, b.ref booking_ref from booking_contracts c join bookings b on b.id = c.booking_id where c.id = $1", [contractId]);
  if (!c) throw notFound("Booking");
  requireOrgAccess(actor, c.org_id, ["dispatcher"]);
  if (c.role === "air_carrier") {
    const fbos = await q<{ leg_seq: number; side: string; status: string }>("select leg_seq, side, status from leg_fbos where booking_id = $1", [c.booking_id]);
    for (const seq of c.leg_seqs.map(Number)) for (const side of ["departure", "arrival"])
      if (!fbos.some((f) => f.leg_seq === seq && f.side === side && f.status === "confirmed")) throw invalid(`Confirm the ${side} FBO for leg ${seq} first`);
  } else {
    const rides = await q<{ pickup: { kind: string; fboStatus?: string }; dropoff: { kind: string; fboStatus?: string } | null }>("select pickup, dropoff from chauffeur_rides where booking_id = $1 and org_id = $2 and status <> 'cancelled'", [c.booking_id, c.org_id]);
    for (const r of rides) for (const loc of [r.pickup, r.dropoff]) if (loc?.kind === "fbo" && loc.fboStatus !== "confirmed") throw invalid("Waiting for the operator to confirm the FBO");
    await q("update chauffeur_rides set status = 'confirmed', confirmed_at = now() where booking_id = $1 and org_id = $2 and status = 'requested'", [c.booking_id, c.org_id]);
  }
  await q("update booking_contracts set confirmation_status = 'confirmed', confirmed_by = $2, confirmed_at = now() where id = $1", [contractId, actor.userId]);
  await audit(actor, "contract.confirmed", "booking_contract", contractId, {});
  await recomputeBookingStatus(c.booking_id);
}

// ---------------------------------------------------------- status rules
export async function recomputeBookingStatus(bookingId: string) {
  const b = await bookingById(bookingId);
  if (["cancelled", "completed"].includes(b.booking_status)) return b.booking_status;
  const contracts = await q<{ confirmation_status: string }>("select confirmation_status from booking_contracts where booking_id = $1", [bookingId]);
  let next: string;
  if (b.signature_status !== "signed") next = "pending_acceptance";
  else if (!["cleared", "partially_refunded"].includes(b.payment_status)) next = "awaiting_payment";
  else if (!contracts.length || contracts.some((c) => c.confirmation_status !== "confirmed")) next = "awaiting_supplier_confirmation";
  else {
    const paidCheckout = await one("select 1 from checkouts c join contract_documents d on d.checkout_id = c.id and d.status = 'signed' where c.booking_id = $1 and c.status = 'paid'", [bookingId]);
    next = paidCheckout ? "confirmed" : "awaiting_payment";
  }
  if (next !== b.booking_status) {
    await q("update bookings set booking_status = $2, confirmed_at = case when $2 = 'confirmed' then now() else confirmed_at end, updated_at = now() where id = $1", [bookingId, next]);
    if (next === "confirmed") {
      await notify({ kind: "booking_confirmed", userId: b.user_id, subject: `Booking ${b.ref} confirmed`, body: "Your trip is confirmed. Your FBO and chauffeur details are in your trip.", related: b.ref });
      const { queuePayoutsForBooking } = await import("./expay");
      await queuePayoutsForBooking(bookingId);
    }
  }
  return next;
}

// -------------------------------------------------------------- cancel
export async function cancelBooking(actor: Actor, bookingRef: string, reason: string) {
  const b = await bookingForActor(actor, bookingRef);
  if (!isStaff(actor) && b.payment_status !== "unpaid") throw forbidden("Contact EXJET support to cancel a paid booking");
  await q("update bookings set booking_status = 'cancelled', cancelled_at = now(), updated_at = now() where id = $1", [b.id]);
  await q("update checkouts set status = 'superseded' where booking_id = $1 and status = 'open'", [b.id]);
  await q("update chauffeur_rides set status = 'cancelled' where booking_id = $1", [b.id]);
  await q("update payouts set status = 'cancelled', updated_at = now() where contract_id in (select id from booking_contracts where booking_id = $1) and status in ('pending_review','approved')", [b.id]);
  await audit(actor, "booking.cancelled", "booking", b.id, { reason });
  for (const c of await q<{ org_id: string }>("select org_id from booking_contracts where booking_id = $1", [b.id]))
    await notifyOrg(c.org_id, "material_change", `Booking ${b.ref} cancelled`, "A booking you were fulfilling was cancelled.", b.ref);
}

// ------------------------------------------------------------- manifest
export async function saveManifest(actor: Actor, bookingRef: string, input: { leadName: string; leadPhone?: string; passengers: string[] }) {
  const b = await bookingForActor(actor, bookingRef);
  if (input.leadName.trim().length < 2) throw invalid("Enter the lead passenger's name");
  await q(`insert into manifests (booking_id, lead_name, lead_phone, passengers, updated_by) values ($1,$2,$3,$4,$5)
           on conflict (booking_id) do update set lead_name = excluded.lead_name, lead_phone = excluded.lead_phone, passengers = excluded.passengers, updated_by = excluded.updated_by, updated_at = now()`,
    [b.id, input.leadName.trim(), input.leadPhone ?? null, JSON.stringify(input.passengers.map((p) => p.trim()).filter(Boolean)), actor.userId]);
  await audit(actor, "manifest.saved", "booking", b.id, { count: input.passengers.length });
}

// Carrier staff read the manifest only for their own booking, once payment
// has cleared. Other suppliers never see it.
export async function manifestForSupplier(actor: Actor, orgId: string, bookingRef: string) {
  requireOrgAccess(actor, orgId, ["dispatcher", "agent"]);
  const row = await one<{ booking_id: string; payment_status: string }>(
    "select b.id booking_id, b.payment_status from bookings b join booking_contracts c on c.booking_id = b.id and c.org_id = $2 and c.role = 'air_carrier' where b.ref = $1", [bookingRef, orgId]);
  if (!row) throw notFound("Booking");
  if (!["cleared", "partially_refunded"].includes(row.payment_status)) throw forbidden("The manifest is shared once payment has cleared");
  await audit(actor, "manifest.viewed", "booking", row.booking_id, { orgId });
  return one<{ lead_name: string; lead_phone: string | null; passengers: string[] }>("select lead_name, lead_phone, passengers from manifests where booking_id = $1", [row.booking_id]);
}

// --------------------------------------------------------- traveler view
export async function bookingView(actor: Actor, bookingRef: string) {
  const b = await bookingForActor(actor, bookingRef);
  const legs = await legsForTrip(b.trip_id);
  const sched = await scheduleForBooking(b);
  const checkout = await one<CheckoutRow>("select * from checkouts where booking_id = $1 and status in ('open','paid') order by version desc limit 1", [b.id]);
  const contract = await currentContract(b.id);
  const signedDocs = await q<{ id: string; signed_at: string; sha256: string; checkout_id: string; status: string }>("select id, signed_at, sha256, checkout_id, status from contract_documents where booking_id = $1 and signed_at is not null order by signed_at", [b.id]);
  const fbos = await q<{ leg_seq: number; side: string; status: string; name: string; pickup_instructions: string | null; address: string | null; phone: string | null; fictional: boolean }>(
    "select lf.leg_seq, lf.side, lf.status, f.name, f.pickup_instructions, f.address, f.phone, f.fictional from leg_fbos lf join fbos f on f.id = lf.fbo_id where lf.booking_id = $1", [b.id]);
  const rides = await q<{ ref: string; mode: string; pickup_local: string; pickup_tz: string; pickup: Record<string, string | null>; dropoff: Record<string, string | null> | null; included_with_charter: boolean; traveler_price_minor: string; currency: string; status: string; vehicle: string; partner: string; passengers: number }>(
    `select r.ref, r.mode, r.pickup_local, r.pickup_tz, r.pickup, r.dropoff, r.included_with_charter, r.traveler_price_minor, r.currency, r.status, v.name vehicle, coalesce(o.trade_name, o.legal_name) partner, r.passengers
       from chauffeur_rides r join vehicle_classes v on v.id = r.vehicle_class_id join organizations o on o.id = r.org_id where r.booking_id = $1 and r.status <> 'cancelled' order by r.leg_seq nulls first`, [b.id]);
  const payments = await q<{ ref: string; method: string; status: string; currency: string; amount_minor: string; refunded_minor: string; instructions: Record<string, string>; created_at: string }>("select ref, method, status, currency, amount_minor, refunded_minor, instructions, created_at from payment_intents where booking_id = $1 order by created_at", [b.id]);
  const changes = await q<{ kind: string; material: boolean; detail: Record<string, unknown>; created_at: string }>("select kind, material, detail, created_at from booking_changes where booking_id = $1 order by created_at", [b.id]);
  const contracts = await q<{ id: string; role: string; confirmation_status: string; org_name: string; leg_seqs: number[] }>("select c.id, c.role, c.confirmation_status, coalesce(o.trade_name, o.legal_name) org_name, c.leg_seqs from booking_contracts c join organizations o on o.id = c.org_id where c.booking_id = $1 order by c.role", [b.id]);
  const receipts = await q<{ file_name: string; created_at: string }>("select file_name, created_at from wire_receipts where booking_id = $1", [b.id]);
  const refunds = await q<{ ref: string; amount_minor: string; currency: string; status: string; created_at: string }>("select ref, amount_minor, currency, status, created_at from refunds where booking_id = $1", [b.id]);
  const manifest = await one<{ lead_name: string; lead_phone: string | null; passengers: string[] }>("select lead_name, lead_phone, passengers from manifests where booking_id = $1", [b.id]);
  return { booking: b, legs, schedule: sched, checkout, contract, signedDocs, fbos, rides, payments, changes, contracts, receipts, refunds, manifest };
}

export async function uploadWireReceipt(actor: Actor, bookingRef: string, input: { fileName: string; bytes: Buffer | string }) {
  const b = await bookingForActor(actor, bookingRef);
  const sha = createHash("sha256").update(input.bytes).digest("hex");
  await q("insert into wire_receipts (booking_id, file_name, sha256, uploaded_by) values ($1,$2,$3,$4)", [b.id, input.fileName.slice(0, 200), sha, actor.userId]);
  await audit(actor, "wire_receipt.uploaded", "booking", b.id, { sha });
  // Recorded for operations only. It changes no payment, booking or payout status.
  return { recorded: true };
}

// ------------------------------------------------------ supplier bookings
export async function supplierBookings(actor: Actor, orgId: string) {
  requireOrgAccess(actor, orgId);
  return q<{ contract_id: string; role: string; booking_ref: string; booking_status: string; payment_status: string; confirmation_status: string; currency: string; amount_minor: string; leg_seqs: number[]; trip_id: string; payout_status: string | null; payout_ref: string | null }>(
    `select c.id contract_id, c.role, b.ref booking_ref, b.booking_status, b.payment_status, c.confirmation_status, c.currency, c.amount_minor, c.leg_seqs, b.trip_id, p.status payout_status, p.ref payout_ref
       from booking_contracts c join bookings b on b.id = c.booking_id left join payouts p on p.contract_id = c.id
      where c.org_id = $1 and b.signature_status <> 'unsigned' order by b.created_at desc`,
    [orgId],
  );
}

export { zonedToUtc };
