import Link from "next/link";
import type { RouteInfo } from "@/content/routes";
import { fromPrice, className } from "@/lib/destinations";
import { usd } from "@/lib/pricing";
import { XI } from "./icons";

// Popular routes, Dec 23 2026 ("fix the popular routes wire frame and design"): one card for every
// place a route is listed (home, service pages, /routes, city pages, a route's "More routes"), laid
// out like a boarding pass: codes and cities either side of a flight line, then time and the one
// way estimate from the shared class rates. Every card opens the route's own page.
const iata = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);
const hm = (t: string) => t.replace(/^about /, "");

export function RouteCard({ r }: { r: RouteInfo }) {
  const p = fromPrice(r.from.code, r.to.code);
  return (
    <Link href={`/routes/${r.slug}`} className="x-rp" aria-label={`${r.from.city} to ${r.to.city}${p.total ? `, one way from ${usd(p.total)}` : ""}`}>
      <span className="x-rp-ends">
        <span className="x-rp-end"><b>{iata(r.from.code)}</b><em>{r.from.city}</em></span>
        <span className="x-rp-line" aria-hidden><i /><XI n="plane" /><i /></span>
        <span className="x-rp-end x-to"><b>{iata(r.to.code)}</b><em>{r.to.city}</em></span>
      </span>
      <span className="x-rp-foot">
        <span className="x-rp-meta x-num">{hm(r.flightTime)} · {r.distanceNm.toLocaleString()} nm</span>
        <span className="x-rp-price">{p.total ? <><small>From</small><b className="x-num">{usd(p.total)}</b><small>{className(p.cls)}</small></> : <b>Quote</b>}</span>
      </span>
    </Link>
  );
}

export function RouteGrid({ list }: { list: RouteInfo[] }) {
  return <div className="x-rpg">{list.map((r) => <RouteCard key={r.slug} r={r} />)}</div>;
}
