import { describe, expect, it } from "vitest";
import { fitCargo, fitGroup } from "@/lib/fit";

const dalHou = [{ from: "KDAL", to: "KHOU" }];
describe("group charter fit", () => {
  it("120 travelers on a short hop: regional is best, all three fit", () => {
    const f = fitGroup(120, 120, dalHou);
    expect(f.best).toBe("regional");
    expect(f.classes).toEqual(["regional", "narrowbody", "widebody"]);
  });
  it("180 travelers drops regional", () => expect(fitGroup(180, 180, dalHou).classes).toEqual(["narrowbody", "widebody"]));
  it("TEB to VNY drops regional on range", () => expect(fitGroup(100, 100, [{ from: "KTEB", to: "KVNY" }]).classes).not.toContain("regional"));
  it("12 travelers points to a private jet", () => expect(fitGroup(12, 12, dalHou).jet).toBe(true));
  it("over 450 is too big", () => expect(fitGroup(480, 480, dalHou).tooBig).toBe(true));
});

const base = { weightLb: 20000, pieces: 10, l: 48, w: 40, h: 60, volumeCuft: 0, dg: false };
describe("cargo charter fit", () => {
  it("20,000 lb of pallets: narrow body best, outsize left out", () => {
    const f = fitCargo(base, dalHou);
    expect(f.best).toBe("narrowbody-freighter");
    expect(f.classes).toEqual(["narrowbody-freighter", "widebody-freighter"]);
  });
  it("100,000 lb needs a wide body", () => expect(fitCargo({ ...base, weightLb: 100000 }, dalHou).classes).toEqual(["widebody-freighter"]));
  it("a 150 in tall piece needs an outsize freighter", () => expect(fitCargo({ ...base, h: 150 }, dalHou).classes).toEqual(["outsize"]));
  it("400,000 lb is more than one freighter", () => expect(fitCargo({ ...base, weightLb: 400000 }, dalHou).tooBig).toBe(true));
});

describe("airline and cargo hubs", () => {
  it("lists the main hubs with a time zone", async () => {
    const { findAirport, airportTz, searchAirports } = await import("@/lib/airports");
    for (const c of ["KMIA", "KORD", "KMEM", "KSDF", "PANC", "EGLL", "OMDB"]) {
      expect(findAirport(c)?.code).toBe(c);
      expect(airportTz(c)).toBeTruthy();
    }
    expect(searchAirports("mia")[0].code).toBe("KMIA");
  });
});
