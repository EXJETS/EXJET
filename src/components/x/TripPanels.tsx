import Link from "next/link";
import { findAirport } from "@/lib/airports";
import { categoryName } from "@/lib/catalog";
import { RFQ_STATUS, type Leg } from "@/lib/format";
import { flightHoursAt, CLASS_SPECS } from "@/lib/pricing";
import type { CategorySlug } from "@/lib/catalog";
import type { TripRow } from "./tripLookup";
import { XI } from "./icons";

const short = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
export const dayLong = (iso?: string) => iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "Date to confirm";
const clock = (t?: string) => { if (!t) return "Time to confirm"; const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`; };
const addMin = (t: string | undefined, mins: number) => { if (!t) return undefined; const [h, m] = t.split(":").map(Number); const x = (h * 60 + m + mins) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

export function legMinutes(l: Leg, cat: string | null) {
  const kts = CLASS_SPECS[(cat || "super-midsize") as CategorySlug]?.cruiseKts ?? 465;
  return Math.round((flightHoursAt([l], kts) ?? 1) * 60);
}
const dur = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

export function CodeForm({ action, code, last, label }: { action: string; code?: string; last?: string; label: string }) {
  return (
    <form action={action} method="get" className="x-tf2">
      <div className="x-tf">
        <div><label className="x-lb" htmlFor="c">Confirmation code</label><input id="c" name="code" className="x-inp" defaultValue={code} placeholder="Like EX7Q4M" autoCapitalize="characters" required /></div>
        <div><label className="x-lb" htmlFor="l">Last name</label><input id="l" name="last" className="x-inp" defaultValue={last} placeholder="As on the booking" autoComplete="family-name" /></div>
      </div>
      <button className="x-btn" style={{ marginTop: 16 }}>{label}</button>
    </form>
  );
}

export function TripCard({ r, href }: { r: TripRow; href: string }) {
  const l = r.legs[0];
  const last = r.legs.at(-1)!;
  return (
    <Link href={href} className="x-trip">
      <div className="x-tt"><span className="x-cap">{dayLong(l?.date)} · {r.ref}</span><span className={`x-st ${r.status === "contracted" || r.status === "accepted" || r.status === "completed" ? "x-ok" : ""}`}>{RFQ_STATUS[r.status]?.label ?? r.status}</span></div>
      <div className="x-rt x-dk"><span className="x-c">{l?.from}</span><span className="x-ln"><XI n="plane" /></span><span className="x-c">{last?.to}</span></div>
      <div className="x-rtc x-dk"><span>{clock(l?.time)} {findAirport(l?.from)?.name ?? ""}</span><span>{findAirport(last?.to)?.name ?? ""}</span></div>
      <div className="x-tb2"><span><XI n="plane" />{categoryName(r.category) || "Any cabin"}</span><span><XI n="users" />{r.passengers} travelers</span><span><XI n="tix" />{r.legs.length} {r.legs.length === 1 ? "flight" : "flights"}</span></div>
    </Link>
  );
}

const STEPS = ["Requested", "Aircraft sourced", "Quote accepted", "Confirmed and paid", "Flown"];

export function StatusCard({ r }: { r: TripRow }) {
  const step = RFQ_STATUS[r.status]?.step ?? 0;
  const done = [step >= 1, step >= 3, step >= 4, step >= 5, step >= 6];
  return (
    <>
      {r.legs.map((l, i) => {
        const m = legMinutes(l, r.category);
        return (
          <div key={i} className="x-stc">
            <div className="x-stt"><span className={`x-st ${step >= 5 ? "x-ok" : ""}`}><i />{r.status === "cancelled" ? "Cancelled" : step >= 5 ? "Scheduled" : "Not yet confirmed"}</span><span className="x-cap">{dayLong(l.date)}</span></div>
            <div className="x-sr">
              <div><b className="x-num">{clock(l.time)}</b><span className="x-pill">{short(l.from)}</span><small>{findAirport(l.from)?.name ?? l.from}</small></div>
              <div className="x-mid"><span className="x-num">{dur(m)}</span><i><b style={{ left: "0%" }}><XI n="plane" /></b></i><span>Nonstop</span></div>
              <div className="x-r"><b className="x-num">{l.time ? clock(addMin(l.time, m)) : "Arrival"}</b><span className="x-pill">{short(l.to)}</span><small>{findAirport(l.to)?.name ?? l.to}</small></div>
            </div>
            {i === r.legs.length - 1 && (
              <div className="x-stl">
                {STEPS.map((s, j) => <div key={s} className={done[j] ? "x-on" : undefined}><i /><b>{s}</b><span>{j === 0 ? `Sent ${new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : done[j] ? "Done" : "Pending"}</span></div>)}
              </div>
            )}
          </div>
        );
      })}
      <p className="x-note"><span className="x-smp">Estimate</span>Times are local and estimated until the operator confirms. Live position shows after wheels up.</p>
    </>
  );
}
