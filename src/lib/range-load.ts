import { rangeTypes, type RangeType } from "@/content/range-data";
import { aircraftTypes } from "@/content/aircraft-types";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";

// Range map load model (Dec 22 2026). The ring follows the load the client enters,
// but only inside what is published: below the published load the ring stays at the
// published range; between published payload range points it follows a straight line
// between them; past the last published point it is drawn dashed as an upper bound.
// Nothing is extrapolated. Operators confirm final range and fuel stops.

/** Planning weights. 200 lb per passenger is the basis makers and BCA use, carry on included. */
export const LOAD_LB = { pax: 200, "Carry on": 0, Checked: 40, "Ski gear": 30, "Golf bags": 40 } as const;
export const LOAD_BAGS = ["Carry on", "Checked", "Ski gear", "Golf bags"] as const;
export type LoadBag = (typeof LOAD_BAGS)[number];
export type Load = { pax: number; bags: Partial<Record<LoadBag, number>> };

export function loadLb(l: Load): number {
  return l.pax * LOAD_LB.pax + LOAD_BAGS.reduce((s, k) => s + (l.bags[k] ?? 0) * LOAD_LB[k], 0);
}

export type RangeStatus =
  | { kind: "seats"; max: number }
  | { kind: "payload"; max: number }
  | { kind: "published"; nm: number }
  | { kind: "traded"; nm: number }
  | { kind: "upper"; nm: number };

export function rangeFor(t: RangeType, l: Load): RangeStatus {
  const w = loadLb(l);
  if (t.maxPax && l.pax > t.maxPax) return { kind: "seats", max: t.maxPax };
  if (t.maxPayloadLb && w > t.maxPayloadLb) return { kind: "payload", max: t.maxPayloadLb };
  const p = t.points;
  if (w <= p[0][0]) return { kind: "published", nm: p[0][1] };
  for (let i = 1; i < p.length; i++) {
    if (w <= p[i][0]) {
      const [a, ra] = p[i - 1], [b, rb] = p[i];
      const nm = Math.round(ra + ((w - a) / (b - a)) * (rb - ra));
      return nm === p[0][1] ? { kind: "published", nm } : { kind: "traded", nm };
    }
  }
  return { kind: "upper", nm: p[p.length - 1][1] };
}

export function hasRing(s: RangeStatus): s is Extract<RangeStatus, { nm: number }> {
  return s.kind === "published" || s.kind === "traded" || s.kind === "upper";
}

const catOf = new Map(aircraftTypes.map((a) => [a.slug, a.category]));
export function categoryOf(t: RangeType): CategorySlug {
  return catOf.get(t.page) ?? "heavy";
}

/** Range types grouped by charter class, in class order, each group by range. */
export function rangeGroups(ids?: string[]) {
  const pool = ids ? rangeTypes.filter((t) => ids.includes(t.id)) : rangeTypes;
  return CATEGORIES.map((c) => ({
    cat: c,
    types: pool.filter((t) => categoryOf(t) === c.slug).sort((a, b) => a.rangeNm - b.rangeNm),
  })).filter((g) => g.types.length);
}

/** Range types shown on an aircraft guide page. */
export const rangeForPage = (slug: string) => rangeTypes.filter((t) => t.page === slug);
export const rangeForCategory = (cat: CategorySlug) => rangeTypes.filter((t) => categoryOf(t) === cat);
export { rangeTypes };
