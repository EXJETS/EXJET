import Link from "next/link";
import { SAMPLE_LEGS, type SampleLeg } from "@/content/empty-legs";
import { routes } from "@/content/routes";
import { CLASS_SPECS, tripEstimate, usd } from "@/lib/pricing";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { FitImg } from "@/components/FitImg";
import { XI } from "./icons";
import { usToday } from "@/lib/today";

const short = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
const plusDays = (n: number) => { const d = new Date(`${usToday()}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dayShort = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Sample whole aircraft fare for a one way, from EXJET's published class rates. */
export function oneWayFare(l: SampleLeg) {
  const t = tripEstimate([{ from: l.from, to: l.to }], l.category).total;
  return t ? Math.round((t * 0.7) / 100) * 100 : null;
}

/** Confirmed one way as a boarding pass card. */
export function OneWayPost({ l, cta = false }: { l: SampleLeg; cta?: boolean }) {
  const date = plusDays(l.inDays);
  const fare = oneWayFare(l);
  return (
    <div className="x-post">
      <div className="x-cap"><span>Confirmed one way</span><span>{dayShort(date)}</span></div>
      <div>
        <div className="x-rt"><span className="x-c">{short(l.from)}</span><span className="x-ln"><XI n="plane" /></span><span className="x-c">{short(l.to)}</span></div>
        <div className="x-rtc"><span>{l.fromCity}</span><span>{l.toCity}</span></div>
      </div>
      <div className="x-ledger">
        <div><small>Date</small><b>{dayShort(date)}</b></div>
        <div><small>Aircraft</small><b>{l.type}</b></div>
        <div><small>Seats</small><b>{l.seats}</b></div>
        <div><small>Price</small><b>{fare ? usd(fare) : "Request"}</b></div>
      </div>
      {cta && <Link href={`/empty-legs?leg=${l.ref}#request`} className="x-btn x-lt">Request this flight</Link>}
    </div>
  );
}

export function OneWayRail({ n = 3 }: { n?: number }) {
  return <div className="x-rail">{SAMPLE_LEGS.slice(0, n).map((l) => <OneWayPost key={l.ref} l={l} />)}</div>;
}

/** Popular routes from Dallas, each opening search for that route a week out. */
export function RouteRows({ n = 6 }: { n?: number }) {
  const dallas = routes.filter((r) => /dallas/i.test(r.from.city));
  const list = (dallas.length >= 3 ? dallas : routes).slice(0, n);
  const date = plusDays(7);
  return (
    <div className="x-routes">
      {list.map((r) => {
        const est = tripEstimate([{ from: r.from.code, to: r.to.code }], "midsize");
        const q = new URLSearchParams({ trip: "one_way", pax: "4", legs: JSON.stringify([{ from: r.from.code, to: r.to.code, date, time: "" }]) });
        return (
          <Link key={r.slug} href={`/search?${q}`} className="x-rrow">
            <span className="x-p"><span className="x-pill">{short(r.from.code)}</span><XI n="plane" /><span className="x-pill">{short(r.to.code)}</span></span>
            <span className="x-m"><b>{r.to.city}</b>{r.flightTime.replace(/^about /, "")} nonstop</span>
            <span className="x-f">from<b className="x-num">{est.total ? usd(est.total) : "Request"}</b></span>
          </Link>
        );
      })}
    </div>
  );
}

export const TRAVEL_INFO: [string, string, string, string][] = [
  ["/help#bags", "lug", "Bags", "Hold space by aircraft"],
  ["/help#fbos", "pin", "FBOs", "Private terminals, no lines"],
  ["/help#pets", "paw", "Pets", "In the cabin with you"],
  ["/help#id", "shield", "Safety", "Part 135 operators, vetted crews"],
];

export function TravelInfo() {
  return <div className="x-info">{TRAVEL_INFO.map(([h, i, b, s]) => <Link key={b} href={h}><XI n={i} /><b>{b}</b><span>{s}</span></Link>)}</div>;
}

