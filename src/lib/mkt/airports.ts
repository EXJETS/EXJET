// Airport lookup for the marketplace: codes, names, cities and aliases
// ("Orange County" finds SNA; "San Jose" finds SJC in California and SJO in
// Costa Rica). Distances are straight-line (great circle) and labeled that way.
import { q, one } from "../db";

export type AirportRow = {
  id: string; icao: string | null; iata: string | null; local_code: string | null; name: string; city: string;
  region: string | null; country: string; aliases: string[]; lat: number; lon: number; tz: string;
  runways: { ident: string; length_ft: number | null; verified: boolean }[];
  restrictions: { kind: string; note: string; verified: boolean }[];
  verification_status: string;
};

export function norm(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}

export function scoreAirport(a: Pick<AirportRow, "icao" | "iata" | "local_code" | "name" | "city" | "aliases">, query: string) {
  const qn = norm(query);
  if (!qn) return 0;
  const up = query.trim().toUpperCase();
  if (a.icao && a.icao === up) return 100;
  if (a.iata && a.iata === up) return 98;
  if (a.local_code && a.local_code === up) return 96;
  const aliases = (a.aliases ?? []).map(norm);
  if (aliases.includes(qn)) return 92;
  const city = norm(a.city);
  const name = norm(a.name);
  if (city === qn) return 88;
  if (city.startsWith(qn) || aliases.some((x) => x.startsWith(qn))) return 75;
  if (name.startsWith(qn)) return 70;
  if (name.includes(qn) || city.includes(qn) || aliases.some((x) => x.includes(qn))) return 50;
  return 0;
}

export async function searchAirports(query: string, limit = 8) {
  const rows = await q<AirportRow>("select * from mkt_airports");
  return rows
    .map((a) => ({ a, s: scoreAirport(a, query) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || x.a.name.localeCompare(y.a.name))
    .slice(0, limit)
    .map((x) => publicAirport(x.a));
}

export function publicAirport(a: AirportRow) {
  return {
    id: a.id, icao: a.icao, iata: a.iata, name: a.name, city: a.city, region: a.region, country: a.country, tz: a.tz,
    lat: a.lat, lon: a.lon,
    label: `${a.iata ?? a.icao ?? a.local_code} · ${a.name}`,
    place: [a.city, a.region, a.country].filter(Boolean).join(", "),
  };
}

const R_KM = 6371.0088;
export function greatCircleKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.sqrt(h));
}
export const kmToNm = (km: number) => km / 1.852;

export async function nearbyAirports(airportId: string, radiusKm = 80, limit = 5) {
  const base = await one<AirportRow>("select * from mkt_airports where id = $1", [airportId]);
  if (!base) return [];
  const rows = await q<AirportRow>("select * from mkt_airports where id <> $1", [airportId]);
  return rows
    .map((a) => ({ ...publicAirport(a), straight_line_km: Math.round(greatCircleKm(base, a)) }))
    .filter((a) => a.straight_line_km <= radiusKm)
    .sort((x, y) => x.straight_line_km - y.straight_line_km)
    .slice(0, limit)
    .map((a) => ({ ...a, distance_label: `${a.straight_line_km} km straight line (driving distance not calculated)` }));
}

export async function airportById(id: string) {
  return one<AirportRow>("select * from mkt_airports where id = $1", [id]);
}

export async function airportByCode(code: string) {
  const c = code.trim().toUpperCase();
  return one<AirportRow>("select * from mkt_airports where icao = $1 or iata = $1 or local_code = $1 order by (icao = $1) desc limit 1", [c]);
}

// Restrictions, slots, permits and performance that are not verified always
// go to the operator or dispatch for review. Runway length alone never
// approves an aircraft.
export function accessReview(a: Pick<AirportRow, "restrictions" | "runways">) {
  const unverified = (a.restrictions ?? []).filter((r) => !r.verified);
  return {
    needsOperatorReview: true,
    reasons: [
      ...unverified.map((r) => `${r.kind}: ${r.note} (unverified)`),
      "Aircraft performance, slots and permits are confirmed by the operator or dispatch, not by runway length.",
    ],
  };
}
