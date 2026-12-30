import { describe, expect, it } from "vitest";
import { SAVINGS, breakEvenHours, jetCardCost, memberCost, saved } from "@/lib/member-savings";

// $55,000 membership (Dec 30 2026) against a $13,000 an hour jet card; 3 year plan $45,000 a year, 5 year plan $35,000 a year.
describe("membership savings, Challenger 300", () => {
  it("matches the 25 to 100 hour table", () => {
    expect([25, 50, 75, 100].map((h) => jetCardCost(h))).toEqual([325000, 650000, 975000, 1300000]);
    expect([25, 50, 75, 100].map((h) => memberCost(h, 6500))).toEqual([217500, 380000, 542500, 705000]);
    expect([25, 50, 75, 100].map((h) => memberCost(h, 9200))).toEqual([285000, 515000, 745000, 975000]);
    expect([25, 50, 75, 100].map((h) => saved(h, 6500))).toEqual([107500, 270000, 432500, 595000]);
    expect([25, 50, 75, 100].map((h) => saved(h, 9200))).toEqual([40000, 135000, 230000, 325000]);
  });
  it("1 year fee is $55,000", () => { expect(SAVINGS.fee).toBe(55000); expect(SAVINGS.feeMid).toBe(45000); expect(SAVINGS.feeTerm).toBe(35000); });
  it("rate range starts at $6,500", () => { expect(SAVINGS.wholesaleLow).toBe(6500); });
  it("pays back after 8.5 to 14.5 hours, or 5.4 to 9.2 hours a year on the 5 year plan", () => {
    expect(breakEvenHours(6500)!.toFixed(1)).toBe("8.5");
    expect(breakEvenHours(9200)!.toFixed(1)).toBe("14.5");
    expect(breakEvenHours(6500, SAVINGS.jetCard, SAVINGS.feeMid)!.toFixed(1)).toBe("6.9");
    expect(breakEvenHours(9200, SAVINGS.jetCard, SAVINGS.feeMid)!.toFixed(1)).toBe("11.8");
    expect(breakEvenHours(6500, SAVINGS.jetCard, SAVINGS.feeTerm)!.toFixed(1)).toBe("5.4");
    expect(breakEvenHours(9200, SAVINGS.jetCard, SAVINGS.feeTerm)!.toFixed(1)).toBe("9.2");
    expect(breakEvenHours(14000)).toBeNull();
  });
});
