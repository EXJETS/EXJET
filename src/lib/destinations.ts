import { findAirport } from "./airports";
import { CLASS_SPECS, distanceNm, tripEstimate, legEstimates } from "./pricing";
import { CATEGORIES, type CategorySlug } from "./catalog";
import { cities, cityForAirport, type CityInfo } from "@/content/cities";
import { routes, typical, type RouteInfo } from "@/content/routes";

// Computed flight facts for the destination, route and aircraft pages. Same
// rules as the booking estimates (src/lib/pricing.ts): EXJET's published
// starting rates, 7.5% FET included on US and 225 mile zone legs (see fetApplies), operator quote final.

/** Destinations most asked about, in order. */
export const POPULAR: string[] = ["KTEB", "KVNY", "KASE", "KPBI", "KOPF", "KDAL", "KLAS", "MMSD", "KEGE", "KSDL", "KMDW", "MMUN", "KHOU", "KBNA", "KAPA", "EGGW", "KPDK", "KSNA"];

export type Flight = { to: string; toCity: string; nm: number; smHours: number; time: string; cls: CategorySlug | null; total: number | null; href: string };

const ORDER: CategorySlug[] = ["midsize", "super-midsize", "heavy", "ultra-long-range"];

/** Lowest published estimate for a nonstop leg, and the class it is for. */
export function fromPrice(from: string, to: string): { cls: CategorySlug | null; total: number | null } {
  for (const c of ORDER) {
    const leg = legEstimates([{ from, to }], c)[0];
    if (!leg || leg.nm === null || leg.fuelStop) continue;
    const e = tripEstimate([{ from, to }], c);
    if (e.total) return { cls: c, total: e.total };
  }
  return { cls: null, total: null };
}

export function routeHref(from: string, to: string): string | null {
  const r = routes.find((x) => (x.from.code === from && x.to.code === to));
  return r ? `/routes/${r.slug}` : null;
}

/** Route page between any airports of two cities, either direction. */
export function routeBetween(a: CityInfo, b: CityInfo): RouteInfo | undefined {
  const A = a.airports.map((x) => x.code), B = b.airports.map((x) => x.code);
  return routes.find((r) => (A.includes(r.from.code) && B.includes(r.to.code)) || (B.includes(r.from.code) && A.includes(r.to.code)));
}

export function popularFlights(fromCode: string, exclude: string[] = [], n = 8): Flight[] {
  const a = findAirport(fromCode);
  if (!a) return [];
  const out: Flight[] = [];
  for (const to of POPULAR) {
    if (exclude.includes(to) || to === fromCode) continue;
    const b = findAirport(to);
    if (!b) continue;
    const nm = distanceNm(a, b);
    if (nm < 150) continue;
    const city = cityForAirport(to);
    const sm = legEstimates([{ from: fromCode, to }], "super-midsize")[0];
    const p = fromPrice(fromCode, to);
    const rt = routes.find((x) => x.from.code === fromCode && x.to.code === to);
    out.push({ to, toCity: city?.name ?? b.city.split(",")[0], nm, smHours: sm.hours ?? 0, time: rt?.flightTime ?? typical(sm.hours ?? 0), cls: p.cls, total: p.total, href: routeHref(fromCode, to) ?? (city ? `/private-jet-charter/${city.slug}` : `/search`) });
    if (out.length >= n) break;
  }
  return out;
}

export function className(c: CategorySlug | null) {
  return c ? CATEGORIES.find((x) => x.slug === c)?.short ?? c : "Quote";
}

/** Cities a type reaches nonstop from Dallas Love Field, keeping a 15% margin. */
export function reachFrom(fromCode: string, rangeNm: number) {
  const a = findAirport(fromCode)!;
  return cities
    .map((c) => ({ c, nm: distanceNm(a, findAirport(c.airports[0].code)!) }))
    .filter((x) => x.nm > 150 && x.nm * 1.08 <= rangeNm * 0.85)
    .sort((x, y) => y.nm - x.nm);
}

export { CLASS_SPECS };
