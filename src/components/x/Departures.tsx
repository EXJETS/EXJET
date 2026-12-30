import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { FET_US } from "@/lib/member-savings";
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

const city = (c: string) => findAirport(c)?.city?.split(",")[0] ?? c;
const TRIP_LABEL: Record<string, string> = { one_way: "One way", round_trip: "Round trip", multi_leg: "Multi city" };

export function ResultsHead({ t, cab }: { t: TripParams; cab: string }) {
  const l0 = t.legs[0];
  const bags = parseBags(t.bags);
  const today = usToday();
  const strip = l0?.date ? [-3, -2, -1, 0, 1, 2, 3].map((n) => ({ n, d: shift(l0.date, n) })).filter((x) => x.d >= today) : [];
  const best = fitClasses(t.pax, bagTotal(bags), t.legs).best;
  const low = best ? tripEstimate(t.legs, best).total ?? Infinity : Infinity;
  const href = (n: number) => `/search?${tripQuery({ ...t, legs: t.legs.map((l) => ({ ...l, date: l.date ? shift(l.date, n) : l.date })) })}${cab ? `&cab=${cab}` : ""}`;
  const last = t.legs[t.legs.length - 1];
  return (
    <div className="e-rhead">
      <div className="e-wrap e-rhw">
        <div className="e-rroute" data-x="route">
          <p className="e-rt">{city(l0.from)} ({short(l0.from)}) <span aria-hidden>→</span> {city(last.to)} ({short(last.to)})</p>
          <small>{l0?.date ? dayShort(l0.date) : "Date needed"} · {TRIP_LABEL[t.trip] ?? "One way"} · {t.pax} {t.pax === 1 ? "traveler" : "travelers"}{bags ? ` · ${bagsText(bags) || "no bags"}` : ""}</small>
        </div>
        <details className="e-redit">
          <summary className="e-btn e-ol">Edit</summary>
          <div className="e-reditp"><XBookBox initial={{ trip: t.trip, pax: t.pax, bags: t.bags, category: t.category, legs: t.legs.map((l) => ({ ...l, time: l.time ?? "" })) }} /></div>
        </details>
      </div>
      {strip.length > 1 && (
        <nav className="e-wrap e-rdays" aria-label="Change date">
          {strip.map(({ n, d }) => (
            <Link key={d} href={href(n)} className={n === 0 ? "e-on" : undefined} aria-current={n === 0 ? "date" : undefined}>
              <span>{dayShort(d).replace(/^(\w+), /, "$1 ")}</span><b>{Number.isFinite(low) ? `from ${usd(low)}` : "Request"}</b>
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
  const who = `${t.pax} ${t.pax === 1 ? "traveler" : "travelers"} and ${party} ${party === 1 ? "bag" : "bags"}`;
  const n = fit.classes.length;
  const count = fit.tooBig ? `No single jet carries ${who}` : `${n} ${n === 1 ? "class fits" : "classes fit"} ${who}`;
  const match = fit.tooBig ? "" : fit.longest == null ? "" : fit.fuelStop ? `No business jet flies ${fit.longest.toLocaleString("en-US")} nm nonstop, so the operator plans a fuel stop.`
    : `Every class shown flies ${fit.longest.toLocaleString("en-US")} nm nonstop.`;
  return (
    <div className="e-wrap e-res" id="flights">
      <div className="e-rmain">
        <div className="e-rtop">
          <p className="e-cap">Step 2 · Choose a category</p>
          <h1 data-x="count">{count}</h1>
          <p data-x="match">{match}</p>
          <p className="e-rest"><span className="x-smp">Estimate</span> Operators quote the total.</p>
        </div>
        <div className="e-rlist">
          {FLEET.map((c) => {
            const cat = CATEGORIES.find((k) => k.slug === c)!;
            const s = CLASS_SPECS[c];
            const ok = fit.classes.includes(c);
            const total = ok ? tripEstimate(t.legs, c).total : null;
            return (
              <article key={c} data-cat={c} data-seats={s.maxSeats} data-bags={s.bags} data-range={s.rangeNm} hidden={!ok} className={`e-rc${c === pick ? " e-on" : ""}`}>
                <div className="e-rph"><FitImg src={s.photo ?? "/images/jet-placeholder.svg"} alt={`${cat.short}, ${cat.types[0]}`} frame={16 / 10} loading="lazy" /></div>
                <div className="e-rbd">
                  <span className={`e-rtag${c === rec ? "" : " e-off"}`}>Best fit</span>
                  <h2>{cat.name}</h2>
                  <p className="e-rty">{cat.types.slice(0, 3).join(", ")}</p>
                  <ul className="e-rspec">
                    <li><XI n="users" />{s.maxSeats} seats · {s.bags} bags</li>
                    <li><XI n="ruler" />{s.rangeNm.toLocaleString("en-US")} nm range</li>
                    <li><XI n="clock" />{dur(mins(c))} flight time</li>
                  </ul>
                </div>
                <div className="e-rbuy">
                  <div><b>{total ? usd(total) : "On request"}</b><span>{total ? "est. total, point to point" : "Priced by the operator"}</span></div>
                  <Link className={`e-btn${c === pick ? "" : " e-ol"}`} href={book(c)}>Select</Link>
                </div>
              </article>
            );
          })}
        </div>
        <div className="e-rbig" data-x="toobig" hidden={!fit.tooBig}>
          <p><b>More than one business jet carries this group.</b> The largest jets seat 16 with 18 bags. Request the trip and the desk plans it across more than one aircraft.</p>
          <Link className="e-btn" href={`/book?${tripQuery(t)}`}>Request this trip</Link>
        </div>
        <p className="e-rfoot" data-x="note"><XI n="info" />Passenger details come next. Times are local at {findAirport(t.legs[0].from)?.name ?? t.legs[0].from}, and the operator confirms aircraft, crew and price before you pay.</p>
        {CONCIERGE_SHOWN && <div className="e-cta e-cta-lt e-rbun">
          <div><h2>Need the hotel, car and driver too?</h2><p>Add them to this trip at the next step, or send the whole trip as one bundle request.</p></div>
          <div className="e-acts"><Link className="e-btn e-ol" href="/trip-bundle#request">Trip bundle</Link></div>
        </div>}
      </div>
      <aside className="e-rside" aria-label="What every total includes">
        <div className="e-rbox">
          <p className="e-cap">Every total includes</p>
          <ul className="e-tick">
            <li>Whole jet, crew and positioning</li>
            <li>Point to point pricing for {t.legs.length > 1 ? `all ${t.legs.length} flights` : "your flight"}</li>
            <li>{FET_US}</li>
            <li>No charge until the operator confirms</li>
          </ul>
        </div>
        <div className="e-rbox">
          <p className="e-cap">Members</p>
          <p>Members pay wholesale operator rates and get first access to one ways.</p>
          <Link className="e-lnk" href="/membership">See membership</Link>
        </div>
      </aside>
    </div>
  );
}
