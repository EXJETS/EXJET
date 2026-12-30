import { describe, expect, it } from "vitest";
import { fetApplies, tripEstimate } from "@/lib/pricing";

describe("FET and segment tax rule", () => {
  it("applies to US domestic legs", () => {
    expect(fetApplies([{ from: "KDAL", to: "KTEB" }])).toBe(true);
    expect(fetApplies([{ from: "KDAL", to: "PANC" }])).toBe(true);
  });
  it("does not apply outside the 225 mile zone", () => {
    expect(fetApplies([{ from: "KTEB", to: "EGLL" }])).toBe(false);
    expect(fetApplies([{ from: "KDAL", to: "MMUN" }])).toBe(false);
    expect(fetApplies([{ from: "KDAL", to: "KTEB" }, { from: "KTEB", to: "EGLL" }])).toBe(false);
  });
  it("adds 7.5% only when it applies", () => {
    const us = tripEstimate([{ from: "KDAL", to: "KTEB" }], "super-midsize");
    expect(us.fet).toBe(Math.round(us.base! * 0.075));
    const intl = tripEstimate([{ from: "KDAL", to: "MMUN" }], "super-midsize");
    expect(intl.fet).toBe(0);
    expect(intl.total).toBe(intl.base);
  });
  it("prices an international one way as a round trip, a domestic one way as flown", () => {
    const us = tripEstimate([{ from: "KDAL", to: "KTEB" }], "super-midsize");
    expect(us.roundTrip).toBe(false);
    expect(us.billedHours).toBe(us.hours);
    const out = tripEstimate([{ from: "KDAL", to: "MMUN" }], "super-midsize");
    expect(out.roundTrip).toBe(true);
    expect(out.billedHours!).toBeGreaterThan(out.hours! * 1.9);
    const rt = tripEstimate([{ from: "KDAL", to: "MMUN" }, { from: "MMUN", to: "KDAL" }], "super-midsize");
    expect(rt.roundTrip).toBe(false);
    expect(out.base!).toBeLessThan(rt.base!);
    expect(out.base!).toBeGreaterThan(rt.base! * 0.8);
  });
});
