// Traveler charter requests (RFQs) and their dispatch to approved suppliers.
// A request is never a reservation: it moves through submitted, waiting for
// quotes and offers received, and nothing here books or holds an aircraft.
import { z } from "zod";
import { q, one, tx } from "../db";
import { type Actor, MktError, audit, forbidden, invalid, isStaff, notFound, ref, requireOrgAccess, zonedToUtc } from "./core";
import { airportById } from "./airports";

export const legInput = z.object({
  fromAirportId: z.string().uuid(),
  toAirportId: z.string().uuid(),
  departLocal: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Use a local date and time"),
  passengers: z.coerce.number().int().min(1).max(400),
  luggage: z.object({ checked: z.coerce.number().int().min(0).max(200).default(0), carryOn: z.coerce.number().int().min(0).max(200).default(0), oversize: z.string().max(200).optional() }).default({ checked: 0, carryOn: 0 }),
  chauffeurPickup: z.boolean().default(false),
  chauffeurDropoff: z.boolean().default(false),
});
export const requestInput = z.object({
  tripType: z.enum(["one_way", "round_trip", "multi_leg"]),
  legs: z.array(legInput).min(1).max(8),
  categoryPref: z.string().max(40).optional(),
  notes: z.string().max(2000).optional(),
});
export type RequestInput = z.infer<typeof requestInput>;

type Verifiable = { email_verified_at: string | null; phone_verified_at: string | null };

