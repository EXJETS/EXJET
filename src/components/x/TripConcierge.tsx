import Link from "next/link";
import { XI } from "./icons";
import { q } from "@/lib/db";
import { BUNDLE, CONCIERGE, CONCIERGE_TOPICS, prefillHref } from "@/lib/concierge";
import { findAirport } from "@/lib/airports";
import type { Leg } from "@/lib/format";

type Req = { ref: string; service: string; details: Record<string, string>; created_at: string };

// One trip holds the flight and everything around it (Dec 23 2026, EXJET: "EXJET is like an OTA
// but for uhnwi"). Each add link opens the request with the city and dates from the flight;
// requests sent from here carry the trip reference and show on this card.
export async function TripConcierge({ tripRef, legs, pax, userId, email }: { tripRef: string; legs: Leg[]; pax: number; userId: string; email: string }) {
  const first = legs[0], last = legs.at(-1);
  const back = legs.length > 1 && last && first && last.to === first.from;
  const arrive = first?.to;
  const prefill = { trip: tripRef, near: arrive ? (findAirport(arrive) ? `${findAirport(arrive)!.city} (${arrive})` : arrive) : undefined, in: first?.date || undefined, out: back ? last?.date || undefined : undefined, pax: String(pax) };
  const reqs = await q<Req>(
    `select ref, service, details, created_at from inquiries
      where details->>'trip' = $1 and (user_id = $2 or lower(email) = lower($3)) order by created_at asc`,
    [tripRef, userId, email]);
  return (
    <div className="card p-5">
      <h2 className="font-semibold">Around this trip</h2>
      <p className="muted mt-1 text-[13px]">Hotel, car and driver, arranged by the same desk. Options come back with the provider&apos;s price and terms.</p>
      <div className="x-tcq">
        <Link href={prefillHref(BUNDLE, prefill)} className="x-tcqb"><XI n={BUNDLE.icon} />Add the full bundle<small>Hotel, car and driver in one request</small><XI n="cr" className="x-i x-ch" /></Link>
        {CONCIERGE.map((c) => <Link key={c.key} href={prefillHref(c, prefill)}><XI n={c.icon} />Add {c.key === "hotels" ? "a hotel" : c.key === "cars" ? "a rental car" : "a chauffeur"}<XI n="cr" className="x-i x-ch" /></Link>)}
      </div>
      {reqs.length > 0 && (
        <ul className="x-tcqr" aria-label="Requests on this trip">
          {reqs.map((r) => <li key={r.ref}><b>{CONCIERGE_TOPICS[r.service] ?? r.service}</b> · {r.ref} · Requested, the desk is arranging options</li>)}
        </ul>
      )}
    </div>
  );
}
