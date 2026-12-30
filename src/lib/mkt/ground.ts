// Standalone chauffeur bookings and empty legs.
//
// Chauffeur: airport transfer, point to point, hourly and round trip. Paid
// rides carry the disclosed ground fee (4% staging default) and default to
// card checkout through EXPAY. The exact pickup is shown once the partner
// confirms it. A car included with a charter is handled in bookings.ts and
// is never charged again.
//
// Empty legs: searchable by route, date window and seats. Expired or past
// inventory is never bookable; a request waits for the operator to confirm.
import { q, one, tx } from "../db";
import { type Actor, MktError, audit, conflict, invalid, isStaff, notFound, notifyOrg, ref, requireOrgAccess, zonedToUtc } from "./core";
import { airportById } from "./airports";
import { requireBookable } from "./membership";

export type RideMode = "airport_transfer" | "city_to_city" | "hourly" | "round_trip";
export type Place = { kind: "airport"; airportId: string } | { kind: "address"; address: string };

export async function vehicleOptions(input: { airportId?: string; country?: string; passengers: number; luggage?: number }) {
  return q<{ id: string; org_id: string; org_name: string; class: string; name: string; passengers: number; luggage: number; currency: string; transfer_minor: string; hourly_minor: string; min_hours: number; inclusions: string[] }>(
    `select v.id, v.org_id, coalesce(o.trade_name, o.legal_name) org_name, v.class, v.name, v.passengers, v.luggage, v.currency, v.transfer_minor, v.hourly_minor, v.min_hours, v.inclusions
       from vehicle_classes v join organizations o on o.id = v.org_id
      where v.active and o.status = 'verified' and o.approved_for_rfq and v.passengers >= $1 and v.luggage >= $2
        and exists (select 1 from chauffeur_markets m where m.org_id = v.org_id and ($3::uuid is null or m.airport_ids @> to_jsonb(array[$3::text])) and ($4::text is null or m.country = $4))
      order by v.transfer_minor`,
    [input.passengers, input.luggage ?? 0, input.airportId ?? null, input.country ?? null]);
}

function priceFor(mode: RideMode, v: { transfer_minor: string; hourly_minor: string; min_hours: number }, hours?: number) {
  if (mode === "hourly") {
    const h = Math.max(hours ?? 0, v.min_hours);
    return { minor: Number(v.hourly_minor) * h, hours: h };
  }
  if (mode === "round_trip") return { minor: Number(v.transfer_minor) * 2, hours: null };
  return { minor: Number(v.transfer_minor), hours: null };
}

async function placeJson(p: Place) {
  if (p.kind === "airport") {
    const a = await airportById(p.airportId);
    if (!a) throw invalid("Unknown airport");
    return { json: { kind: "airport", airportId: a.id, airport: a.icao ?? a.iata, name: a.name, exactPickup: "Shared once the chauffeur partner confirms (terminal or FBO)", pickupStatus: "pending" }, tz: a.tz, airportId: a.id as string };
  }
  if (p.address.trim().length < 5) throw invalid("Enter the full address");
  return { json: { kind: "address", address: p.address.trim().slice(0, 300), pickupStatus: "pending" }, tz: null, airportId: null };
}

/**
 * Book a standalone chauffeur ride. Creates a trip, a chauffeur booking and
 * the supplier contract; the traveler then reviews the price, signs and pays.
 */
