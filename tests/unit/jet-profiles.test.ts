import { describe, expect, it } from "vitest";
import { drawProfile, PROFILES, profileFor } from "@/lib/jet-profiles";

describe("jet profiles", () => {
  it("draws the family named by the type", () => {
    expect(profileFor("Phenom 300E").key).toBe(PROFILES.phenom300.key);
    expect(profileFor("Falcon 50").key).toBe(PROFILES.falcon50.key);
    expect(profileFor("Falcon 2000LXS").key).toBe(PROFILES.falcon2000.key);
    expect(profileFor("Challenger 350").key).toBe(PROFILES.challenger300.key);
    expect(profileFor("Gulfstream G650ER").key).toBe(PROFILES.gulfstreamG650.key);
  });
  it("falls back to the class, then the kind", () => {
    expect(profileFor(null, "heavy").key).toBe(PROFILES.gulfstreamGiv.key);
    expect(profileFor("Unknown jet", "light").key).toBe(PROFILES.phenom300.key);
    expect(profileFor(null, null, "freighter").key).toBe(PROFILES.freighter.key);
  });
  it("draws every family without bad numbers", () => {
    for (const p of Object.values(PROFILES)) {
      const layers = drawProfile(p);
      expect(layers.length).toBeGreaterThan(8);
      for (const l of layers) expect(l.d).not.toMatch(/NaN|Infinity/);
    }
  });
});
