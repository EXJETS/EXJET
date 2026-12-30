// Supplier offers. An offer is a thread of immutable versions: revising adds a
// version and never edits one a traveler accepted (also enforced by a
// database trigger). EXJET operations publish a version to the traveler only
// after the operator's owner or dispatch approval is recorded.
import { z } from "zod";
import { q, one, tx } from "../db";
import { type Actor, audit, conflict, forbidden, invalid, isStaff, notFound, notify, ref, requireOrgAccess, requireStaff, tzAbbr, zonedToUtc } from "./core";
import { bpsOf, formatMoney, sum, toMinor } from "./money";
import { eligibilityRule, feeRule } from "./rules";
import { evaluate, type AircraftKind } from "./eligibility";
import { eligibleSupplierIds, legsForTrip, tripForActor } from "./requests";

const termsSchema = z.object({
  cancellation: z.string().min(3).max(600),
  payment: z.string().max(400).optional(),
  catering: z.string().max(200).optional(),
  wifi: z.string().max(200).optional(),
  deicing: z.string().max(200).optional(),
  waiting: z.string().max(200).optional(),
  other: z.string().max(600).optional(),
});

export const offerInput = z.object({
  orgId: z.string().uuid(),
  operatingCarrierOrgId: z.string().uuid().optional(),
  aircraftModelId: z.string().uuid(),
  aircraftUnitId: z.string().uuid().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  legPrices: z.array(z.object({ seq: z.coerce.number().int().min(1), amount: z.union([z.string(), z.number()]), carrierOrgId: z.string().uuid().optional() })).min(1),
  taxLines: z.array(z.object({ label: z.string().min(2).max(80), amount: z.union([z.string(), z.number()]) })).default([]),
  taxStatus: z.enum(["provided", "pending_review"]).default("provided"),
  schedule: z.array(z.object({ seq: z.coerce.number().int().min(1), departLocal: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/), arriveLocal: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/) })).min(1),
  seats: z.coerce.number().int().min(1).max(400),
  luggageNote: z.string().max(300).optional(),
  terms: termsSchema,
  includesChauffeur: z.boolean().default(false),
  validUntil: z.string().min(10),
  approval: z.object({ name: z.string().min(2).max(120), role: z.enum(["owner", "dispatch"]) }).optional(),
  source: z.enum(["portal", "email_entry"]).default("portal"),
  sourceNote: z.string().max(1000).optional(),
});
export type OfferInput = z.infer<typeof offerInput>;

type VersionRow = {
  id: string; offer_id: string; version: number; aircraft_model_id: string; aircraft_unit_id: string | null; currency: string;
  leg_prices: { seq: number; minor: number; carrier_org_id: string }[]; subtotal_minor: string; tax_lines: { label: string; minor: number }[];
  tax_status: "provided" | "pending_review"; schedule: { seq: number; depart_local: string; arrive_local: string; depart_tz: string; arrive_tz: string; depart_utc: string; arrive_utc: string }[];
  seats: number; luggage_note: string | null; terms: Record<string, string>; includes_chauffeur: boolean; valid_until: string;
  approval_status: "pending" | "approved"; approved_by_name: string | null; approved_role: string | null; status: string; created_at: string; published_at: string | null;
};

