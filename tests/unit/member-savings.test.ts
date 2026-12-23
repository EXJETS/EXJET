import { describe, expect, it } from "vitest";
import { SAVINGS, breakEvenHours, jetCardCost, memberCost, saved } from "@/lib/member-savings";

// $40,000 membership (Dec 23 2026) against a $13,000 an hour jet card; 3 year plan $25,000 a year.
describe("membership savings, Challenger 300", () => {
  it("matches the 25 to 100 hour table", () => {
    expect([25, 50, 75, 100].map((h) => jetCardCost(h))).toEqual([325000, 650000, 975000, 1300000]);
    expect([25, 50, 75, 100].map((h) => memberCost(h, 7000))).toEqual([215000, 390000, 565000, 740000]);
    expect([25, 50, 75, 100].map((h) => memberCost(h, 9200))).toEqual([270000, 500000, 730000, 960000]);
    expect([25, 50, 75, 100].map((h) => saved(h, 7000))).toEqual([110000, 260000, 410000, 560000]);
    expect([25, 50, 75, 100].map((h) => saved(h, 9200))).toEqual([55000, 150000, 245000, 340000]);
  });
  it("pays back after 7 to 11 hours, or 4.2 to 6.6 hours a year on the 3 year plan", () => {
    expect(breakEvenHours(7000)!.toFixed(1)).toBe("6.7");
    expect(breakEvenHours(9200)!.toFixed(1)).toBe("10.5");
    expect(breakEvenHours(7000, SAVINGS.jetCard, SAVINGS.fee3)!.toFixed(1)).toBe("4.2");
    expect(breakEvenHours(9200, SAVINGS.jetCard, SAVINGS.fee3)!.toFixed(1)).toBe("6.6");
    expect(breakEvenHours(14000)).toBeNull();
  });
});
