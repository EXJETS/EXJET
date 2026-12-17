import Link from "next/link";
import { CLASS_SPECS, flightHoursAt, tripEstimate, usd } from "@/lib/pricing";
import { findAirport } from "@/lib/airports";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { bagTotal, bagsText, parseBags } from "@/lib/bags";
import { FitImg } from "@/components/FitImg";
import { tripQuery, type TripParams } from "@/lib/trip";
import { XBookBox } from "./XBookBox";
import { XI } from "./icons";

// "Choose your aircraft": charter results. The client books the whole jet,
// so results are aircraft classes, each with one total price, not seats or
// fixed departure slots. Prices are EXJET's class rates, estimates until the
// operator confirms.
const FLEET: CategorySlug[] = ["light", "midsize", "super-midsize", "heavy", "ultra-long-range"];
const short = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
const dur = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
const dayShort = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const shift = (iso: string, n: number) => { const x = new Date(`${iso}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

export function ResultsHead({ t, cab }: { t: TripParams; cab: string }) {
  const l0 = t.legs[0];
  const bags = parseBags(t.bags);
  const today = new Date().toISOString().slice(0, 10);
  const strip = l0?.date ? [-3, -2, -1, 0, 1, 2, 3].map((n) => ({ n, d: shift(l0.date, n) })).filter((x) => x.d >= today) : [];
  const low = Math.min(...FLEET.map((c) => (CLASS_SPECS[c].maxSeats >= t.pax ? tripEstimate(t.legs, c).total ?? Infinity : Infinity)));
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
  const party = bagTotal(parseBags(t.bags));
  const fits = (c: CategorySlug) => CLASS_SPECS[c].maxSeats >= t.pax && CLASS_SPECS[c].bags >= party;
  const rec = (FLEET.find((c) => c !== "light" && fits(c)) ?? FLEET.find(fits)) as CategorySlug | undefined;
  const pick = (FLEET.find((c) => c === cab) ?? rec) as CategorySlug | undefined;
  const mins = (c: CategorySlug) => Math.round((flightHoursAt(t.legs, CLASS_SPECS[c].cruiseKts) ?? 1) * 60);
  const book = (c: CategorySlug) => `/book?${tripQuery({ ...t, category: c })}`;
  return (
    <div className="x-wrap" id="flights">
      <div className="x-rtop"><h1>Choose your aircraft</h1><p>The whole jet, one total price · {t.legs.length > 1 ? `${t.legs.length} flights · ` : ""}<span className="x-smp">Estimate</span></p></div>
      <div className="x-air">
        {FLEET.map((c) => {
          const cat = CATEGORIES.find((k) => k.slug === c)!;
          const s = CLASS_SPECS[c];
          const ok = fits(c);
          const total = ok ? tripEstimate(t.legs, c).total : null;
          const why = s.maxSeats < t.pax ? `Seats ${s.maxSeats}` : `Bags ${s.bags} max`;
          return (
            <article key={c} data-cat={c} data-seats={s.maxSeats} data-bags={s.bags} className={`x-airc${c === pick ? " x-on" : ""}${ok ? "" : " x-na"}`}>
              <div className="x-airp"><FitImg src={s.photo ?? "/images/jet-placeholder.svg"} alt={`${cat.short}, ${cat.types[0]}`} frame={16 / 10} loading="lazy" /><span className={`x-airt${c === rec ? "" : " x-off"}`}>Recommended</span></div>
              <div className="x-airb">
                <div className="x-airh"><h2>{cat.name}</h2><span>{cat.types.slice(0, 3).join(" · ")}</span></div>
                <ul className="x-airs">
                  <li><XI n="users" />{s.maxSeats} seats</li>
                  <li><XI n="lug" />{s.bags} bags</li>
                  <li><XI n="clock" />{dur(mins(c))}</li>
                </ul>
                <div className="x-airf">
                  {ok ? <div><b>{total ? usd(total) : "On request"}</b><span>{total ? "Total, taxes included" : "Priced by the operator"}</span></div>
                    : <div><b className="x-dim">Too small</b><span>{why}</span></div>}
                  {ok ? <Link className="x-btn" href={book(c)}>Select</Link> : <span className="x-btn x-ghost x-off" aria-disabled>Select</span>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="x-note" style={{ marginTop: 16 }}><XI n="info" />You set the departure time next. Your jet waits for you: times are local at {findAirport(t.legs[0].from)?.name ?? t.legs[0].from}, and the operator confirms aircraft, crew and price before you pay.</p>
    </div>
  );
}
