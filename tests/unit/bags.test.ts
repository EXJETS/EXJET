import { describe, expect, it } from "vitest";
import { bagsLine } from "@/lib/bags";
describe("bagsLine", () => {
  it("reads like an e-ticket", () => {
    expect(bagsLine({ carryOn: 4, checked: 5, oversize: "1 golf bag, 1 ski gear" })).toBe("4 carry on, 5 checked (incl. 1 golf bag, 1 ski gear)");
    expect(bagsLine({ carryOn: 0, checked: 0 })).toBe("No bags");
    expect(bagsLine(null)).toBe("To confirm");
  });
});
import { localArrival } from "@/lib/airports";
describe("localArrival", () => {
  it("lands in the destination's local time", () => {
    expect(localArrival("KDAL", "KTEB", "2026-12-25", "09:00", 3.2167)?.hhmm).toBe("13:13");
    expect(localArrival("KDAL", "ZZZZ", "2026-12-25", "09:00", 2)).toBeUndefined();
  });
});
