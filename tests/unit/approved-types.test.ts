import { describe, expect, it } from "vitest";
import { isApprovedType } from "@/lib/approved-types";
import { CATEGORIES } from "@/lib/catalog";
import { aircraftTypes } from "@/content/aircraft-types";

describe("EXJET approved types", () => {
  it("every category type and aircraft page is approved", () => {
    const bad = [...CATEGORIES.flatMap((c) => c.types), ...aircraftTypes.map((t) => t.name)].filter((t) => !isApprovedType(t));
    expect(bad).toEqual([]);
  });
  it("rejects types outside the list", () => {
    for (const t of ["Citation Encore", "Falcon 50", "Falcon 20", "Challenger 800", "Learjet 35A", "Gulfstream G100", "Citation M2", "Beechjet 400A", "Astra SPX", "Citation X+"]) expect(isApprovedType(t)).toBe(false);
  });
  it("accepts listed families", () => {
    for (const t of ["Citation CJ2+", "Citation CJ4 Gen2", "Hawker 800A", "Hawker 750", "Hawker 1000", "Falcon 2000LXS", "Falcon 900EX EASy", "Global Express", "Global 8000", "Gulfstream G650ER", "Gulfstream GIV-SP", "Praetor 600", "Legacy 650E", "Lineage 1000", "Boeing Business Jet", "Airbus ACJ", "Learjet 40XR", "Learjet 45", "Learjet 45XR", "Learjet 70", "Gulfstream GIV", "Gulfstream G-IV", "Gulfstream G400", "Learjet 60XR", "Learjet 75 Liberty", "Pilatus PC-24"]) expect(isApprovedType(t)).toBe(true);
  });
});
