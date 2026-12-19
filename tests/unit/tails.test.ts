import { describe, expect, it } from "vitest";
import { isFloatingOperator } from "../../src/config/floating-fleets";
import { byDeparture, tailLabel } from "../../src/lib/tails";
import type { Aircraft } from "../../src/lib/data";

const ac = (p: Partial<Aircraft>): Aircraft => ({
  id: p.slug ?? "x", slug: "x", type: "Jet", manufacturer: "M", category: "light", year: null, tail: null, seats: 6, range_nm: null, cruise_kts: null,
  base_icao: null, base_city: null, amenities: [], photos: [], description: null, featured: false, sample: true, active: true,
  operator_name: null, safety_tier: null, floating_fleet: false, ...p,
});

describe("floating fleets", () => {
  it("matches names regardless of case and suffix", () => {
    expect(isFloatingOperator("VISTAJET LIMITED")).toBe(true);
    expect(isFloatingOperator("Wheels Up Partners LLC")).toBe(true);
    expect(isFloatingOperator("flyExclusive, Inc.")).toBe(true);
    expect(isFloatingOperator("Sample Operator A")).toBe(false);
  });
  it("shows floating aircraft at every departure and ranks based aircraft by distance", () => {
    const list = [
      ac({ slug: "far", base_icao: "KVNY" }),
      ac({ slug: "float", operator_name: "Prime Jet" }),
      ac({ slug: "at", base_icao: "KADS" }),
    ];
    const r = byDeparture(list, "KDAL");
    expect(r.map((o) => o.a.slug)).toEqual(["at", "float", "far"]);
    expect(r[1].proximity).toBe("floating");
  });
  it("shows one card per type for a floating fleet, only the listed types", () => {
    const list = [
      ac({ slug: "b1", operator_name: "Baker Aviation", manufacturer: "Bombardier", type: "Challenger 300" }),
      ac({ slug: "b2", operator_name: "Baker Aviation", manufacturer: "Bombardier", type: "Challenger 300" }),
      ac({ slug: "b3", operator_name: "Baker Aviation", manufacturer: "Cessna", type: "Citation X" }),
      ac({ slug: "b4", operator_name: "Baker Aviation", manufacturer: "Cessna", type: "Citation CJ3" }),
      ac({ slug: "w1", operator_name: "Wheels Up", manufacturer: "Embraer", type: "Phenom 300" }),
    ];
    expect(byDeparture(list, "KDAL").map((o) => o.a.slug).sort()).toEqual(["b1", "b3", "w1"]);
  });
  it("groups slash variants into one card and matches FAA model names", () => {
    const list = [
      ac({ slug: "v1", operator_name: "VistaJet Limited", manufacturer: "Bombardier", type: "Challenger 350" }),
      ac({ slug: "v2", operator_name: "VistaJet Limited", manufacturer: "Bombardier", type: "Challenger 300" }),
      ac({ slug: "v3", operator_name: "VistaJet Limited", manufacturer: "Bombardier", type: "Global Express / XRS / 6000 / 6500" }),
      ac({ slug: "v4", operator_name: "VistaJet Limited", manufacturer: "Cessna", type: "Citation XLS" }),
      ac({ slug: "v5", operator_name: "VistaJet Limited", manufacturer: "Cessna", type: "Citation X" }),
      ac({ slug: "v6", operator_name: "VistaJet Limited", manufacturer: "Bombardier", type: "Challenger 650" }),
    ];
    const r = byDeparture(list, "KDAL");
    expect(r.map((o) => o.a.slug).sort()).toEqual(["v1", "v3", "v4", "v6"]);
    expect(r.find((o) => o.a.slug === "v1")?.fleetLabel).toBe("Challenger 300/350");
  });
  it("counts Vista's Global 5000 and 6000 as Global Express", () => {
    const r = byDeparture([
      ac({ slug: "g5", operator_name: "VistaJet Limited", manufacturer: "Bombardier", type: "Global 5000" }),
      ac({ slug: "g6", operator_name: "VistaJet Limited", manufacturer: "Bombardier", type: "Global 6000" }),
    ], "KDAL");
    expect(r).toHaveLength(1);
    expect(r[0].fleetLabel).toBe("Global Express/5000/6000");
  });
  it("masks sample tails", () => {
    expect(tailLabel(ac({ slug: "a", tail: "N123AB" }))).toMatch(/^N•••[A-Z]{2}$/);
    expect(tailLabel(ac({ slug: "a", tail: "N123AB", sample: false }))).toBe("N123AB");
  });
});

describe("tail masks", () => {
  it("never prints undefined for any slug", () => {
    for (const s of ["citation-x-kdal-5", "gulfstream-g550-kdal-12", "challenger-350-kads-7", "a", "zzzzzzzzzzzzzzzzzzzzzzzz"]) {
      expect(tailLabel(ac({ slug: s }))).toMatch(/^N•••[A-Z]{2}$/);
    }
  });
});