export function Services() {
  return (
    <div className="x-svc x-s4">
      <Link href="/" className="x-sv"><span className="x-ic"><XI n="plane" /></span><h3>Jet charter</h3><p>The whole aircraft. Your schedule, any airport.</p></Link>
      <Link href="/empty-legs" className="x-sv"><span className="x-ic"><XI n="tko" /></span><h3>Confirmed one ways</h3><p>Set departures. Firm prices.</p></Link>
      <Link href="/membership" className="x-sv"><span className="x-ic"><XI n="gem" /></span><h3>Membership</h3><p>$35,000 for 3 years, paid up front. Wholesale rates, one ways, aircraft intelligence.</p></Link>
      <Link href="/jets-for-sale" className="x-sv"><span className="x-ic"><XI n="swap" /></span><h3>Aircraft sales &amp; acquisitions</h3><p>Private sales and searches. $150,000 or 2%, whichever is greater.</p></Link>
    </div>
  );
}

export function SecHead({ cap, title, href, label = "All" }: { cap: string; title: string; href?: string; label?: string }) {
  return (
    <div className="x-sh"><div><div className="x-cap">{cap}</div><h2>{title}</h2></div>
      {href && <Link href={href} className="x-lnk">{label}<XI n="cr" style={{ width: 16, height: 16 }} /></Link>}</div>
  );
}

/** The five charter classes EXJET sells, smallest first. */
export const FLEET: CategorySlug[] = ["light", "midsize", "super-midsize", "heavy", "ultra-long-range"];

/** One aircraft class: photo, types, seats, range and hourly rate. */
export function FleetCard({ c, book = false }: { c: CategorySlug; book?: boolean }) {
  const cat = CATEGORIES.find((k) => k.slug === c)!;
  const s = CLASS_SPECS[c];
  const body = (<>
    <div className="x-airp"><FitImg src={s.photo ?? "/images/jet-placeholder.svg"} alt={`${cat.short}, ${cat.types[0]}`} frame={16 / 10} loading="lazy" /></div>
    <div className="x-airb">
      <div className="x-airh"><h2>{cat.name}</h2><span>{cat.types.slice(0, 3).join(" · ")}</span></div>
      <ul className="x-airs">
        <li><XI n="users" />{s.maxSeats} seats</li>
        <li><XI n="ruler" />{s.rangeNm.toLocaleString("en-US")} nm</li>
        <li><XI n="lug" />{s.bags} bags</li>
      </ul>
      <div className="x-airf">
        <div><b>{s.ratePerHour ? usd(s.ratePerHour) : "On request"}</b><span>{s.ratePerHour ? "An hour, whole aircraft" : "Priced per trip"}</span></div>
        {book ? <Link className="x-btn" href={`/book?category=${c}`}>Charter</Link> : <XI n="cr" />}
      </div>
    </div>
  </>);
  if (book) return <article id={c} className="x-airc">{body}</article>;
  return <Link href={`/fleet#${c}`} className="x-airc x-airl">{body}</Link>;
}

export function FleetRail() {
  return <div className="x-rail x-c5 x-fleet">{FLEET.map((c) => <FleetCard key={c} c={c} />)}</div>;
}

/** How a charter works, in three steps. */
// The four charter steps of the website wireframe (Dec 20 2026).
export const CHARTER_STEPS: [string, string, string][] = [
  ["search", "Search", "Route, date, wheels up time and passengers."],
  ["grid", "Category", "Pick the cabin size. One total price estimate each."],
  ["users", "Passengers", "Lead passenger, bags, pets and notes."],
  ["mail", "RFQ submitted", "Part 135 operators quote specific aircraft. You choose."],
];

export function HowCharter() {
  return (
    <ol className="x-how x-h4">
      {CHARTER_STEPS.map(([i, h, p], n) => <li key={h}><span className="x-ic"><XI n={i} /></span><small>{String(n + 1).padStart(2, "0")}</small><h3>{h}</h3><p>{p}</p></li>)}
    </ol>
  );
}
