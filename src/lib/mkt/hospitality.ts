// Hotels, resorts, villas, F1 hospitality, sports and private events.
//
// Listings come from verified partners. In staging every partner is
// fictional and labeled; nothing implies a real partnership or ticket
// allocation. Availability is shown as confirmed only from an authorized
// inventory source that has not expired; everything else is on request.
// Fees for hotels and events are configurable and off until partner terms
// exist (fee_rules), so no fee is invented here.
import { q, one } from "../db";
import { type Actor, audit, conflict, invalid, notFound, notify, notifyOrg, ref, requireOrgAccess, requireStaff } from "./core";
import { bpsOf, toMinor } from "./money";
import { feeRule } from "./rules";
import { requireBookable } from "./membership";

type Listing = { id: string; ref: string; org_id: string; kind: string; name: string; market: string; country: string; airport_codes: string[]; description: string; categories: string[]; capacity: number | null; currency: string; from_price_minor: string | null; inventory_source: string; inventory_expires_at: string | null; availability_status: string; conditions: string | null; fictional: boolean; public: boolean };

const productFor = (kind: string) => (["hotel", "resort", "villa"].includes(kind) ? "hotel" : "event") as "hotel" | "event";

function availabilityOf(l: Listing, now: Date) {
  if (l.availability_status === "confirmed_inventory" && (!l.inventory_expires_at || new Date(l.inventory_expires_at) <= now)) return "on_request";
  return l.availability_status;
}

/** Public discovery. Member benefits (perks) are listed separately. */
export async function listings(filter: { kind?: string; market?: string; airport?: string } = {}, now = new Date()) {
  const rows = await q<Listing & { partner_name: string }>(
    `select l.*, coalesce(o.trade_name, o.legal_name) partner_name from hospitality_listings l join organizations o on o.id = l.org_id
      where l.public and o.status = 'verified' and ($1::text is null or l.kind = $1) and ($2::text is null or lower(l.market) like '%' || lower($2) || '%')
        and ($3::text is null or l.airport_codes ? upper($3)) order by l.kind, l.name`,
    [filter.kind ?? null, filter.market ?? null, filter.airport ?? null]);
  return rows.map((l) => ({
    ref: l.ref, kind: l.kind, name: l.name, partner: l.partner_name, market: l.market, country: l.country, airports: l.airport_codes, description: l.description, categories: l.categories,
    capacity: l.capacity, currency: l.currency, fromPriceMinor: l.from_price_minor ? Number(l.from_price_minor) : null, availability: availabilityOf(l, now), conditions: l.conditions, fictional: l.fictional,
  }));
}

export async function requestHospitality(actor: Actor, input: { listingRef: string; tripRef?: string; startDate: string; endDate: string; guests: number; category?: string; notes?: string }, now = new Date()) {
  const l = await one<Listing>("select * from hospitality_listings where ref = $1 and public", [input.listingRef]);
  if (!l) throw notFound("Listing");
  await requireBookable(actor.userId, productFor(l.kind), now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(input.endDate) || input.endDate < input.startDate) throw invalid("Choose valid dates");
  if (input.startDate < now.toISOString().slice(0, 10)) throw invalid("Choose dates in the future");
  if (!Number.isInteger(input.guests) || input.guests < 1) throw invalid("Enter the number of guests");
  if (l.capacity && input.guests > l.capacity) throw invalid(`This listing takes up to ${l.capacity} guests`);
  if (availabilityOf(l, now) === "sold_out") throw conflict("This listing is sold out");
  let tripId: string | null = null;
  if (input.tripRef) {
    const t = await one<{ id: string; user_id: string }>("select id, user_id from mkt_trips where ref = $1", [input.tripRef]);
    if (!t || t.user_id !== actor.userId) throw notFound("Trip");
    tripId = t.id;
  }
  const r = (await one<{ id: string; ref: string; status: string }>(
    "insert into hospitality_requests (ref, trip_id, user_id, listing_id, start_date, end_date, guests, category, notes) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id, ref, status",
    [ref("HSP"), tripId, actor.userId, l.id, input.startDate, input.endDate, input.guests, input.category ?? null, input.notes?.slice(0, 1000) ?? null]))!;
  await notifyOrg(l.org_id, "new_rfq", `Availability request ${r.ref}`, `${input.guests} guests, ${input.startDate} to ${input.endDate}. Please quote or decline.`, r.ref);
  await audit(actor, "hospitality.requested", "hospitality_request", r.id, { listing: l.ref });
  return { ...r, note: "Requested. Nothing is held or confirmed until the partner quotes and confirms." };
}

async function requestRow(requestRef: string) {
  const r = await one<{ id: string; ref: string; user_id: string; status: string; org_id: string; kind: string; quote_valid_until: string | null; listing_id: string }>(
    "select h.*, l.org_id, l.kind from hospitality_requests h join hospitality_listings l on l.id = h.listing_id where h.ref = $1", [requestRef]);
  if (!r) throw notFound("Request");
  return r;
}

