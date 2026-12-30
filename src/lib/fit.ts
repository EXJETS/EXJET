// Which jet classes fit a trip: seats for every traveler, hold space for every
// bag, and range to fly the longest leg nonstop. The best fit is the smallest
// class that does all three, so the client never pays for a bigger jet than
// the trip needs. Search shows the best fit and the next two classes up.
import { CLASS_SPECS, distanceNm } from "./pricing";
import { findAirport } from "./airports";
import type { CategorySlug } from "./catalog";
import { AIRLINER_CLASSES, CARGO_CLASSES } from "./services";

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

// Group charter: seats for every traveler, about two checked pieces a seat,
// and range for the longest leg. 16 or fewer travelers fit a private jet.
export const GROUP_MAX = 450;
export type GroupFit = { classes: string[]; best: string | null; longest: number | null; fuelStop: boolean; tooBig: boolean; jet: boolean };
export function fitGroup(pax: number, bags: number, legs: { from: string; to: string }[]): GroupFit {
  const longest = longestLegNm(legs);
  const party = AIRLINER_CLASSES.filter((c) => (c.seats ?? 0) >= pax && (c.seats ?? 0) * 2 >= bags);
  const nonstop = party.filter((c) => longest == null || longest * ROUTE <= c.rangeNm);
  const fuelStop = party.length > 0 && nonstop.length === 0;
  const classes = (fuelStop ? party.slice(-1) : nonstop).map((c) => c.slug);
  return { classes, best: classes[0] ?? null, longest, fuelStop, tooBig: pax > GROUP_MAX || party.length === 0, jet: pax <= 16 };
}

// Cargo charter: payload, volume, the largest piece through the door, and
// range. Outsize freighters are offered only when a wide body can't take it.
export type Shipment = { weightLb: number; pieces: number; l: number; w: number; h: number; volumeCuft: number; dg: boolean };
export type CargoFit = { classes: string[]; best: string | null; longest: number | null; fuelStop: boolean; tooBig: boolean; volumeCuft: number };
export function shipmentVolume(s: Shipment): number {
  if (s.volumeCuft > 0) return s.volumeCuft;
  return s.l && s.w && s.h ? Math.ceil((s.l * s.w * s.h * Math.max(1, s.pieces)) / 1728) : 0;
}
export function fitCargo(s: Shipment, legs: { from: string; to: string }[]): CargoFit {
  const longest = longestLegNm(legs);
  const vol = shipmentVolume(s);
  const dims = [s.l, s.w, s.h].sort((a, b) => b - a);
  const fitsPiece = (p: { l: number; w: number; h: number }) => { const d = [p.l, p.w, p.h].sort((a, b) => b - a); return dims.every((x, i) => !x || x <= d[i]) && (!s.h || s.h <= p.h); };
  let load = CARGO_CLASSES.filter((c) => (c.payloadLb ?? 0) >= s.weightLb && (c.volumeCuft ?? 0) >= vol && (!c.piece || fitsPiece(c.piece)));
  if (load.some((c) => c.slug !== "outsize")) load = load.filter((c) => c.slug !== "outsize");
  const nonstop = load.filter((c) => longest == null || longest * ROUTE <= c.rangeNm);
  const fuelStop = load.length > 0 && nonstop.length === 0;
  const classes = (fuelStop ? load.slice(-1) : nonstop).map((c) => c.slug);
  return { classes, best: classes[0] ?? null, longest, fuelStop, tooBig: load.length === 0, volumeCuft: vol };
}