export async function bookChauffeur(actor: Actor, input: {
  mode: RideMode; vehicleClassId: string; pickup: Place; dropoff?: Place; pickupLocal: string; tz?: string; hours?: number; returnLocal?: string; passengers: number; luggage: number; notes?: string;
}, opts: { now?: Date } = {}) {
  await requireBookable(actor.userId, "ground", opts.now);
  const now = opts.now ?? new Date();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.pickupLocal)) throw invalid("Choose a pickup date and time");
  if (input.mode !== "hourly" && !input.dropoff) throw invalid("Choose a drop-off");
  if (input.mode === "airport_transfer" && input.pickup.kind !== "airport" && input.dropoff?.kind !== "airport") throw invalid("An airport transfer starts or ends at an airport");
  if (input.mode === "round_trip" && !input.returnLocal) throw invalid("Choose the return pickup time");
  const v = await one<{ id: string; org_id: string; currency: string; transfer_minor: string; hourly_minor: string; min_hours: number; passengers: number; luggage: number; name: string }>(
    "select v.* from vehicle_classes v join organizations o on o.id = v.org_id where v.id = $1 and v.active and o.status = 'verified' and o.approved_for_rfq", [input.vehicleClassId]);
  if (!v) throw invalid("That vehicle is not available");
  if (v.passengers < input.passengers) throw invalid(`The ${v.name} seats ${v.passengers}`);
  if (v.luggage < input.luggage) throw invalid(`The ${v.name} takes ${v.luggage} bags`);
  const pick = await placeJson(input.pickup);
  const drop = input.dropoff ? await placeJson(input.dropoff) : null;
  const airportIds = [pick.airportId, drop?.airportId].filter(Boolean) as string[];
  for (const a of airportIds) {
    const covers = await one("select 1 from chauffeur_markets where org_id = $1 and airport_ids @> to_jsonb(array[$2::text])", [v.org_id, a]);
    if (!covers) throw invalid("That chauffeur partner does not serve this airport");
  }
  const tz = pick.tz ?? drop?.tz ?? input.tz;
  if (!tz) throw invalid("Choose the time zone for an address-to-address ride");
  const pickupUtc = zonedToUtc(input.pickupLocal, tz);
  if (pickupUtc.getTime() < now.getTime() + 2 * 3600_000) throw invalid("Choose a pickup at least 2 hours from now");
  const price = priceFor(input.mode, v, input.hours);
  return tx(async () => {
    const trip = (await one<{ id: string; ref: string }>("insert into mkt_trips (ref, user_id, kind, notes) values ($1,$2,'chauffeur',$3) returning id, ref", [ref("TRP"), actor.userId, input.notes ?? null]))!;
    const b = (await one<{ id: string; ref: string }>("insert into bookings (ref, trip_id, user_id, kind, payment_method) values ($1,$2,$3,'chauffeur','card') returning id, ref", [ref("BKG"), trip.id, actor.userId]))!;
    const rides: { pickupLocal: string; pickup: unknown; dropoff: unknown; cost: number }[] = input.mode === "round_trip"
      ? [{ pickupLocal: input.pickupLocal, pickup: pick.json, dropoff: drop?.json ?? null, cost: Number(v.transfer_minor) }, { pickupLocal: input.returnLocal!, pickup: drop?.json ?? null, dropoff: pick.json, cost: Number(v.transfer_minor) }]
      : [{ pickupLocal: input.pickupLocal, pickup: pick.json, dropoff: drop?.json ?? null, cost: price.minor }];
    for (const r of rides)
      await q(`insert into chauffeur_rides (ref, trip_id, booking_id, mode, org_id, vehicle_class_id, pickup, dropoff, pickup_local, pickup_tz, hours, passengers, luggage, currency, supplier_cost_minor, traveler_price_minor, included_with_charter)
               values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,false)`,
        [ref("CHF"), trip.id, b.id, input.mode, v.org_id, v.id, JSON.stringify(r.pickup), r.dropoff ? JSON.stringify(r.dropoff) : null, r.pickupLocal, tz, price.hours, input.passengers, input.luggage, v.currency, r.cost, r.cost]);
    await q("insert into booking_contracts (booking_id, org_id, role, leg_seqs, currency, amount_minor, traveler_price_minor, cost_bearer) values ($1,$2,'chauffeur','[]',$3,$4,$4,'traveler')",
      [b.id, v.org_id, v.currency, rides.reduce((a, r) => a + r.cost, 0)]);
    await audit(actor, "chauffeur.booked", "booking", b.id, { mode: input.mode, vehicle: v.name });
    return { tripRef: trip.ref, bookingRef: b.ref };
  });
}

/** The partner confirms the exact pickup point (terminal door, FBO lobby, address detail). */
export async function confirmPickup(actor: Actor, rideRef: string, exactPickup: string) {
  const r = await one<{ id: string; org_id: string; pickup: Record<string, unknown> }>("select id, org_id, pickup from chauffeur_rides where ref = $1", [rideRef]);
  if (!r) throw notFound("Ride");
  requireOrgAccess(actor, r.org_id, ["dispatcher"]);
  if (exactPickup.trim().length < 5) throw invalid("Describe the exact pickup point");
  await q("update chauffeur_rides set pickup = $2 where id = $1", [r.id, JSON.stringify({ ...r.pickup, exactPickup: exactPickup.trim().slice(0, 300), pickupStatus: "confirmed" })]);
  await audit(actor, "ride.pickup_confirmed", "chauffeur_ride", r.id, {});
}

