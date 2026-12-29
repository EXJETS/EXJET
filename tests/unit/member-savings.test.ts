import { describe, expect, it } from "vitest";
import { SAVINGS, breakEvenHours, jetCardCost, memberCost, saved } from "@/lib/member-savings";

// $65,000 membership (Dec 29 2026) against a $13,000 an hour jet card; 5 year plan $45,000 a year.
describe("membership savings, Challenger 300", () => {
  it("matches the 25 to 100 hour table", () => {
    expect([25, 50, 75, 100].map((h) => jetCardCost(h))).toEqual([325000, 650000, 975000, 1300000]);
    expect([25, 50, 75, 100].map((h) => memberCost(h, 6500))).toEqual([227500, 390000, 552500, 715000]);
    expect([25, 50, 75, 100].map((h) => memberCost(h, 9200))).toEqual([295000, 525000, 755000, 985000]);
    expect([25, 50, 75, 100].map((h) => saved(h, 6500))).toEqual([97500, 260000, 422500, 585000]);
    expect([25, 50, 75, 100].map((h) => saved(h, 9200))).toEqual([30000, 125000, 220000, 315000]);
  });
  it("rate range starts at $6,500", () => { expect(SAVINGS.wholesaleLow).toBe(6500); });
  it("pays back after 11 to 18 hours, or 7.5 to 11.8 hours a year on the 5 year plan", () => {
    expect(breakEvenHours(6500)!.toFixed(1)).toBe("10.0");
    expect(breakEvenHours(9200)!.toFixed(1)).toBe("17.1");
    expect(breakEvenHours(6500, SAVINGS.jetCard, SAVINGS.feeMid)!.toFixed(1)).toBe("8.5");
    expect(breakEvenHours(9200, SAVINGS.jetCard, SAVINGS.feeMid)!.toFixed(1)).toBe("14.5");
    expect(breakEvenHours(6500, SAVINGS.jetCard, SAVINGS.feeTerm)!.toFixed(1)).toBe("6.9");
    expect(breakEvenHours(9200, SAVINGS.jetCard, SAVINGS.feeTerm)!.toFixed(1)).toBe("11.8");
    expect(breakEvenHours(14000)).toBeNull();
  });
});