async function validateAndBuild(actor: Actor, requestId: string, input: OfferInput, now: Date) {
  const req = await one<{ id: string; trip_id: string; status: string }>("select id, trip_id, status from mkt_requests where id = $1", [requestId]);
  if (!req) throw notFound("Request");
  if (["closed", "cancelled"].includes(req.status)) throw conflict("This request is closed");
  requireOrgAccess(actor, input.orgId, ["agent", "approver", "dispatcher"]);
  if (input.source === "email_entry" && !isStaff(actor)) throw forbidden("Only EXJET operations can enter emailed quotes");
  const eligible = new Set(await eligibleSupplierIds());
  if (!eligible.has(input.orgId)) throw invalid("This supplier is not approved to quote");
  const dispatched = await one("select 1 from request_dispatches where request_id = $1 and org_id = $2", [requestId, input.orgId]);
  if (!dispatched) {
    if (!isStaff(actor)) throw forbidden("This request was not sent to your company");
    await q("insert into request_dispatches (request_id, org_id, assigned_by) values ($1,$2,$3) on conflict do nothing", [requestId, input.orgId, actor.userId]);
  }
  const org = (await one<{ kind: string }>("select kind from organizations where id = $1", [input.orgId]))!;
  const carrierId = input.operatingCarrierOrgId ?? (org.kind === "operator" ? input.orgId : undefined);
  if (!carrierId) throw invalid("A broker must name the operating carrier");
  const carrierIds = new Set([carrierId, ...input.legPrices.map((l) => l.carrierOrgId ?? carrierId)]);
  for (const cid of carrierIds) {
    const c = await one<{ kind: string }>("select kind from organizations where id = $1", [cid]);
    if (!c || c.kind !== "operator") throw invalid("The operating carrier must be an operator");
    if (!eligible.has(cid)) throw invalid("The operating carrier is not verified and approved by EXJET");
  }
  if (org.kind === "operator" && [...carrierIds].some((c) => c !== input.orgId)) throw invalid("An operator quotes only its own flights");

  const model = await one<{ id: string; kind: string; family: string | null; launch_year: number | null; model: string }>("select id, kind, family, launch_year, model from aircraft_models where id = $1", [input.aircraftModelId]);
  if (!model) throw invalid("Unknown aircraft model");
  if (input.aircraftUnitId) {
    const unit = await one<{ operator_org_id: string; marketplace_status: string; model_id: string; eligibility_status: string; eligibility_reason: string | null }>("select operator_org_id, marketplace_status, model_id, eligibility_status, eligibility_reason from aircraft_units where id = $1", [input.aircraftUnitId]);
    if (!unit || unit.model_id !== input.aircraftModelId) throw invalid("That aircraft does not match the model");
    if (!carrierIds.has(unit.operator_org_id)) throw invalid("That aircraft is not operated by the operating carrier");
    if (unit.marketplace_status !== "approved") throw invalid("That aircraft is not approved for the marketplace yet");
    if (unit.eligibility_status !== "eligible") throw invalid(`That aircraft does not meet EXJET's aircraft age rule: ${unit.eligibility_reason ?? "year unknown"}`);
  } else {
    const el = evaluate({ kind: model.kind as AircraftKind, manufacturer: "", model: model.model, category: "unknown", launchYear: model.launch_year, family: model.family }, null, await eligibilityRule());
    if (!el.eligible) throw invalid(`Name the exact aircraft: without its year, ${model.model} does not meet EXJET's aircraft age rule`);
  }

  const legs = await legsForTrip(req.trip_id);
  const seqs = legs.map((l) => l.seq).sort().join(",");
  if (input.legPrices.map((l) => l.seq).sort().join(",") !== seqs) throw invalid("Price every leg of the request once");
  if (input.schedule.map((l) => l.seq).sort().join(",") !== seqs) throw invalid("Give a schedule for every leg");
  const legPrices = input.legPrices.map((l) => {
    const minor = toMinor(String(l.amount), input.currency);
    if (minor <= 0) throw invalid(`Leg ${l.seq} needs a price above zero`);
    return { seq: l.seq, minor, carrier_org_id: l.carrierOrgId ?? carrierId };
  });
  const taxLines = input.taxLines.map((t) => ({ label: t.label, minor: toMinor(String(t.amount), input.currency) }));
  const schedule = input.schedule.map((s) => {
    const leg = legs.find((l) => l.seq === s.seq)!;
    const du = zonedToUtc(s.departLocal, leg.from.tz), au = zonedToUtc(s.arriveLocal, leg.to.tz);
    if (au <= du) throw invalid(`Leg ${s.seq} arrives before it departs`);
    return { seq: s.seq, depart_local: s.departLocal, arrive_local: s.arriveLocal, depart_tz: leg.from.tz, arrive_tz: leg.to.tz, depart_utc: du.toISOString(), arrive_utc: au.toISOString() };
  });
  const validUntil = new Date(input.validUntil);
  if (Number.isNaN(validUntil.getTime())) throw invalid("Set a valid expiry");
  if (validUntil <= now) throw invalid("The quote expiry must be in the future");
  const maxPax = Math.max(...legs.map((l) => l.passengers));
  if (input.seats < maxPax) throw invalid(`The aircraft must seat at least ${maxPax} passengers`);
  return { req, carrierId, legPrices, taxLines, schedule, validUntil, subtotal: sum(legPrices.map((l) => l.minor)) };
}

