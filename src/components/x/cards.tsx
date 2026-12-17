import Link from "next/link";
import { SAMPLE_LEGS, type SampleLeg } from "@/content/empty-legs";
import { routes } from "@/content/routes";
import { tripEstimate, usd } from "@/lib/pricing";
import { XI } from "./icons";

const short = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
const plusDays = (n: number) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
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
  ["/help#id", "shield", "ID and safety", "What to bring, who flies you"],
];

export function TravelInfo() {
  return <div className="x-info">{TRAVEL_INFO.map(([h, i, b, s]) => <Link key={b} href={h}><XI n={i} /><b>{b}</b><span>{s}</span></Link>)}</div>;
}

export function Services() {
  return (
    <div className="x-svc x-s3">
      <Link href="/search" className="x-sv"><span className="x-ic"><XI n="plane" /></span><h3>Jet charter</h3><p>The whole cabin, any route, booked like a flight.</p></Link>
      <Link href="/empty-legs" className="x-sv"><span className="x-ic"><XI n="tko" /></span><h3>Confirmed one ways</h3><p>Set departures. Firm prices.</p></Link>
      <Link href="/membership" className="x-sv"><span className="x-ic"><XI n="gem" /></span><h3>Membership</h3><p>$75,000 a year. Rates held, priority aircraft.</p></Link>
    </div>
  );
}

export function SecHead({ cap, title, href, label = "All" }: { cap: string; title: string; href?: string; label?: string }) {
  return (
    <div className="x-sh"><div><div className="x-cap">{cap}</div><h2>{title}</h2></div>
      {href && <Link href={href} className="x-lnk">{label}<XI n="cr" style={{ width: 16, height: 16 }} /></Link>}</div>
  );
}
