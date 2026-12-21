import { q, one } from "./db";

// Confirmed one ways posted by the EXJET desk at /admin/one-ways. Public pages
// show only live flights whose date window has not passed.
export type OneWay = {
  id: string; ref: string; from_icao: string; from_city: string; to_icao: string; to_city: string;
  depart_date: string; window_days: number; maker: string; type: string; category: string; seats: number;
  price_cents: string | null; photo: string | null; status: "live" | "hidden" | "booked";
};

const PUBLIC_COLS = "id, ref, from_icao, from_city, to_icao, to_city, to_char(depart_date, 'YYYY-MM-DD') as depart_date, window_days, maker, type, category, seats, price_cents, photo, status";
const OPEN = "status = 'live' and depart_date + window_days - 1 >= (now() at time zone 'America/Chicago')::date";

export async function liveOneWays(limit = 60) {
  return q<OneWay>(`select ${PUBLIC_COLS} from one_ways where ${OPEN} order by depart_date, created_at limit ${Math.max(1, Math.min(200, limit))}`);
}

export async function liveOneWay(ref: string | undefined | null) {
  if (!ref || !/^OW-[A-Z0-9]{6}$/.test(ref)) return null;
  return one<OneWay>(`select ${PUBLIC_COLS} from one_ways where ref = $1 and ${OPEN}`, [ref]);
}

export const oneWayWindow = (w: Pick<OneWay, "depart_date" | "window_days">) => {
  const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  if (w.window_days <= 1) return fmt(w.depart_date);
  const end = new Date(`${w.depart_date}T12:00:00Z`); end.setUTCDate(end.getUTCDate() + w.window_days - 1);
  return `${fmt(w.depart_date)} to ${fmt(end.toISOString().slice(0, 10))}`;
};
