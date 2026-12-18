// Which jet classes fit a trip: seats for every traveler, hold space for every
// bag, and range to fly the longest leg nonstop. The best fit is the smallest
// class that does all three, so the client never pays for a bigger jet than
// the trip needs. Search shows the best fit and the next two classes up.
import { CLASS_SPECS, distanceNm } from "./pricing";
import { findAirport } from "./airports";
import type { CategorySlug } from "./catalog";

export const JET_CLASSES: CategorySlug[] = ["light", "midsize", "super-midsize", "heavy", "ultra-long-range"];
export const SHOWN = 3;
// Routing and winds add about 8 percent to the great circle distance.
const ROUTE = 1.08;

export function longestLegNm(legs: { from: string; to: string }[]): number | null {
  let max: number | null = null;
  for (const l of legs) {
    const a = findAirport(l.from), b = findAirport(l.to);
    if (!a || !b) continue;
    const nm = Math.round(distanceNm(a, b));
    if (max == null || nm > max) max = nm;
  }
  return max;
}

export type Fit = { classes: CategorySlug[]; best: CategorySlug | null; longest: number | null; fuelStop: boolean; tooBig: boolean };

/** Classes that fit, smallest first. When no jet flies the longest leg nonstop, the
 *  classes that fit the party are kept and the trip is flagged for a fuel stop. */
export function fitClasses(pax: number, bags: number, legs: { from: string; to: string }[], limit = SHOWN): Fit {
  const longest = longestLegNm(legs);
  const party = JET_CLASSES.filter((c) => CLASS_SPECS[c].maxSeats >= pax && CLASS_SPECS[c].bags >= bags);
  const nonstop = party.filter((c) => longest == null || longest * ROUTE <= CLASS_SPECS[c].rangeNm);
  const fuelStop = party.length > 0 && nonstop.length === 0;
  const all = fuelStop ? party.slice(-1) : nonstop;
  const classes = all.slice(0, limit);
  return { classes, best: classes[0] ?? null, longest, fuelStop, tooBig: party.length === 0 };
}
