import type { Leg } from "./format";
import { cleanBags } from "./bags";

export type TripType = "one_way" | "round_trip" | "multi_leg";
export type TripParams = { trip: TripType; pax: number; legs: Leg[]; category: string; bags?: string };

const CODE = /^[A-Z0-9]{3,4}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

// Reads the trip from a query string. Everything is validated because the
// values come straight from the URL.
export function parseTrip(sp: Record<string, string | string[] | undefined>): TripParams {
  const s = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const trip = (["one_way", "round_trip", "multi_leg"].includes(s("trip")) ? s("trip") : "one_way") as TripType;
  const pax = Math.min(450, Math.max(1, parseInt(s("pax")) || 2));
  let legs: Leg[] = [];
  try {
    const raw = JSON.parse(s("legs") || "[]");
    if (Array.isArray(raw)) {
      legs = raw.slice(0, 8).map((l) => ({
        from: String(l?.from ?? "").toUpperCase().slice(0, 4),
        to: String(l?.to ?? "").toUpperCase().slice(0, 4),
        date: DATE.test(String(l?.date ?? "")) ? String(l.date) : "",
        time: TIME.test(String(l?.time ?? "")) ? String(l.time) : "",
      })).filter((l) => CODE.test(l.from) && CODE.test(l.to));
    }
  } catch { legs = []; }
  return { trip, pax, legs, category: s("category").replace(/[^a-z-]/g, ""), bags: cleanBags(s("bags")) };
}

export function tripQuery(t: Partial<TripParams>) {
  const p = new URLSearchParams();
  if (t.trip) p.set("trip", t.trip);
  if (t.pax) p.set("pax", String(t.pax));
  if (t.legs?.length) p.set("legs", JSON.stringify(t.legs));
  if (t.category) p.set("category", t.category);
  if (t.bags) p.set("bags", t.bags);
  return p.toString();
}
