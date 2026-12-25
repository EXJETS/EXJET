import type { Aircraft } from "./data";
import { findAirport } from "./airports";
import { distanceNm } from "./pricing";
import { fleetTypeFor, floatingFleetFor } from "../config/floating-fleets";

/** Registration to show. Sample aircraft get a masked, made up mark so no real tail is implied. */
export function tailLabel(a: Pick<Aircraft, "tail" | "sample" | "slug">): string {
  if (a.tail && !a.sample) return a.tail;
  let h = 0;
  for (const c of a.slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const L = "ABCDEFGHJKLMNPRSTUVWXYZ";
  return `N•••${L[h % L.length]}${L[(h >>> 5) % L.length]}`;
}

export type Proximity = "floating" | "at" | "nearby" | "near" | "far" | "unknown";

/** One card: a single tail, or every tail of one type an operator keeps at one airport (or flies as a floating fleet). */
export type TailOption = {
  a: Aircraft; nm: number | null; proximity: Proximity; fleetType?: boolean; fleetLabel?: string;
  count: number; years: [number, number] | null; seats: [number, number] | null; seatsToConfirm: boolean;
  calendarHours: number | null; synced: boolean;
};

/** Within this distance an aircraft counts as based at the departure airport itself. */
export const AT_NM = 2;
/** Nearby airports: a short positioning flight or a drive. */
export const NEARBY_NM = 60;

const fleetOf = (a: Aircraft) => floatingFleetFor(a.fleet_rule) ?? floatingFleetFor(a.operator_name);

/** Groups aircraft into cards and ranks them by distance from their base to the departure airport. */
export function byDeparture(list: Aircraft[], departure: string | undefined, opts: { recommend?: boolean } = {}): TailOption[] {
  const dep = findAirport(departure);
  // Floating fleets show at every departure airport, one card per operator and
  // aircraft type, limited to the types EXJET listed for that operator.
  // Variants grouped with a slash in the config share one card. Based fleets
  // get one card per operator, type and airport, so an operator with thirteen
  // of one type at one airport shows one card that says 13 tails.
  const groups = new Map<string, { label?: string; floating: boolean; members: Aircraft[] }>();
  for (const a of list) {
    const fleet = fleetOf(a);
    const floating = !!fleet || !!a.floating_fleet;
    let label: string | undefined;
    if (floating) {
      const l = fleet ? fleetTypeFor(fleet, [a.type, `${a.manufacturer} ${a.type}`]) : a.type;
      if (!l) continue;
      label = l;
    }
    const who = (fleet?.name ?? a.operator_name ?? a.id).toLowerCase();
    const key = floating ? `f|${who}|${label!.toLowerCase()}` : a.operator_name ? `b|${who}|${a.type.toLowerCase()}|${a.base_icao ?? ""}` : `t|${a.id}`;
    const g = groups.get(key) ?? { label, floating, members: [] };
    g.members.push(a);
    groups.set(key, g);
  }
  return [...groups.values()]
    .map(({ label, floating, members }) => {
      const lead = [...members].sort((x, y) => (y.year ?? 0) - (x.year ?? 0))[0];
      const yrs = members.map((m) => m.year).filter((y): y is number => y != null);
      const known = members.filter((m) => m.seats_confirmed !== false).map((m) => m.seats);
      const cal = members.map((m) => m.calendar_age_hours).filter((h): h is number => h != null);
      const base = {
        a: lead, count: members.length,
        years: yrs.length ? [Math.min(...yrs), Math.max(...yrs)] as [number, number] : null,
        seats: known.length ? [Math.min(...known), Math.max(...known)] as [number, number] : null,
        seatsToConfirm: known.length === 0,
        calendarHours: cal.length ? Math.min(...cal) : null,
        synced: members.some((m) => m.calendar_synced),
      };
      if (floating) return { ...base, nm: null, proximity: "floating" as Proximity, fleetType: true, fleetLabel: label };
      const ap = findAirport(lead.base_icao);
      const nm = dep && ap ? Math.round(distanceNm(dep, ap)) : null;
      const proximity: Proximity = nm == null ? "unknown" : nm <= AT_NM ? "at" : nm <= NEARBY_NM ? "nearby" : nm <= 300 ? "near" : "far";
      return { ...base, nm, proximity, fleetType: members.length > 1 };
    })
    .sort((x, y) => rank(x) - rank(y) || (opts.recommend ? recommend(x) - recommend(y) : 0));
}

const ORDER: Record<Proximity, number> = { at: 0, nearby: 1, floating: 2, near: 3, far: 4, unknown: 5 };
function rank(o: TailOption) { return ORDER[o.proximity] * 1e6 + (o.nm ?? 0); }

// Recommended order within one airport: a calendar updated in the last day
// first, then any shared calendar, then the listed safety audit, then the
// newest aircraft. Lower is better.
function recommend(o: TailOption) {
  const cal = o.calendarHours != null && o.calendarHours < 24 ? 0 : o.calendarHours != null || o.synced ? 1 : 2;
  const audit = o.a.safety_audit === "Wingman" ? 0 : o.a.safety_audit ? 1 : 2;
  const year = o.years ? o.years[1] : o.a.year ?? 1950;
  return cal * 1e4 + audit * 1e3 + (2100 - year);
}

/** "2006 to 2008", or one year. */
export function span(r: [number, number] | null, unit = "") {
  if (!r) return null;
  return r[0] === r[1] ? `${r[0]}${unit}` : `${r[0]} to ${r[1]}${unit}`;
}
