import { describe, expect, it } from "vitest";
import { rangeTypes } from "@/content/range-data";
import { rangeFor, loadLb } from "@/lib/range-load";
import { isApprovedType } from "@/lib/approved-types";

const t = (id: string) => rangeTypes.find((x) => x.id === id)!;

describe("range map load model", () => {
  it("covers approved types with unique ids and falling curves", () => {
    expect(rangeTypes.length).toBeGreaterThan(90);
    expect(new Set(rangeTypes.map((x) => x.id)).size).toBe(rangeTypes.length);
    for (const x of rangeTypes) {
      for (let i = 1; i < x.points.length; i++) {
        expect(x.points[i][0]).toBeGreaterThan(x.points[i - 1][0]);
        expect(x.points[i][1]).toBeLessThanOrEqual(x.points[i - 1][1]);
      }
    }
    const family = /^(BBJ MAX \d|Airbus ACJ TwoTwenty)$/;
    const off = rangeTypes.filter((x) => !family.test(x.name) && !isApprovedType(x.name.replace(/ and XL$/, "").replace(/^Airbus /, "")));
    expect(off.map((x) => x.name)).toEqual([]);
  });
  it("adds bags to the load", () => {
    expect(loadLb({ pax: 4, bags: { Checked: 2, "Golf bags": 1, "Ski gear": 1, "Carry on": 4 } })).toBe(800 + 80 + 40 + 30);
  });
  it("keeps the published range at or under the published load", () => {
    expect(rangeFor(t("challenger-3500"), { pax: 2, bags: {} })).toEqual({ kind: "published", nm: 3400 });
  });
  it("trades fuel for payload between published points", () => {
    const s = rangeFor(t("challenger-3500"), { pax: 10, bags: { Checked: 10 } });
    expect(s.kind).toBe("traded");
    if (s.kind === "traded") expect(s.nm).toBeLessThan(3400);
  });
  it("blocks seats and payload past the limits", () => {
    expect(rangeFor(t("challenger-3500"), { pax: 12, bags: {} }).kind).toBe("seats");
    expect(rangeFor(t("citation-latitude"), { pax: 9, bags: { Checked: 30 } }).kind).toBe("payload");
  });
  it("marks loads past the last published point as an upper bound", () => {
    expect(rangeFor(t("gulfstream-g350"), { pax: 16, bags: {} }).kind).toBe("upper");
  });
});