export async function submitOffer(actor: Actor, requestId: string, raw: unknown, opts: { now?: Date } = {}) {
  const input = offerInput.parse(raw);
  const now = opts.now ?? new Date();
  const b = await validateAndBuild(actor, requestId, input, now);
  return tx(async () => {
    const offer = (await one<{ id: string; ref: string }>(
      "insert into offers (ref, request_id, org_id, operating_carrier_org_id, source, source_note, created_by) values ($1,$2,$3,$4,$5,$6,$7) returning id, ref",
      [ref("OFR"), requestId, input.orgId, b.carrierId, input.source, input.sourceNote ?? null, actor.userId],
    ))!;
    const v = await insertVersion(actor, offer.id, 1, input, b);
    await q("update request_dispatches set status = 'quoted' where request_id = $1 and org_id = $2", [requestId, input.orgId]);
    await audit(actor, "offer.submitted", "offer", offer.id, { version: 1, source: input.source, subtotal: b.subtotal, currency: input.currency });
    return { offerId: offer.id, offerRef: offer.ref, versionId: v.id };
  });
}

async function insertVersion(actor: Actor, offerId: string, version: number, input: OfferInput, b: Awaited<ReturnType<typeof validateAndBuild>>) {
  const approved = !!input.approval;
  return (await one<{ id: string }>(
    `insert into offer_versions (offer_id, version, aircraft_model_id, aircraft_unit_id, currency, leg_prices, subtotal_minor, tax_lines, tax_status, schedule, seats, luggage_note, terms, includes_chauffeur, valid_until,
       approval_status, approved_by_name, approved_role, approved_at, created_by)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) returning id`,
    [offerId, version, input.aircraftModelId, input.aircraftUnitId ?? null, input.currency, JSON.stringify(b.legPrices), b.subtotal, JSON.stringify(b.taxLines), input.taxStatus,
      JSON.stringify(b.schedule), input.seats, input.luggageNote ?? null, JSON.stringify(input.terms), input.includesChauffeur, b.validUntil.toISOString(),
      approved ? "approved" : "pending", input.approval?.name ?? null, input.approval?.role ?? null, approved ? new Date().toISOString() : null, actor.userId],
  ))!;
}

// A revision is a new version. Earlier versions are left as they are; an
// accepted version can never change.
export async function reviseOffer(actor: Actor, offerId: string, raw: unknown, opts: { now?: Date } = {}) {
  const input = offerInput.parse(raw);
  const offer = await one<{ id: string; request_id: string; org_id: string }>("select id, request_id, org_id from offers where id = $1", [offerId]);
  if (!offer) throw notFound("Offer");
  if (offer.org_id !== input.orgId) throw forbidden();
  const b = await validateAndBuild(actor, offer.request_id, input, opts.now ?? new Date());
  return tx(async () => {
    const last = (await one<{ v: number }>("select max(version) v from offer_versions where offer_id = $1", [offerId]))!;
    const v = await insertVersion(actor, offerId, Number(last.v) + 1, input, b);
    await q("update offer_versions set status = 'withdrawn' where offer_id = $1 and status = 'submitted' and id <> $2", [offerId, v.id]);
    await audit(actor, "offer.revised", "offer", offerId, { version: Number(last.v) + 1 });
    return { versionId: v.id, version: Number(last.v) + 1 };
  });
}

export async function recordApproval(actor: Actor, versionId: string, approval: { name: string; role: "owner" | "dispatch" }) {
  const v = await one<{ org_id: string; status: string }>("select o.org_id, v.status from offer_versions v join offers o on o.id = v.offer_id where v.id = $1", [versionId]);
  if (!v) throw notFound("Offer");
  requireOrgAccess(actor, v.org_id, ["approver", "dispatcher"]);
  if (v.status !== "submitted") throw conflict("Only a submitted version can be approved");
  if (approval.name.trim().length < 2) throw invalid("Enter the approver's name");
  await q("update offer_versions set approval_status = 'approved', approved_by_name = $2, approved_role = $3, approved_at = now() where id = $1", [versionId, approval.name.trim(), approval.role]);
  await audit(actor, "offer.approved", "offer_version", versionId, approval);
}

