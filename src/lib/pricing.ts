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

// EXJET Dec 29 2026: "US departures are subject to Segment tax and 7.5% FET within 225Sm from the US border".
// 26 U.S.C. 4262: the 7.5% tax and the segment tax apply within the US and between the US and points in
// Canada or Mexico within 225 miles of the border. Other international trips pay a per passenger tax instead.
// Every non US airport in AIRPORTS today is outside that zone; add zone airports here if any are listed.
const US_PREFIXES = ["K", "PA", "PH", "PG", "TJ", "TI"];
const ZONE_225: string[] = [];
const taxable = (code: string) => { const c = code.toUpperCase(); return US_PREFIXES.some((p) => c.startsWith(p)) || ZONE_225.includes(c); };
const usAirport = (code: string) => US_PREFIXES.some((p) => code.toUpperCase().startsWith(p));
/** True when every leg is US domestic or between the US and the 225 mile zone. */
export function fetApplies(legs: Pick<Leg, "from" | "to">[]): boolean {
  return legs.length > 0 && legs.every((l) => taxable(l.from) && taxable(l.to) && (usAirport(l.from) || usAirport(l.to)));
}
export const TAX_SHORT = "7.5% FET and segment tax on US flights, including Canada and Mexico within 225 miles of the US border";
export const TAX_LINE = "The 7.5% federal excise tax (FET) and the per passenger segment tax apply to flights within the US and between the US and points in Canada or Mexico within 225 miles of the US border. Other international flights carry a per passenger international tax instead.";

// EXJET Dec 30 2026: "International trips are round trip unless using a foreign operator based there".
// An international one way is estimated as a round trip: the return leg is added to the billed hours.
export const INTL_ROUND_TRIP = "International trips are priced as round trips, because the jet flies home, unless a foreign operator with a jet based there can fly it.";
// EXJET Dec 30 2026: repositioning is charged at "25-75%" off, or at cost. Estimates take the smallest discount.
export const REPO_DISCOUNT_MIN = 0.25;
export const INTL_EST_NOTE = "This estimate bills the return leg at 25% off. EXJET charges repositioning at 25% to 75% off the occupied hourly rate, or at cost, so your quote can be lower.";
/** True for a one way (the trip ends away from where it starts) that leaves or enters the US. */
export function intlOneWay(legs: Pick<Leg, "from" | "to">[]): boolean {
  if (!legs.length || legs[legs.length - 1].to.toUpperCase() === legs[0].from.toUpperCase()) return false;
  return legs.some((l) => !usAirport(l.from) || !usAirport(l.to));
}

/** hours is flight time; billedHours adds the return leg when an international one way is priced as a round trip. */
export type TripEstimate = { hours: number | null; billedHours: number | null; returnHours: number; roundTrip: boolean; base: number | null; fet: number | null; total: number | null; complete: boolean; taxed: boolean };

export function tripEstimate(legs: Pick<Leg, "from" | "to">[], cls: CategorySlug | ""): TripEstimate {
  const spec = cls ? CLASS_SPECS[cls] : undefined;
  const est = legEstimates(legs, cls);
  const complete = est.length > 0 && est.every((e) => e.hours !== null);
  const hours = complete ? est.reduce((s, e) => s + Math.max(MIN_HOURS_PER_LEG, e.hours! + (e.fuelStop ? 0.75 : 0)), 0) : null;
  const taxed = fetApplies(legs);
  const roundTrip = complete && intlOneWay(legs);
  let returnHours = 0;
  if (roundTrip && hours !== null) {
    const back = legEstimates([{ from: legs[legs.length - 1].to, to: legs[0].from }], cls)[0];
    returnHours = back && back.hours !== null ? Math.max(MIN_HOURS_PER_LEG, back.hours + (back.fuelStop ? 0.75 : 0)) : 0;
  }
  const billedHours = hours === null ? null : hours + returnHours;
  if (!spec?.ratePerHour || hours === null || billedHours === null) return { hours, billedHours, returnHours, roundTrip, base: null, fet: null, total: null, complete, taxed };
  // The return leg is repositioning, billed at the smallest repositioning discount.
  const base = Math.round(((hours + returnHours * (1 - REPO_DISCOUNT_MIN)) * spec.ratePerHour) / 100) * 100;
  const fet = taxed ? Math.round(base * FET_RATE) : 0;
  return { hours, billedHours, returnHours, roundTrip, base, fet, total: base + fet, complete, taxed };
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
