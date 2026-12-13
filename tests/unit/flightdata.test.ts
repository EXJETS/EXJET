import { describe, expect, it } from "vitest";
import { fixturePhase, fixtureProvider, flightProvider, parsePhase } from "@/lib/flightdata";

const at = (s: string) => { const [d, t] = s.split("T"); const [y, m, dd] = d.split("-").map(Number); const [h, mi] = t.split(":").map(Number); return new Date(y, m - 1, dd, h, mi); };
const q = { from: "TEB", to: "PBI", departLocal: "2026-12-20T10:00", arriveLocal: "2026-12-20T12:40" };

describe("flight data fixture", () => {
  it("walks the phases from scheduled to landed", () => {
    expect(fixturePhase({ ...q, now: at("2026-12-20T05:00") }).phase).toBe("scheduled");
    expect(fixturePhase({ ...q, now: at("2026-12-20T08:30") }).phase).toBe("positioning");
    expect(fixturePhase({ ...q, now: at("2026-12-20T09:20") }).phase).toBe("arrived");
    expect(fixturePhase({ ...q, now: at("2026-12-20T09:50") }).phase).toBe("boarding");
    const mid = fixturePhase({ ...q, now: at("2026-12-20T11:20") });
    expect(mid.phase).toBe("enroute");
    expect(mid.progress).toBeCloseTo(0.5, 1);
    expect(fixturePhase({ ...q, now: at("2026-12-20T13:00") }).phase).toBe("landed");
  });
  it("is always labelled as a sample and never claims a live source", async () => {
    const s = await fixtureProvider.status({ ...q, phase: "enroute" });
    expect(s.sample).toBe(true);
    expect(s.source).toBe("fixture");
    expect(flightProvider().name).toBe("fixture");
  });
  it("accepts only known phases from the URL", () => {
    expect(parsePhase("landed")).toBe("landed");
    expect(parsePhase("hacked")).toBeUndefined();
  });
});