export async function publishOffer(actor: Actor, versionId: string, opts: { now?: Date } = {}) {
  requireStaff(actor);
  const now = opts.now ?? new Date();
  const v = await one<VersionRow & { request_id: string; org_id: string; carrier: string }>(
    "select v.*, o.request_id, o.org_id, o.operating_carrier_org_id carrier from offer_versions v join offers o on o.id = v.offer_id where v.id = $1", [versionId]);
  if (!v) throw notFound("Offer");
  if (v.status !== "submitted") throw conflict(`This version is ${v.status}`);
  if (v.approval_status !== "approved") throw invalid("Operator owner or dispatch approval is missing. It cannot be shown to the traveler yet.");
  if (new Date(v.valid_until) <= now) {
    await q("update offer_versions set status = 'expired' where id = $1", [versionId]);
    throw invalid("This quote has expired");
  }
  const eligible = new Set(await eligibleSupplierIds());
  const carriers = new Set([v.carrier, ...v.leg_prices.map((l) => l.carrier_org_id)]);
  for (const c of carriers) if (!eligible.has(c)) throw invalid("The operating carrier is no longer approved");
  return tx(async () => {
    await q("update offer_versions set status = 'superseded' where offer_id = $1 and status = 'published' and id <> $2", [v.offer_id, versionId]);
    await q("update offer_versions set status = 'published', published_at = now(), published_by = $2 where id = $1", [versionId, actor.userId]);
    await q("update mkt_requests set status = case when status in ('submitted','waiting_for_quotes') then 'offers_received' else status end, first_offer_at = coalesce(first_offer_at, now()) where id = $1", [v.request_id]);
    const owner = (await one<{ user_id: string; ref: string }>("select t.user_id, t.ref from mkt_requests r join mkt_trips t on t.id = r.trip_id where r.id = $1", [v.request_id]))!;
    await notify({ kind: "new_quote", userId: owner.user_id, subject: `New quote for trip ${owner.ref}`, body: "A new charter quote is ready to compare in your EXJET trip.", related: owner.ref });
    await audit(actor, "offer.published", "offer_version", versionId, {});
    // A revision of an offer already chosen by the traveler is a material change.
    const { applyOfferRevision } = await import("./bookings");
    await applyOfferRevision(actor, v.offer_id, versionId);
    return { ok: true };
  });
}

export async function expireOffers(now = new Date()) {
  const rows = await q<{ id: string }>("update offer_versions set status = 'expired' where status in ('submitted','published') and valid_until <= $1 returning id", [now.toISOString()]);
  return rows.length;
}

// ------------------------------------------------------------ traveler cards
export type OfferCard = {
  offerRef: string; versionId: string; version: number; status: "published" | "accepted" | "expired";
  expired: boolean; validUntil: string;
  carrier: { name: string; legalName: string; authority: string | null; country: string | null };
  via: { name: string; role: "broker" } | null;
  aircraft: { manufacturer: string; model: string; category: string; seats: number; luggageCuft: number | null; amenities: string[]; year: number | null };
  images: { url: string; kind: string; representative: boolean; alt: string }[];
  floorPlan: { seats: number; representative: true };
  legs: { seq: number; from: string; to: string; departLocal: string; departTz: string; departAbbr: string; arriveLocal: string; arriveTz: string; arriveAbbr: string; departUtc: string; arriveUtc: string }[];
  currency: string; subtotalMinor: number; feeMinor: number; taxLines: { label: string; minor: number }[]; taxStatus: "provided" | "pending_review"; totalMinor: number;
  includesChauffeur: boolean; terms: Record<string, string>; luggageNote: string | null;
};

export async function offerCardsForTrip(actor: Actor, tripRef: string, opts: { now?: Date } = {}): Promise<OfferCard[]> {
  const { request, legs } = await tripForActor(actor, tripRef);
  if (!request) return [];
  const now = opts.now ?? new Date();
  const rows = await q<VersionRow & { ref: string; org_id: string; carrier_id: string }>(
    `select v.*, o.ref, o.org_id, o.operating_carrier_org_id carrier_id from offer_versions v join offers o on o.id = v.offer_id
      where o.request_id = $1 and v.status in ('published','accepted','expired') and v.published_at is not null
        and v.version = (select max(v2.version) from offer_versions v2 where v2.offer_id = v.offer_id and v2.status in ('published','accepted','expired') and v2.published_at is not null)
      order by v.subtotal_minor`,
    [request.id],
  );
  return Promise.all(rows.map((r) => toCard(r, legs, now)));
}

