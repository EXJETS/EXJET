// Live flight status behind one swappable interface.
//
// Staging uses the fixture provider only: it derives a plausible phase from the
// scheduled times and is always labelled Sample. No ADS-B feed is called and no
// account is opened with any provider. To go live, EXJET picks a provider, adds
// its adapter here and sets FLIGHTDATA_PROVIDER plus its key in the host's
// environment (never in the repo). See docs/flight-data.md.

export type FlightPhase = "scheduled" | "positioning" | "arrived" | "boarding" | "enroute" | "landed";

export type FlightQuery = {
  from: string;
  to: string;
  /** Local wall time, "YYYY-MM-DDTHH:mm". */
  departLocal: string;
  arriveLocal?: string | null;
  /** Masked registration; the fixture never needs the real tail. */
  tail?: string | null;
  now?: Date;
  /** Staging only: force a phase for demos and tests. */
  phase?: FlightPhase;
};

export type FlightStatus = {
  phase: FlightPhase;
  label: string;
  detail: string;
  /** 0 to 1 along the route. */
  progress: number;
  altitudeFt: number | null;
  groundSpeedKt: number | null;
  source: "fixture";
  sample: true;
};

export interface FlightDataProvider {
  readonly name: string;
  status(q: FlightQuery): Promise<FlightStatus>;
}

export const PHASES: FlightPhase[] = ["scheduled", "positioning", "arrived", "boarding", "enroute", "landed"];
const LABEL: Record<FlightPhase, string> = {
  scheduled: "Scheduled",
  positioning: "Aircraft positioning",
  arrived: "Aircraft arrived",
  boarding: "Boarding",
  enroute: "In flight",
  landed: "Landed",
};

// Both times are read as the same naive clock, which is enough for a sample.
const wall = (s: string) => Date.parse(`${s.length === 16 ? `${s}:00` : s}Z`);

export function fixturePhase(q: FlightQuery): { phase: FlightPhase; progress: number } {
  if (q.phase) return { phase: q.phase, progress: q.phase === "enroute" ? 0.46 : q.phase === "landed" ? 1 : 0 };
  const now = q.now ?? new Date();
  const nowWall = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
  const dep = wall(q.departLocal);
  const arr = q.arriveLocal ? wall(q.arriveLocal) : dep + 2.5 * 3600_000;
  if (Number.isNaN(dep)) return { phase: "scheduled", progress: 0 };
  const min = (nowWall - dep) / 60_000;
  if (min < -180) return { phase: "scheduled", progress: 0 };
  if (min < -60) return { phase: "positioning", progress: 0 };
  if (min < -20) return { phase: "arrived", progress: 0 };
  if (min < 0) return { phase: "boarding", progress: 0 };
  if (nowWall < arr) return { phase: "enroute", progress: Math.min(0.98, Math.max(0.02, (nowWall - dep) / (arr - dep))) };
  return { phase: "landed", progress: 1 };
}

export const fixtureProvider: FlightDataProvider = {
  name: "fixture",
  async status(q) {
    const { phase, progress } = fixturePhase(q);
    const detail = {
      scheduled: `Departs ${q.from} as scheduled`,
      positioning: `The aircraft is on its way to ${q.from}`,
      arrived: `The aircraft is at the FBO in ${q.from}`,
      boarding: "Crew ready, boarding open",
      enroute: `${Math.round(progress * 100)}% of the way to ${q.to}`,
      landed: `Arrived at ${q.to}`,
    }[phase];
    const air = phase === "enroute";
    return { phase, label: LABEL[phase], detail, progress, altitudeFt: air ? 41000 : null, groundSpeedKt: air ? 478 : null, source: "fixture", sample: true };
  },
};

/** Only the fixture exists in this release; any other setting falls back to it. */
export function flightProvider(): FlightDataProvider {
  return fixtureProvider;
}

export function parsePhase(v: unknown): FlightPhase | undefined {
  return typeof v === "string" && (PHASES as string[]).includes(v) ? (v as FlightPhase) : undefined;
}
