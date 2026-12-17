import Link from "next/link";
import { CLASS_SPECS, flightHoursAt, tripEstimate, usd } from "@/lib/pricing";
import { findAirport } from "@/lib/airports";
import type { CategorySlug } from "@/lib/catalog";
import { bagsText, parseBags } from "@/lib/bags";
import { tripQuery, type TripParams } from "@/lib/trip";
import { XBookBox } from "./XBookBox";
import { XI } from "./icons";

// "Choose a departure": an airline style fare grid for a private charter.
// Departure times are suggested slots; every fare is EXJET's published class
// rate for the route, an estimate until the operator quotes.
const SLOTS = ["07:00", "09:00", "11:30", "14:00", "17:15"];
const CABINS: [CategorySlug, string, string][] = [["light", "Light", "Light"], ["midsize", "Midsize", "Midsize"], ["super-midsize", "Super midsize", "Super mid"], ["heavy", "Heavy", "Heavy"]];
const short = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`; };
const plus = (t: string, mins: number) => { const [h, m] = t.split(":").map(Number); const x = h * 60 + m + mins; return { t: `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`, next: x >= 1440 }; };
const dur = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
const dayShort = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const shift = (iso: string, n: number) => { const x = new Date(`${iso}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

export function ResultsHead({ t, cab }: { t: TripParams; cab: string }) {
  const l0 = t.legs[0];
  const bags = parseBags(t.bags);
  const today = new Date().toISOString().slice(0, 10);
  const strip = l0?.date ? [-3, -2, -1, 0, 1, 2, 3].map((n) => ({ n, d: shift(l0.date, n) })).filter((x) => x.d >= today) : [];
  const low = Math.min(...CABINS.map(([c]) => (CLASS_SPECS[c].maxSeats >= t.pax ? tripEstimate(t.legs, c).total ?? Infinity : Infinity)));
  const href = (n: number) => `/search?${tripQuery({ ...t, legs: t.legs.map((l) => ({ ...l, date: l.date ? shift(l.date, n) : l.date })) })}${cab ? `&cab=${cab}` : ""}`;
  return (
    <div className="x-rhead">
      <div className="x-wrap">
        <div className="x-rs">
          <div className="x-p">{t.legs.map((l, i) => <span key={i} style={{ display: "contents" }}>{i === 0 && <span className="x-pill">{short(l.from)}</span>}<XI n="plane" /><span className="x-pill">{short(l.to)}</span></span>)}</div>
          <small>{l0?.date ? dayShort(l0.date) : "Date needed"} · {t.pax} {t.pax === 1 ? "traveler" : "travelers"}{bags ? ` · ${bagsText(bags) || "no bags"}` : ""}</small>
        </div>
        <details className="x-edit">
          <summary className="x-ebtn">Edit</summary>
          <div className="x-editp"><XBookBox initial={{ trip: t.trip, pax: t.pax, bags: t.bags, category: t.category, legs: t.legs.map((l) => ({ ...l, time: l.time ?? "" })) }} /></div>
        </details>
      </div>
      {strip.length > 1 && (
        <nav className="x-days x-wrap" style={{ padding: 0 }} aria-label="Change date">
          {strip.map(({ n, d }) => (
            <Link key={d} href={href(n)} className={n === 0 ? "x-on" : undefined} aria-current={n === 0 ? "date" : undefined}>
              <span>{dayShort(d).replace(/^(\w+), /, "$1 ")}</span><b>{Number.isFinite(low) ? usd(low) : "Request"}</b>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

export function Departures({ t, cab }: { t: TripParams; cab: string }) {
  const l0 = t.legs[0];
  const mcab = (CABINS.find(([c]) => c === cab)?.[0] ?? CABINS.find(([c]) => CLASS_SPECS[c].maxSeats >= t.pax && c !== "light")?.[0] ?? "heavy") as CategorySlug;
  const mins = (c: CategorySlug) => Math.round((flightHoursAt([l0], CLASS_SPECS[c].cruiseKts) ?? 1) * 60);
  const fare = (c: CategorySlug) => (CLASS_SPECS[c].maxSeats < t.pax ? "few" : tripEstimate(t.legs, c).total);
  const book = (c: CategorySlug, time: string) => `/book?${tripQuery({ ...t, category: c, legs: t.legs.map((l, i) => (i === 0 ? { ...l, time } : l)) })}`;
  const cabHref = (c: string) => `/search?${tripQuery(t)}&cab=${c}#flights`;
  const lowest = (c: CategorySlug) => fare(c);
  const m = mins("super-midsize");
  return (
    <div className="x-wrap" id="flights">
      <div className="x-rtop"><h1>Choose a departure</h1><p>{SLOTS.length} suggested departures{t.legs.length > 1 ? `, first flight of ${t.legs.length}` : ""} · total for the whole aircraft · <span className="x-smp">Estimate</span></p></div>
      <div className="x-fgh x-dsk"><span />{CABINS.map(([, l]) => <span key={l}>{l}</span>)}</div>
      <div className="x-ctabs">
        {CABINS.map(([c, , s]) => { const f = lowest(c); return <Link key={c} href={cabHref(c)} className={c === mcab ? "x-on" : undefined}>{s}<b>{f === "few" ? "Full" : f ? usd(f) : "Request"}</b></Link>; })}
      </div>
      {SLOTS.map((time) => {
        const arr = plus(time, m);
        const mf = fare(mcab);
        return (
          <div key={time} className="x-fl">
            <div className="x-fi"><div className="x-tl">
              <div className="x-tm"><b>{clock(time)}</b><small>{short(l0.from)}</small></div>
              <div className="x-mid">{dur(m)}<i />Nonstop</div>
              <div className="x-tm x-r"><b>{clock(arr.t)}{arr.next ? " +1" : ""}</b><small>{short(l0.to)}</small></div>
            </div></div>
            {mf === "few" ? <div className="x-mp x-na"><b>Too few seats</b></div>
              : <Link className="x-mp" href={book(mcab, time)}><b>{mf ? usd(mf) : "Request"}</b><span>{CLASS_SPECS[mcab].maxSeats} seats</span></Link>}
            <div className="x-fares">
              {CABINS.map(([c, l]) => {
                const f = fare(c);
                if (f === "few") return <div key={c} className="x-fare x-na"><small>{l}</small><b>Too few seats</b><span>&nbsp;</span></div>;
                return <Link key={c} className="x-fare" href={book(c, time)}><small>{l}</small><b>{f ? usd(f) : "Request"}</b><span>{CLASS_SPECS[c].maxSeats} seats</span></Link>;
              })}
            </div>
          </div>
        );
      })}
      <p className="x-note" style={{ marginTop: 16 }}><XI n="info" />Any other time can be requested. Times are local at {findAirport(l0.from)?.name ?? l0.from}; the operator confirms the final schedule and price.</p>
    </div>
  );
}