export async function offerCardByVersion(versionId: string, now = new Date()) {
  const r = await one<VersionRow & { ref: string; org_id: string; carrier_id: string; trip_id: string }>(
    `select v.*, o.ref, o.org_id, o.operating_carrier_org_id carrier_id, rq.trip_id from offer_versions v join offers o on o.id = v.offer_id join mkt_requests rq on rq.id = o.request_id where v.id = $1`, [versionId]);
  if (!r) throw notFound("Offer");
  return toCard(r, await legsForTrip(r.trip_id), now);
}

async function toCard(r: VersionRow & { ref: string; org_id: string; carrier_id: string }, legs: Awaited<ReturnType<typeof legsForTrip>>, now: Date): Promise<OfferCard> {
  const carrier = (await one<{ trade_name: string | null; legal_name: string; jurisdiction_country: string | null }>("select trade_name, legal_name, jurisdiction_country from organizations where id = $1", [r.carrier_id]))!;
  const cert = await one<{ authority: string; certificate_number: string }>("select authority, certificate_number from operator_certificates where org_id = $1 and verification_status = 'verified' limit 1", [r.carrier_id]);
  const submitter = r.org_id !== r.carrier_id ? await one<{ trade_name: string | null; legal_name: string; kind: string }>("select trade_name, legal_name, kind from organizations where id = $1", [r.org_id]) : null;
  const model = (await one<{ manufacturer: string; model: string; category: string; typical_seats: number; luggage_cuft: number | null; images: OfferCard["images"] }>("select manufacturer, model, category, typical_seats, luggage_cuft, images from aircraft_models where id = $1", [r.aircraft_model_id]))!;
  // Individual aircraft data stays private: no registration, serial or operator ratings.
  const unit = r.aircraft_unit_id ? await one<{ year: number | null; luggage_cuft: number | null; amenities: string[]; photos: OfferCard["images"] }>("select year, luggage_cuft, amenities, photos from aircraft_units where id = $1", [r.aircraft_unit_id]) : null;
  const subtotal = Number(r.subtotal_minor);
  const charterRule = await feeRule("charter");
  const fee = bpsOf(subtotal, charterRule.applies ? charterRule.bps : 0);
  const tax = sum(r.tax_lines.map((t) => t.minor));
  const expired = r.status === "expired" || (r.status !== "accepted" && new Date(r.valid_until) <= now);
  const imgs = (unit?.photos?.length ? unit.photos : model.images) ?? [];
  return {
    offerRef: r.ref, versionId: r.id, version: r.version, status: expired ? "expired" : (r.status as "published" | "accepted"), expired, validUntil: new Date(r.valid_until).toISOString(),
    carrier: { name: carrier.trade_name ?? carrier.legal_name, legalName: carrier.legal_name, authority: cert ? `${cert.authority} ${cert.certificate_number}` : null, country: carrier.jurisdiction_country },
    via: submitter && submitter.kind === "broker" ? { name: submitter.trade_name ?? submitter.legal_name, role: "broker" } : null,
    aircraft: { manufacturer: model.manufacturer, model: model.model, category: model.category, seats: r.seats, luggageCuft: unit?.luggage_cuft ?? model.luggage_cuft, amenities: unit?.amenities ?? [], year: unit?.year ?? null },
    images: imgs.map((i) => ({ ...i, representative: i.representative !== false })),
    floorPlan: { seats: r.seats, representative: true },
    legs: r.schedule.map((s) => {
      const leg = legs.find((l) => l.seq === s.seq)!;
      return { seq: s.seq, from: leg.from.code, to: leg.to.code, departLocal: s.depart_local, departTz: s.depart_tz, departAbbr: tzAbbr(s.depart_tz, new Date(s.depart_utc)), arriveLocal: s.arrive_local, arriveTz: s.arrive_tz, arriveAbbr: tzAbbr(s.arrive_tz, new Date(s.arrive_utc)), departUtc: s.depart_utc, arriveUtc: s.arrive_utc };
    }).sort((a, b) => a.seq - b.seq),
    currency: r.currency, subtotalMinor: subtotal, feeMinor: fee, taxLines: r.tax_lines, taxStatus: r.tax_status, totalMinor: subtotal + fee + tax,
    includesChauffeur: r.includes_chauffeur, terms: r.terms, luggageNote: r.luggage_note,
  };
}