// ------------------------------------------------------------- empty legs
export async function searchEmptyLegs(input: { fromCode?: string; toCode?: string; dateFrom?: string; dateTo?: string; seats?: number }, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  return q<{ ref: string; org_name: string; model: string; category: string; from_code: string; from_city: string; to_code: string; to_city: string; window_start: string; window_end: string; seats: number; currency: string; price_minor: string; restrictions: string | null; expires_at: string; fictional: boolean }>(
    `select e.ref, coalesce(o.trade_name, o.legal_name) org_name, m.model, m.category, coalesce(fa.icao, fa.iata) from_code, fa.city from_city, coalesce(ta.icao, ta.iata) to_code, ta.city to_city,
            e.window_start, e.window_end, e.seats, e.currency, e.price_minor, e.restrictions, e.expires_at, e.fictional
       from empty_legs e join organizations o on o.id = e.org_id join aircraft_models m on m.id = e.aircraft_model_id
       join mkt_airports fa on fa.id = e.from_airport_id join mkt_airports ta on ta.id = e.to_airport_id
      where e.status = 'available' and e.expires_at > $1 and e.window_end >= $2::date and o.approved_for_rfq
        and ($3::text is null or upper($3) in (fa.icao, fa.iata) or lower(fa.city) = lower($3))
        and ($4::text is null or upper($4) in (ta.icao, ta.iata) or lower(ta.city) = lower($4))
        and ($5::date is null or e.window_end >= $5::date) and ($6::date is null or e.window_start <= $6::date)
        and e.seats >= $7
      order by e.window_start, e.price_minor`,
    [now.toISOString(), today, input.fromCode || null, input.toCode || null, input.dateFrom || null, input.dateTo || null, input.seats ?? 1]);
}

export async function requestEmptyLeg(actor: Actor, emptyLegRef: string, passengers: number, now = new Date()) {
  await requireBookable(actor.userId, "empty_leg", now);
  const e = await one<{ id: string; org_id: string; seats: number; expires_at: string; window_end: string; status: string }>("select * from empty_legs where ref = $1", [emptyLegRef]);
  if (!e) throw notFound("Empty leg");
  if (e.status !== "available" || new Date(e.expires_at) <= now || String(e.window_end).slice(0, 10) < now.toISOString().slice(0, 10)) throw new MktError("expired", "This empty leg has expired and cannot be booked");
  if (passengers < 1 || passengers > e.seats) throw invalid(`This aircraft takes up to ${e.seats} passengers`);
  const r = (await one<{ id: string; ref: string; status: string }>("insert into empty_leg_requests (ref, empty_leg_id, user_id, passengers) values ($1,$2,$3,$4) returning id, ref, status", [ref("ELR"), e.id, actor.userId, passengers]))!;
  await notifyOrg(e.org_id, "new_rfq", `Empty leg request ${emptyLegRef}`, `A traveler asked for ${passengers} seats. Confirm or decline.`, emptyLegRef);
  await audit(actor, "empty_leg.requested", "empty_leg_request", r.id, { passengers });
  return { ...r, note: "Requested. Not confirmed until the operator confirms." };
}

export async function answerEmptyLegRequest(actor: Actor, requestRef: string, answer: "operator_confirmed" | "declined", now = new Date()) {
  const r = await one<{ id: string; org_id: string; status: string; expires_at: string }>("select r.id, e.org_id, r.status, e.expires_at from empty_leg_requests r join empty_legs e on e.id = r.empty_leg_id where r.ref = $1", [requestRef]);
  if (!r) throw notFound("Request");
  requireOrgAccess(actor, r.org_id, ["dispatcher", "agent"]);
  if (r.status !== "requested") throw conflict(`This request is ${r.status}`);
  if (answer === "operator_confirmed" && new Date(r.expires_at) <= now) {
    await q("update empty_leg_requests set status = 'expired' where id = $1", [r.id]);
    throw new MktError("expired", "The listing expired before confirmation");
  }
  await q("update empty_leg_requests set status = $2 where id = $1", [r.id, answer]);
  await audit(actor, `empty_leg.${answer}`, "empty_leg_request", r.id, {});
}

export async function myEmptyLegRequests(actor: Actor) {
  return q<{ ref: string; leg_ref: string; passengers: number; status: string; created_at: string }>(
    "select r.ref, e.ref leg_ref, r.passengers, r.status, r.created_at from empty_leg_requests r join empty_legs e on e.id = r.empty_leg_id where r.user_id = $1 or $2 order by r.created_at desc", [actor.userId, isStaff(actor)]);
}
