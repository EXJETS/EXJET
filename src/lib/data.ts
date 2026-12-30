import { q, one } from "./db";

export type Aircraft = {
  id: string; slug: string; type: string; manufacturer: string; category: string; year: number | null; tail: string | null;
  seats: number; range_nm: number | null; cruise_kts: number | null; base_icao: string | null; base_city: string | null;
  amenities: string[]; photos: string[]; description: string | null; featured: boolean; sample: boolean; active: boolean;
  operator_name: string | null; safety_tier: string | null; floating_fleet: boolean | null;
  seats_confirmed?: boolean; calendar_synced?: boolean; calendar_age_hours?: number | null; calendar_label?: string | null;
  safety_audit?: string | null; fleet_rule?: string | null;
};

/** Sample (placeholder) rows never reach public pages unless EXJET_SAMPLE_TAILS=on. */
export const showSamples = () => process.env.EXJET_SAMPLE_TAILS === "on";
const REAL = () => (showSamples() ? "true" : "not a.sample");

const AIRCRAFT_SELECT = `select a.*, o.name as operator_name, o.safety_tier, o.floating_fleet,
    to_jsonb(o)->>'safety_audit' as safety_audit, to_jsonb(o)->>'fleet_rule' as fleet_rule
  from aircraft a left join operators o on o.id = a.operator_id`;

export async function listAircraft(f: { category?: string; minSeats?: number; amenity?: string; base?: string; sort?: string; type?: string; audit?: string; minYear?: number; calendar?: string } = {}) {
  const where = ["a.active", REAL()];
  const params: unknown[] = [];
  if (f.category) { params.push(f.category); where.push(`a.category = $${params.length}`); }
  // Unknown seat counts stay in the results, marked "Seats to confirm" on the card.
  if (f.minSeats) { params.push(f.minSeats); where.push(`(a.seats >= $${params.length} or (to_jsonb(a)->>'seats_confirmed') = 'false')`); }
  if (f.audit === "wingman") where.push("to_jsonb(o)->>'safety_audit' = 'Wingman'");
  if (f.audit === "any") where.push("to_jsonb(o)->>'safety_audit' is not null");
  if (f.minYear) { params.push(f.minYear); where.push(`a.year >= $${params.length}`); }
  if (f.calendar === "synced") where.push("(to_jsonb(a)->>'calendar_synced') = 'true'");
  if (f.calendar === "24h") where.push("(to_jsonb(a)->>'calendar_age_hours')::int < 24");
  if (f.amenity) { params.push(JSON.stringify([f.amenity])); where.push(`a.amenities @> $${params.length}::jsonb`); }
  if (f.base) { params.push(f.base); where.push(`a.base_icao = $${params.length}`); }
  if (f.type) { params.push(f.type); where.push(`a.type = $${params.length}`); }
  const order =
    f.sort === "seats" ? "a.seats desc" : f.sort === "range" ? "a.range_nm desc nulls last" : f.sort === "newest" ? "a.year desc nulls last" : f.sort === "calendar" ? "(to_jsonb(a)->>'calendar_age_hours')::int asc nulls last, a.type" :
    `array_position(array['light','midsize','super-midsize','heavy','ultra-long-range','vip'], a.category), a.featured desc, a.type`;
  return q<Aircraft>(`${AIRCRAFT_SELECT} where ${where.join(" and ")} order by ${order}`, params);
}

export async function featuredAircraft() {
  return q<Aircraft>(`${AIRCRAFT_SELECT} where a.active and ${REAL()} and a.featured order by a.range_nm desc limit 8`);
}

export async function getAircraft(slug: string) {
  return one<Aircraft>(`${AIRCRAFT_SELECT} where a.slug = $1 and ${REAL()}`, [slug]);
}

export async function getAircraftById(id: string) {
  return one<Aircraft>(`${AIRCRAFT_SELECT} where a.id = $1`, [id]);
}

export async function categoryCounts() {
  const rows = await q<{ category: string; n: number }>(`select category, count(*)::int as n from aircraft a where active and ${REAL()} group by category`);
  return Object.fromEntries(rows.map((r) => [r.category, r.n])) as Record<string, number>;
}

export type SaleListing = {
  id: string; slug: string; type: string; category: string; year: number | null; serial: string | null;
  total_time_hours: number | null; landings: number | null; engine_program: string | null; location: string | null;
  price_cents: string | null; price_on_request: boolean; inspections: { name: string; status: string }[];
  photos: string[]; description: string | null; status: string; sample: boolean; seller_role: string | null; documents: { kind: string; file: string }[];
  created_at: string;
};

export async function listSales(status = "live") {
  return q<SaleListing>(`select * from sale_listings where status = $1${showSamples() ? "" : " and not sample"} order by created_at desc`, [status]);
}
export async function getSale(slug: string) {
  return one<SaleListing>(`select * from sale_listings where slug = $1${showSamples() ? "" : " and not sample"}`, [slug]);
}
