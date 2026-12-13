import type { Metadata } from "next";
import Link from "next/link";
import { requireMarketplace, optionalActor } from "@/lib/mkt/web";
import { searchEmptyLegs, myEmptyLegRequests } from "@/lib/mkt/ground";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { ts } from "@/components/mkt/status";
import { Flash } from "@/app/ops/_ui/bits";
import { emptyLegAction } from "@/app/_mkt/traveler-actions";

export const metadata: Metadata = { title: "Empty legs", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EmptyLegs({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; df?: string; dt?: string; seats?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const sp = await searchParams;
  const actor = await optionalActor();
  const seats = Math.max(Number(sp.seats) || 1, 1);
  const legs = await searchEmptyLegs({ fromCode: sp.from?.trim(), toCode: sp.to?.trim(), dateFrom: sp.df, dateTo: sp.dt, seats });
  const mine = actor ? await myEmptyLegRequests(actor) : [];
  const here = `/empty-legs?${new URLSearchParams(Object.entries({ from: sp.from, to: sp.to, df: sp.df, dt: sp.dt, seats: sp.seats }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <div className="wrap max-w-4xl py-8 lg:py-12">
      <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Empty legs</h1>
      <p className="muted mt-1 text-[15px]">One-way repositioning flights at a lower price. Times can move with the operator&apos;s schedule, and a seat is yours only once the operator confirms.</p>
      <div className="mt-4"><StagingNote /></div>
      <div className="mt-4"><Flash sp={sp} /></div>
      <form className="card mt-5 grid gap-3 p-4 sm:grid-cols-6 sm:items-end" role="search">
        <label className="sm:col-span-1"><span className="label">From</span><input name="from" defaultValue={sp.from} className="field" placeholder="City or code" /></label>
        <label className="sm:col-span-1"><span className="label">To</span><input name="to" defaultValue={sp.to} className="field" placeholder="Any" /></label>
        <label><span className="label">Earliest</span><input type="date" name="df" defaultValue={sp.df} className="field" /></label>
        <label><span className="label">Latest</span><input type="date" name="dt" defaultValue={sp.dt} className="field" /></label>
        <label><span className="label">Seats</span><input type="number" min={1} max={19} name="seats" defaultValue={seats} className="field" /></label>
        <button className="btn-primary">Search</button>
      </form>
      <ul className="mt-6 space-y-3">
        {legs.length === 0 && <li className="muted text-[14px]">No open empty legs match. Expired listings are never shown.</li>}
        {legs.map((e) => (
          <li key={e.ref} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[18px] font-semibold">{e.from_code} → {e.to_code}</p>
                <p className="text-[13px] text-graphite">{e.from_city} to {e.to_city} · {e.model} ({e.category}) · up to {e.seats} seats{e.fictional ? " · fictional staging listing" : ""}</p>
                <p className="mt-1 text-[13px]">Departs between {ts(e.window_start, 10)} and {ts(e.window_end, 10)}. Listing expires {ts(e.expires_at)} UTC.</p>
                {e.restrictions && <p className="mt-1 text-[13px] text-graphite">Conditions: {e.restrictions}</p>}
              </div>
              <div className="text-right"><p className="text-[20px] font-semibold">{formatMoney(e.price_minor, e.currency)}</p><p className="text-[12px] text-graphite">whole aircraft, before fee and taxes</p></div>
            </div>
            {actor ? (
              <form action={emptyLegAction} className="mt-3 flex items-end gap-2"><input type="hidden" name="back" value={here} /><input type="hidden" name="ref" value={e.ref} />
                <label className="text-[13px]"><span className="label">Passengers</span><input type="number" name="passengers" min={1} max={e.seats} defaultValue={Math.min(seats, e.seats)} className="field w-24" /></label>
                <button className="btn-secondary btn-sm">Request this flight</button></form>
            ) : <Link href={`/login?next=${encodeURIComponent(here)}`} className="link mt-3 inline-block text-[14px]">Sign in to request</Link>}
          </li>
        ))}
      </ul>
      {mine.length > 0 && (
        <section className="mt-8"><h2 className="h3 mb-2">Your requests</h2>
          <ul className="space-y-1 text-[14px]">{mine.map((r) => <li key={r.ref}>{r.ref} for {r.leg_ref} · {r.passengers} passengers · <StatusPill tone={r.status === "operator_confirmed" ? "ok" : r.status === "requested" ? "neutral" : "warn"}>{r.status === "operator_confirmed" ? "Operator confirmed" : r.status === "requested" ? "Waiting for the operator" : r.status}</StatusPill></li>)}</ul>
        </section>
      )}
    </div>
  );
}
