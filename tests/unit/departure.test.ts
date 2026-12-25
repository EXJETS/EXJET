import { describe, expect, it } from "vitest";
import { DEPARTURE_OPERATORS, DEPARTURE_TAILS } from "../../src/content/departure-tails";
import { calendarHours, departureEligibility, typeInfo } from "../../src/lib/departure";
import { byDeparture } from "../../src/lib/tails";
import { findAirport } from "../../src/lib/airports";
import { distanceNm } from "../../src/lib/pricing";
import type { Aircraft } from "../../src/lib/data";

// Distances as the example list gave them, from KDAL.
const LISTED_NM: Record<string, number> = { KDAL: 0, KADS: 7, KRBD: 10, KAFW: 25, KFTW: 26, KFWS: 29, KGYI: 53, KGDJ: 55 };

const rows = DEPARTURE_TAILS.map(([op, raw, base, pax, year, audit, synced, cal], i): Aircraft => {
  const info = typeInfo(raw);
  const o = DEPARTURE_OPERATORS.find((x) => x.n === op)!;
  return {
    id: `d${i}`, slug: `d${i}`, type: info?.type ?? raw, manufacturer: info?.manufacturer ?? "", category: info?.category ?? "", year, tail: null,
    seats: pax ?? 0, seats_confirmed: pax != null, range_nm: null, cruise_kts: null, base_icao: base, base_city: null, amenities: [], photos: [],
    description: null, featured: false, sample: true, active: departureEligibility(info, year).eligible,
    operator_name: `Sample Operator ${op}`, safety_tier: null, floating_fleet: !!o.fleet, fleet_rule: o.fleet ?? null,
    safety_audit: audit === "W" ? "Wingman" : audit === "R" ? "Registered" : null, calendar_synced: !!synced, calendar_age_hours: calendarHours(cal),
  };
});

describe("KDAL sample departure data", () => {
  it("maps every listed type to a maker and category", () => {
    const missing = DEPARTURE_TAILS.filter((r) => !typeInfo(r[1])).map((r) => r[1]);
    expect(missing).toEqual([]);
  });
  it("keeps operator names masked", () => {
    expect(DEPARTURE_OPERATORS.every((o) => Number.isInteger(o.n))).toBe(true);
    expect(JSON.stringify(DEPARTURE_TAILS)).not.toMatch(/LLC|Inc|Aviation|Jet Charter|Management/);
  });
  it("places every home base within 3 nm of the listed distance", () => {
    const dal = findAirport("KDAL")!;
    for (const [code, nm] of Object.entries(LISTED_NM)) {
      const ap = findAirport(code);
      expect(ap, code).toBeTruthy();
      expect(Math.abs(Math.round(distanceNm(dal, ap!)) - nm), code).toBeLessThanOrEqual(3);
    }
  });
  it("applies the age rule with its exception families", () => {
    const ok = (raw: string, y: number | null) => departureEligibility(typeInfo(raw), y).eligible;
    expect(ok("Gulfstream G-IVSP", 1992)).toBe(true);
    expect(ok("Gulfstream G-IV", 1987)).toBe(true);
    expect(ok("Falcon 900B", 1988)).toBe(true);
    expect(ok("Global 6000", 2000)).toBe(true);
    expect(ok("Citation X", 1998)).toBe(false);
    expect(ok("Falcon 20", null)).toBe(false);
    expect(ok("Piaggio Avanti II", 2011)).toBe(false);
  });
  it("reads the calendar column", () => {
    expect([calendarHours("< 1 h"), calendarHours("5 h"), calendarHours("2 d"), calendarHours("> 1 w"), calendarHours("-"), calendarHours(null)]).toEqual([0, 5, 48, 169, null, null]);
  });
  it("shows one card per operator, type and airport, and one per floating fleet type", () => {
    const opts = byDeparture(rows.filter((r) => r.active), "KDAL");
    const big = opts.find((o) => o.count === 13);
    expect(big?.a.type).toBe("Challenger 300");
    expect(big?.years).toEqual([2006, 2008]);
    expect(big?.proximity).toBe("nearby");
    // Floating: one Citation X card for the Baker rule though its tails sit at KFTW, and VistaJet's Global 5000 and 6000 as Global Express.
    const floating = opts.filter((o) => o.proximity === "floating");
    expect(floating.map((o) => o.fleetLabel).sort()).toEqual(["Cessna Citation CJ3", "Cessna Citation Excel", "Challenger 300/350", "Citation X", "Global Express/5000/6000"]);
    expect(floating.find((o) => o.fleetLabel === "Citation X")?.count).toBe(4);
    // Nearby airports come in distance order.
    const near = opts.filter((o) => o.proximity === "nearby").map((o) => o.nm!);
    expect(near).toEqual([...near].sort((a, b) => a - b));
    // Blank seats stay visible as "to confirm".
    expect(opts.some((o) => o.seatsToConfirm && o.a.type === "Global 6000")).toBe(true);
  });
});