// ------------------------------------------------------------- comparison
export type Comparison = {
  cheapest: string | null; earliest: string | null;
  basis: { currency: string; rates: { from: string; ratePpm: number; asOf: string }[] } | null;
  differingTerms: string[];
};

export async function compareOffers(cards: OfferCard[]): Promise<Comparison> {
  const live = cards.filter((c) => !c.expired);
  if (!live.length) return { cheapest: null, earliest: null, basis: null, differingTerms: [] };
  const currencies = [...new Set(live.map((c) => c.currency))];
  let basis: Comparison["basis"] = null;
  const comparable = new Map<string, number>();
  if (currencies.length === 1) {
    for (const c of live) comparable.set(c.versionId, c.totalMinor);
  } else {
    // Mixed currencies are compared in USD and the conversion basis is shown.
    const { convert } = await import("./money");
    const rates: { from: string; ratePpm: number; asOf: string }[] = [];
    for (const cur of currencies) {
      if (cur === "USD") continue;
      const r = await one<{ rate_ppm: string; as_of: string }>("select rate_ppm, as_of from fx_rates where base = $1 and quote = 'USD' order by as_of desc limit 1", [cur]);
      if (!r) continue;
      rates.push({ from: cur, ratePpm: Number(r.rate_ppm), asOf: new Date(r.as_of).toISOString() });
    }
    basis = { currency: "USD", rates };
    for (const c of live) {
      if (c.currency === "USD") comparable.set(c.versionId, c.totalMinor);
      const rate = rates.find((x) => x.from === c.currency);
      if (rate) comparable.set(c.versionId, convert(c.totalMinor, c.currency, "USD", rate.ratePpm));
    }
  }
  const byPrice = [...comparable.entries()].sort((a, b) => a[1] - b[1]);
  const byTime = [...live].sort((a, b) => a.legs[0].departUtc.localeCompare(b.legs[0].departUtc));
  const keys = new Set(live.flatMap((c) => Object.keys(c.terms)));
  const differing = [...keys].filter((k) => new Set(live.map((c) => (c.terms[k] ?? "").trim())).size > 1);
  if (new Set(live.map((c) => c.includesChauffeur)).size > 1) differing.push("chauffeur");
  return { cheapest: byPrice[0]?.[0] ?? null, earliest: byTime[0]?.versionId ?? null, basis, differingTerms: differing };
}

// --------------------------------------------------------------- supplier
export async function supplierOffers(actor: Actor, orgId: string, requestId?: string) {
  requireOrgAccess(actor, orgId);
  return q<VersionRow & { ref: string; request_ref: string }>(
    `select v.*, o.ref, r.ref request_ref from offer_versions v join offers o on o.id = v.offer_id join mkt_requests r on r.id = o.request_id
      where o.org_id = $1 ${requestId ? "and o.request_id = $2" : ""} order by v.created_at desc`,
    requestId ? [orgId, requestId] : [orgId],
  );
}

export async function opsOffersForRequest(actor: Actor, requestId: string) {
  requireStaff(actor);
  return q<VersionRow & { ref: string; org_name: string; carrier_name: string; source: string }>(
    `select v.*, o.ref, o.source, coalesce(so.trade_name, so.legal_name) org_name, coalesce(co.trade_name, co.legal_name) carrier_name
       from offer_versions v join offers o on o.id = v.offer_id join organizations so on so.id = o.org_id join organizations co on co.id = o.operating_carrier_org_id
      where o.request_id = $1 order by o.created_at, v.version`,
    [requestId],
  );
}

export function describeTotal(c: Pick<OfferCard, "currency" | "subtotalMinor" | "feeMinor" | "totalMinor" | "taxStatus">) {
  return {
    quoted: formatMoney(c.subtotalMinor, c.currency),
    fee: formatMoney(c.feeMinor, c.currency),
    total: formatMoney(c.totalMinor, c.currency),
    taxesKnown: c.taxStatus === "provided",
  };
}