/** The partner (or EXJET on its behalf) quotes the request. */
export async function quoteHospitality(actor: Actor, requestRef: string, input: { currency: string; amount: string | number; tax?: string | number; terms: string; validUntil: string }, now = new Date()) {
  const r = await requestRow(requestRef);
  requireOrgAccess(actor, r.org_id, ["agent", "dispatcher"]);
  if (!["requested", "quoted"].includes(r.status)) throw conflict(`This request is ${r.status}`);
  if (input.terms.trim().length < 10) throw invalid("Include the cancellation and payment terms");
  const valid = new Date(input.validUntil);
  if (!(valid > now)) throw invalid("The quote must be valid in the future");
  const minor = toMinor(input.amount, input.currency), tax = input.tax ? toMinor(input.tax, input.currency) : 0;
  const rule = await feeRule(productFor(r.kind));
  const bps = rule.applies ? rule.bps : 0;
  await q("update hospitality_requests set status = 'quoted', currency = $2, quote_minor = $3, tax_minor = $4, quote_terms = $5, quote_valid_until = $6, fee_bps = $7, fee_minor = $8, updated_at = now() where id = $1",
    [r.id, input.currency, minor, tax, input.terms.trim(), valid.toISOString(), bps, bpsOf(minor, bps)]);
  await notify({ kind: "new_quote", userId: r.user_id, subject: `Quote for ${r.ref}`, body: "Your hotel or event request has a quote to review.", related: r.ref });
  await audit(actor, "hospitality.quoted", "hospitality_request", r.id, { minor, currency: input.currency, feeBps: bps, feeRuleStatus: rule.status });
}

export async function acceptHospitalityQuote(actor: Actor, requestRef: string, now = new Date()) {
  const r = await requestRow(requestRef);
  if (r.user_id !== actor.userId) throw notFound("Request");
  if (r.status !== "quoted") throw conflict("There is no quote to accept");
  if (!r.quote_valid_until || new Date(r.quote_valid_until) <= now) {
    await q("update hospitality_requests set status = 'expired', updated_at = now() where id = $1", [r.id]);
    throw conflict("This quote has expired. Ask the partner for a new one.");
  }
  await q("update hospitality_requests set status = 'accepted', updated_at = now() where id = $1", [r.id]);
  await notifyOrg(r.org_id, "signature", `Quote accepted for ${r.ref}`, "The traveler accepted your quote. Confirm the booking.", r.ref);
  await audit(actor, "hospitality.accepted", "hospitality_request", r.id, {});
}

/** Confirmed only when the partner confirms with its own reference. */
export async function confirmHospitality(actor: Actor, requestRef: string, supplierConfirmation: string, fulfillmentNote?: string) {
  const r = await requestRow(requestRef);
  requireOrgAccess(actor, r.org_id, ["agent", "dispatcher"]);
  if (r.status !== "accepted") throw conflict("The traveler has not accepted a quote");
  if (supplierConfirmation.trim().length < 3) throw invalid("Enter the partner's confirmation reference");
  await q("update hospitality_requests set status = 'confirmed', supplier_confirmation = $2, fulfillment_note = $3, updated_at = now() where id = $1", [r.id, supplierConfirmation.trim(), fulfillmentNote ?? null]);
  await notify({ kind: "booking_confirmed", userId: r.user_id, subject: `${r.ref} confirmed`, body: "Your hotel or event arrangement is confirmed by the partner.", related: r.ref });
  await audit(actor, "hospitality.confirmed", "hospitality_request", r.id, {});
}

export async function declineHospitality(actor: Actor, requestRef: string, reason: string) {
  const r = await requestRow(requestRef);
  if (r.user_id === actor.userId) {
    if (!["requested", "quoted", "accepted"].includes(r.status)) throw conflict(`This request is ${r.status}`);
    await q("update hospitality_requests set status = 'cancelled', fulfillment_note = $2, updated_at = now() where id = $1", [r.id, reason]);
  } else {
    requireOrgAccess(actor, r.org_id, ["agent", "dispatcher"]);
    await q("update hospitality_requests set status = 'declined', fulfillment_note = $2, updated_at = now() where id = $1", [r.id, reason]);
    await notify({ kind: "material_change", userId: r.user_id, subject: `${r.ref} declined`, body: `The partner could not offer this request. ${reason}`, related: r.ref });
  }
  await audit(actor, "hospitality.closed", "hospitality_request", r.id, { reason });
}

export async function myHospitality(actor: Actor, tripId?: string) {
  return q<{ ref: string; name: string; kind: string; status: string; start_date: string; end_date: string; guests: number; currency: string | null; quote_minor: string | null; tax_minor: string | null; fee_minor: string | null; quote_terms: string | null; quote_valid_until: string | null; supplier_confirmation: string | null; fictional: boolean; perk_redemption_id: string | null; listing_id: string }>(
    `select h.ref, h.listing_id, l.name, l.kind, h.status, h.start_date, h.end_date, h.guests, h.currency, h.quote_minor, h.tax_minor, h.fee_minor, h.quote_terms, h.quote_valid_until, h.supplier_confirmation, l.fictional, h.perk_redemption_id
       from hospitality_requests h join hospitality_listings l on l.id = h.listing_id where h.user_id = $1 and ($2::uuid is null or h.trip_id = $2) order by h.created_at desc`,
    [actor.userId, tripId ?? null]);
}

export async function partnerHospitality(actor: Actor, orgId: string) {
  requireOrgAccess(actor, orgId);
  // Partners see only requests for their own listings, without traveler contact details.
  return q<{ ref: string; name: string; status: string; start_date: string; end_date: string; guests: number; category: string | null; notes: string | null; quote_minor: string | null; currency: string | null }>(
    "select h.ref, l.name, h.status, h.start_date, h.end_date, h.guests, h.category, h.notes, h.quote_minor, h.currency from hospitality_requests h join hospitality_listings l on l.id = h.listing_id where l.org_id = $1 order by h.created_at desc", [orgId]);
}

export async function opsHospitality(actor: Actor) {
  requireStaff(actor);
  return q<{ ref: string; name: string; partner: string; status: string; start_date: string; guests: number; email: string }>(
    "select h.ref, l.name, coalesce(o.trade_name, o.legal_name) partner, h.status, h.start_date, h.guests, u.email from hospitality_requests h join hospitality_listings l on l.id = h.listing_id join organizations o on o.id = l.org_id join users u on u.id = h.user_id order by h.created_at desc limit 200");
}