export async function createCharterRequest(actor: Actor, raw: unknown, opts: { now?: Date } = {}) {
  const input = requestInput.parse(raw);
  if (actor.role !== "client" && !isStaff(actor)) throw forbidden("Only traveler accounts can request a charter");
  const u = await one<Verifiable>("select email_verified_at, phone_verified_at from users where id = $1", [actor.userId]);
  if (!u?.email_verified_at || !u?.phone_verified_at) throw new MktError("unverified", "Confirm your email and phone before sending a request");
  if (input.tripType === "one_way" && input.legs.length !== 1) throw invalid("A one way trip has one leg");
  if (input.tripType === "round_trip" && input.legs.length !== 2) throw invalid("A round trip has two legs");
  if (input.tripType === "multi_leg" && input.legs.length < 2) throw invalid("A multi-leg trip has at least two legs");

  const now = opts.now ?? new Date();
  const legs: Array<(typeof input.legs)[number] & { seq: number; tz: string; utc: Date }> = [];
  let prevUtc = 0;
  for (const [i, l] of input.legs.entries()) {
    if (l.fromAirportId === l.toAirportId) throw invalid(`Leg ${i + 1} starts and ends at the same airport`);
    const from = await airportById(l.fromAirportId);
    const to = await airportById(l.toAirportId);
    if (!from || !to) throw invalid(`Leg ${i + 1} has an unknown airport`);
    const utc = zonedToUtc(l.departLocal, from.tz);
    if (utc.getTime() < now.getTime() + 2 * 3600_000) throw invalid(`Leg ${i + 1} departs too soon. Choose a time at least 2 hours from now`);
    if (utc.getTime() < prevUtc) throw invalid(`Leg ${i + 1} departs before the previous leg`);
    prevUtc = utc.getTime();
    legs.push({ ...l, seq: i + 1, tz: from.tz, utc });
  }

  return tx(async () => {
    const trip = (await one<{ id: string; ref: string }>(
      "insert into mkt_trips (ref, user_id, kind, trip_type, notes) values ($1,$2,'charter',$3,$4) returning id, ref",
      [ref("TRP"), actor.userId, input.tripType, input.notes ?? null],
    ))!;
    for (const l of legs) {
      await q(
        `insert into mkt_legs (trip_id, seq, from_airport_id, to_airport_id, depart_local, depart_tz, depart_utc, passengers, luggage, chauffeur_pickup, chauffeur_dropoff)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [trip.id, l.seq, l.fromAirportId, l.toAirportId, l.departLocal, l.tz, l.utc.toISOString(), l.passengers, JSON.stringify(l.luggage), l.chauffeurPickup, l.chauffeurDropoff],
      );
    }
    const req = (await one<{ id: string; ref: string }>(
      "insert into mkt_requests (ref, trip_id, status, category_pref, sla_due_at) values ($1,$2,'submitted',$3, now() + interval '4 hours') returning id, ref",
      [ref("RFQ"), trip.id, input.categoryPref ?? null],
    ))!;
    await audit(actor, "request.submitted", "mkt_request", req.id, { trip: trip.ref, legs: legs.length });
    // Nothing goes to operators yet. EXJET suggests a shortlist; operations
    // review it before any individual RFQ is sent. No mass blast.
    const { suggestShortlist } = await import("./rfq");
    const shortlist = await suggestShortlist(null, req.id);
    return { tripRef: trip.ref, requestRef: req.ref, requestId: req.id, shortlisted: shortlist.length };
  });
}

// Only verified operators with a verified certificate, and verified brokers,
// that EXJET approved for RFQs receive requests. Charter authority is never
// inferred from a registration or fleet list.
export async function eligibleSupplierIds() {
  const rows = await q<{ id: string }>(
    `select o.id from organizations o
      where o.approved_for_rfq and o.status = 'verified'
        and ((o.kind = 'operator' and exists (select 1 from operator_certificates c where c.org_id = o.id and c.verification_status = 'verified'))
          or o.kind = 'broker')`,
  );
  return rows.map((r) => r.id);
}

// ------------------------------------------------------------------ reads
export type LegView = {
  seq: number; from: { id: string; code: string; name: string; city: string; tz: string }; to: { id: string; code: string; name: string; city: string; tz: string };
  departLocal: string; departTz: string; departUtc: string; passengers: number; luggage: { checked: number; carryOn: number; oversize?: string };
  chauffeurPickup: boolean; chauffeurDropoff: boolean;
};

export async function legsForTrip(tripId: string): Promise<LegView[]> {
  const rows = await q<Record<string, unknown>>(
    `select l.*, fa.icao f_icao, fa.iata f_iata, fa.name f_name, fa.city f_city, fa.tz f_tz, ta.icao t_icao, ta.iata t_iata, ta.name t_name, ta.city t_city, ta.tz t_tz
       from mkt_legs l join mkt_airports fa on fa.id = l.from_airport_id join mkt_airports ta on ta.id = l.to_airport_id
      where l.trip_id = $1 order by l.seq`,
    [tripId],
  );
  return rows.map((r) => ({
    seq: Number(r.seq),
    from: { id: String(r.from_airport_id), code: String(r.f_icao ?? r.f_iata), name: String(r.f_name), city: String(r.f_city), tz: String(r.f_tz) },
    to: { id: String(r.to_airport_id), code: String(r.t_icao ?? r.t_iata), name: String(r.t_name), city: String(r.t_city), tz: String(r.t_tz) },
    departLocal: String(r.depart_local), departTz: String(r.depart_tz), departUtc: new Date(String(r.depart_utc)).toISOString(),
    passengers: Number(r.passengers), luggage: r.luggage as LegView["luggage"],
    chauffeurPickup: !!r.chauffeur_pickup, chauffeurDropoff: !!r.chauffeur_dropoff,
  }));
}

type TripRow = { id: string; ref: string; user_id: string; kind: string; trip_type: string | null; notes: string | null; created_at: string };

// A traveler can read only their own trips. Staff can read all trips.
export async function tripForActor(actor: Actor, tripRef: string) {
  const trip = await one<TripRow>("select * from mkt_trips where ref = $1", [tripRef]);
  if (!trip) throw notFound("Trip");
  if (trip.user_id !== actor.userId && !isStaff(actor)) throw notFound("Trip"); // do not reveal existence
  const request = await one<{ id: string; ref: string; status: string; submitted_at: string; first_offer_at: string | null }>(
    "select id, ref, status, submitted_at, first_offer_at from mkt_requests where trip_id = $1", [trip.id]);
  return { trip, request, legs: await legsForTrip(trip.id) };
}

export async function myTrips(actor: Actor) {
  return q<{ ref: string; kind: string; trip_type: string | null; created_at: string; request_status: string | null; booking_ref: string | null; booking_status: string | null; payment_status: string | null; route: string | null; first_depart: string | null; last_depart: string | null; cities: string[] | null; passengers: number | null; category_pref: string | null; ride_count: number; first_ride: string | null }>(
    `select t.ref, t.kind, t.trip_type, t.created_at, r.status request_status, b.ref booking_ref, b.booking_status, b.payment_status,
            (select string_agg(coalesce(fa.icao, fa.iata) || ' to ' || coalesce(ta.icao, ta.iata), ', ' order by l.seq) from mkt_legs l join mkt_airports fa on fa.id = l.from_airport_id join mkt_airports ta on ta.id = l.to_airport_id where l.trip_id = t.id) route,
            (select min(l.depart_local) from mkt_legs l where l.trip_id = t.id) first_depart,
            (select max(l.depart_local) from mkt_legs l where l.trip_id = t.id) last_depart,
            (select jsonb_agg(x.c order by x.o) from (select fa.city c, l.seq * 2 o from mkt_legs l join mkt_airports fa on fa.id = l.from_airport_id where l.trip_id = t.id
               union all select ta.city, l.seq * 2 + 1 from mkt_legs l join mkt_airports ta on ta.id = l.to_airport_id where l.trip_id = t.id) x) cities,
            (select max(l.passengers) from mkt_legs l where l.trip_id = t.id) passengers,
            r.category_pref,
            (select count(*)::int from chauffeur_rides g where g.trip_id = t.id) ride_count,
            (select vc.name || '|' || g.pickup_local || '|' || coalesce(g.pickup->>'airport', '') from chauffeur_rides g join vehicle_classes vc on vc.id = g.vehicle_class_id where g.trip_id = t.id order by g.pickup_local limit 1) first_ride
       from mkt_trips t left join mkt_requests r on r.trip_id = t.id
       left join lateral (select * from bookings b where b.trip_id = t.id and b.booking_status <> 'cancelled' order by b.created_at desc limit 1) b on true
      where t.user_id = $1 order by t.created_at desc`,
    [actor.userId],
  );
}

// Requests visible to a supplier: only those dispatched to one of its orgs.
// Traveler identity is not shared at quoting stage.
export async function supplierRequests(actor: Actor, orgId: string) {
  requireOrgAccess(actor, orgId);
  const rows = await q<{ request_id: string; ref: string; status: string; dispatch_status: string; trip_id: string; trip_type: string | null; category_pref: string | null; sent_at: string; notes: string | null }>(
    `select r.id request_id, r.ref, r.status, d.status dispatch_status, t.id trip_id, t.trip_type, r.category_pref, d.sent_at, t.notes
       from request_dispatches d join mkt_requests r on r.id = d.request_id join mkt_trips t on t.id = r.trip_id
      where d.org_id = $1 order by d.sent_at desc`,
    [orgId],
  );
  const out = [];
  for (const r of rows) out.push({ ...r, legs: await legsForTrip(r.trip_id) });
  return out;
}

export async function supplierRequest(actor: Actor, orgId: string, requestRef: string) {
  requireOrgAccess(actor, orgId);
  const r = await one<{ id: string; ref: string; status: string; trip_id: string; trip_type: string | null; category_pref: string | null; notes: string | null }>(
    `select r.id, r.ref, r.status, r.trip_id, t.trip_type, r.category_pref, t.notes from mkt_requests r join mkt_trips t on t.id = r.trip_id
      where r.ref = $1 and exists (select 1 from request_dispatches d where d.request_id = r.id and d.org_id = $2)`,
    [requestRef, orgId],
  );
  if (!r) throw notFound("Request");
  await q("update request_dispatches set status = 'viewed' where request_id = $1 and org_id = $2 and status = 'sent'", [r.id, orgId]);
  return { ...r, legs: await legsForTrip(r.trip_id) };
}

export { airportById };
