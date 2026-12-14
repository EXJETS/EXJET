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

export type Proximity = "floating" | "at" | "near" | "far" | "unknown";
export type TailOption = { a: Aircraft; nm: number | null; proximity: Proximity; fleetType?: boolean; fleetLabel?: string };

/** Ranks aircraft by distance from their base to the departure airport. */
export function byDeparture(list: Aircraft[], departure: string | undefined): TailOption[] {
  const dep = findAirport(departure);
  // Floating fleets show at every departure airport, one card per operator and
  // aircraft type, limited to the types EXJET listed for that operator.
  // Variants grouped with a slash in the config share one card.
  const seen = new Set<string>();
  const labels = new Map<Aircraft, string>();
  const shown = list.filter((a) => {
    const fleet = floatingFleetFor(a.operator_name);
    if (!fleet && !a.floating_fleet) return true;
    const label = fleet ? fleetTypeFor(fleet, [a.type, `${a.manufacturer} ${a.type}`]) : a.type;
    if (!label) return false;
    const key = `${(fleet?.name ?? a.operator_name ?? "").toLowerCase()}|${label.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    labels.set(a, label);
    return true;
  });
  return shown
    .map((a) => {
      if (a.floating_fleet || floatingFleetFor(a.operator_name)) return { a, nm: null, proximity: "floating" as Proximity, fleetType: true, fleetLabel: labels.get(a) };
      const base = findAirport(a.base_icao);
      const nm = dep && base ? Math.round(distanceNm(dep, base)) : null;
      const proximity: Proximity = nm == null ? "unknown" : nm <= 40 ? "at" : nm <= 300 ? "near" : "far";
      return { a, nm, proximity };
    })
    .sort((x, y) => rank(x) - rank(y));
}

const ORDER: Record<Proximity, number> = { at: 0, floating: 1, near: 2, far: 3, unknown: 4 };
function rank(o: TailOption) { return ORDER[o.proximity] * 1e6 + (o.nm ?? 0); }
