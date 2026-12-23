// Estimates shown during booking, before operators quote. RETAIL_RATES are
// public on demand starting rates per hour, before 7.5% FET, from a published
// retail source (low end of each class, reviewed Nov 2026, FET removed and
// rounded to $100). They already cover repositioning, so nothing is added for it.
// A class with a null rate shows "Quote on request". Change the numbers here;
// every page reads them from this file. Estimates never replace an operator's quote.
import type { CategorySlug } from "./catalog";
import { findAirport } from "./airports";
import type { Leg } from "./format";

export const RETAIL_RATES: Record<CategorySlug, number | null> = {
  light: 7100,
  midsize: 7700,
  "super-midsize": 9000,
  heavy: 11500,
  "ultra-long-range": 17400,
  vip: null,
};

export type ClassSpec = {
  slug: CategorySlug;
  maxSeats: number;
  bags: number;
  rangeNm: number;
  cruiseKts: number;
  ratePerHour: number | null;
  photo: string | null;
};

export const CLASS_SPECS: Record<CategorySlug, ClassSpec> = {
  light: { slug: "light", maxSeats: 7, bags: 6, rangeNm: 1900, cruiseKts: 420, ratePerHour: RETAIL_RATES["light"], photo: null },
  midsize: { slug: "midsize", maxSeats: 9, bags: 8, rangeNm: 2500, cruiseKts: 440, ratePerHour: RETAIL_RATES["midsize"], photo: "/images/cessna-citation-xls-mountains.webp" },
  "super-midsize": { slug: "super-midsize", maxSeats: 10, bags: 10, rangeNm: 3200, cruiseKts: 465, ratePerHour: RETAIL_RATES["super-midsize"], photo: "/images/bombardier-challenger-3500-water.webp" },
  heavy: { slug: "heavy", maxSeats: 14, bags: 14, rangeNm: 4000, cruiseKts: 470, ratePerHour: RETAIL_RATES["heavy"], photo: "/images/gulfstream-g450-coast.webp" },
  "ultra-long-range": { slug: "ultra-long-range", maxSeats: 16, bags: 18, rangeNm: 6500, cruiseKts: 488, ratePerHour: RETAIL_RATES["ultra-long-range"], photo: "/images/gulfstream-g550-hills.webp" },
  vip: { slug: "vip", maxSeats: 50, bags: 30, rangeNm: 5500, cruiseKts: 460, ratePerHour: RETAIL_RATES["vip"], photo: null },
};

export const FET_RATE = 0.075;
const MIN_HOURS_PER_LEG = 1;

export function distanceNm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 3440.065 * 2 * Math.asin(Math.sqrt(h));
}

export type LegEstimate = { from: string; to: string; nm: number | null; hours: number | null; fuelStop: boolean };

export function legEstimates(legs: Pick<Leg, "from" | "to">[], cls: CategorySlug | "" = "super-midsize"): LegEstimate[] {
  const spec = CLASS_SPECS[(cls || "super-midsize") as CategorySlug] ?? CLASS_SPECS["super-midsize"];
  return legs.map((l) => {
    const a = findAirport(l.from), b = findAirport(l.to);
    if (!a || !b) return { from: l.from, to: l.to, nm: null, hours: null, fuelStop: false };
    const nm = distanceNm(a, b);
    // Routing and winds add roughly 8 percent; taxi, climb and descent about 0.3 h.
    const hours = (nm * 1.08) / spec.cruiseKts + 0.3;
    return { from: l.from, to: l.to, nm, hours, fuelStop: nm * 1.08 > spec.rangeNm };
  });
}

export type TripEstimate = { hours: number | null; base: number | null; fet: number | null; total: number | null; complete: boolean };

export function tripEstimate(legs: Pick<Leg, "from" | "to">[], cls: CategorySlug | ""): TripEstimate {
  const spec = cls ? CLASS_SPECS[cls] : undefined;
  const est = legEstimates(legs, cls);
  const complete = est.length > 0 && est.every((e) => e.hours !== null);
  const hours = complete ? est.reduce((s, e) => s + Math.max(MIN_HOURS_PER_LEG, e.hours! + (e.fuelStop ? 0.75 : 0)), 0) : null;
  if (!spec?.ratePerHour || hours === null) return { hours, base: null, fet: null, total: null, complete };
  const base = Math.round((hours * spec.ratePerHour) / 100) * 100;
  const fet = Math.round(base * FET_RATE);
  return { hours, base, fet, total: base + fet, complete };
}

export function usd(n: number | null | undefined) {
  if (n === null || n === undefined) return "";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export function hoursLabel(h: number | null | undefined) {
  if (h === null || h === undefined) return "";
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
}

export function rateLabel(cls: CategorySlug) {
  const r = CLASS_SPECS[cls].ratePerHour;
  return r ? `From ${usd(r)}/hr` : "Quote on request";
}

export const ADDON_LABELS: Record<string, string> = {
  catering: "Catering",
  car_departure: "Car to the departure FBO",
  car_arrival: "Car from the arrival FBO",
  flight_attendant: "Flight attendant",
  wifi: "Wi-Fi required",
};

// Flight time for any aircraft at a given cruise speed, same rules as legEstimates.
export function flightHoursAt(legs: Pick<Leg, "from" | "to">[], cruiseKts: number) {
  let total = 0;
  for (const l of legs) {
    const a = findAirport(l.from), b = findAirport(l.to);
    if (!a || !b) return null;
    total += Math.max(1, (distanceNm(a, b) * 1.08) / cruiseKts + 0.3);
  }
  return total;
}
