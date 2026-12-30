import { describe, expect, it } from "vitest";
import { fitClasses } from "@/lib/fit";

describe("fitClasses", () => {
  it("short trip, small party: light is the best fit, three shown", () => {
    const f = fitClasses(4, 4, [{ from: "KDAL", to: "KHOU" }]);
    expect(f.best).toBe("light");
    expect(f.classes).toEqual(["light", "midsize", "super-midsize"]);
  });
  it("bags push the party into a bigger class", () => {
    expect(fitClasses(4, 12, [{ from: "KDAL", to: "KHOU" }]).best).toBe("heavy");
  });
  it("range removes classes that cannot fly the longest leg nonstop", () => {
    const f = fitClasses(4, 4, [{ from: "KTEB", to: "KVNY" }]);
    expect(f.longest).toBeGreaterThan(1900);
    expect(f.classes).not.toContain("light");
    expect(f.fuelStop).toBe(false);
  });
  it("more than 16 travelers fits no business jet", () => {
    expect(fitClasses(18, 2, [{ from: "KDAL", to: "KHOU" }]).tooBig).toBe(true);
  });
});
