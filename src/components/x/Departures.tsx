import Link from "next/link";
import { CLASS_SPECS, flightHoursAt, legEstimates, tripEstimate, usd } from "@/lib/pricing";
import { findAirport } from "@/lib/airports";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { bagTotal, bagsText, parseBags } from "@/lib/bags";
import { FitImg } from "@/components/FitImg";
import { tripQuery, type TripParams } from "@/lib/trip";
import { XBookBox } from "./XBookBox";
import { XI } from "./icons";
import { JET_CLASSES, fitClasses } from "@/lib/fit";
import { usToday } from "@/lib/today";

// Step 2 of the website wireframe, "Choose a category": charter results. The client books the whole jet,
// so results are aircraft classes, each with one total price, not seats or
// fixed departure slots. Prices are EXJET's class rates, estimates until the
// operator confirms.
const FLEET: CategorySlug[] = JET_CLASSES;
const short = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
const dur = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
const dayShort = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const shift = (iso: string, n: number) => { const x = new Date(`${iso}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

export function ResultsHead({ t, cab }: { t: TripParams; cab: string }) {
  const l0 = t.legs[0];
  const bags = parseBags(t.bags);
  const today = usToday();
  const strip = l0?.date ? [-3, -2, -1, 0, 1, 2, 3].map((n) => ({ n, d: shift(l0.date, n) })).filter((x) => x.d >= today) : [];
  const best = fitClasses(t.pax, bagTotal(bags), t.legs).best;
  const low = best ? tripEstimate(t.legs, best).total ?? Infinity : Infinity;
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
  const fit = fitClasses(t.pax, party, t.legs);
  const rec = fit.best ?? undefined;
  const pick = (fit.classes.find((c) => c === cab) ?? rec) as CategorySlug | undefined;
  // Block time shown on the card includes a fuel stop where the price includes one.
  const mins = (c: CategorySlug) => {
    const est = legEstimates(t.legs, c);
    const h = est.length && est.every((e) => e.hours !== null) ? est.reduce((sum, e) => sum + e.hours! + (e.fuelStop ? 0.75 : 0), 0) : flightHoursAt(t.legs, CLASS_SPECS[c].cruiseKts) ?? 1;
    return Math.round(h * 60);
  };
  const book = (c: CategorySlug) => `/book?${tripQuery({ ...t, category: c })}`;
  const who = `${t.pax} ${t.pax === 1 ? "traveler" : "travelers"}, ${party} ${party === 1 ? "bag" : "bags"}`;
  const match = fit.tooBig ? "" : fit.longest == null ? `Matched to ${who}.`
    : fit.fuelStop ? `Matched to ${who}. No business jet flies ${fit.longest.toLocaleString("en-US")} nm nonstop, so the operator plans a fuel stop.`
    : `Matched to ${who} and ${fit.longest.toLocaleString("en-US")} nm nonstop.`;
  return (
    <div className="x-wrap" id="flights">
      <div className="x-rtop"><h1>Choose a category</h1><p>The whole jet, one point to point total, positioning included, subject to FET on U.S. flights. Operators quote specific aircraft next · {t.legs.length > 1 ? `${t.legs.length} flights · ` : ""}<span className="x-smp">Estimate</span></p><p className="x-match" data-x="match">{match}</p></div>
      <div className="x-air">
        {FLEET.map((c) => {
          const cat = CATEGORIES.find((k) => k.slug === c)!;
          const s = CLASS_SPECS[c];
          const ok = fit.classes.includes(c);
          const total = ok ? tripEstimate(t.legs, c).total : null;
          return (
            <article key={c} data-cat={c} data-seats={s.maxSeats} data-bags={s.bags} data-range={s.rangeNm} hidden={!ok} className={`x-airc${c === pick ? " x-on" : ""}`}>
              <div className="x-airp"><FitImg src={s.photo ?? "/images/jet-placeholder.svg"} alt={`${cat.short}, ${cat.types[0]}`} frame={16 / 10} loading="lazy" /><span className={`x-airt${c === rec ? "" : " x-off"}`}>Best fit</span></div>
              <div className="x-airb">
                <div className="x-airh"><h2>{cat.name}</h2><span>{cat.types.slice(0, 3).join(" · ")}</span></div>
                <ul className="x-airs">
                  <li><XI n="users" />{s.maxSeats} seats</li>
                  <li><XI n="lug" />{s.bags} bags</li>
                  <li><XI n="ruler" />{s.rangeNm.toLocaleString("en-US")} nm</li>
                  <li><XI n="clock" />{dur(mins(c))}</li>
                </ul>
                <div className="x-airf">
                  <div><b>{total ? usd(total) : "On request"}</b><span>{total ? "Point to point total, taxes included" : "Priced by the operator"}</span></div>
                  <Link className="x-btn" href={book(c)}>Choose</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="x-big" data-x="toobig" hidden={!fit.tooBig}>
        <p><b>More than one business jet carries</b>The largest jets seat 16 with 18 bags. Request the trip and the desk plans it across more than one aircraft.</p>
        <div><Link className="x-btn" href={`/book?${tripQuery(t)}`}>Request this trip</Link></div>
      </div>
      <p className="x-note" style={{ marginTop: 16 }}><XI n="info" />Passenger details come next. Your jet waits for you: times are local at {findAirport(t.legs[0].from)?.name ?? t.legs[0].from}, and the operator confirms aircraft, crew and price before you pay.</p>
    </div>
  );
}
