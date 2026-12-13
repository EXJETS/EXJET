import type { Metadata } from "next";
import Link from "next/link";
import { requireMarketplace, optionalActor } from "@/lib/mkt/web";
import { searchEmptyLegs, myEmptyLegRequests } from "@/lib/mkt/ground";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { Flash } from "@/app/ops/_ui/bits";
import { AppPage, PageTitle, SectionHead, PhotoCard, makerPhoto, JET_PLACEHOLDER, dayLabel } from "@/components/mkt/ui";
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
    <AppPage>
      <PageTitle title="Empty legs" sub="One way repositioning flights at a lower price. Yours once the operator confirms." />
      <div className="mt-3"><StagingNote /></div>
      <div className="mt-3"><Flash sp={sp} /></div>
      <form className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-mist p-4 sm:grid-cols-5 sm:items-end" role="search">
        <label><span className="label">From</span><input name="from" defaultValue={sp.from} className="field" placeholder="City or code" /></label>
        <label><span className="label">To</span><input name="to" defaultValue={sp.to} className="field" placeholder="Anywhere" /></label>
        <label><span className="label">Earliest</span><input type="date" name="df" defaultValue={sp.df} className="field" /></label>
        <label><span className="label">Latest</span><input type="date" name="dt" defaultValue={sp.dt} className="field" /></label>
        <label className="col-span-2 sm:col-span-1"><span className="label">Seats</span><input type="number" inputMode="numeric" min={1} max={19} name="seats" defaultValue={seats} className="field" /></label>
        <button className="btn-primary col-span-2 h-12! rounded-xl! sm:col-span-5">Search</button>
      </form>
      {mine.length > 0 && (
        <section>
          <SectionHead title="Your requests" />
          <ul className="space-y-2">{mine.map((r) => (
            <li key={r.ref} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-platinum text-[14px]">
              <span className="min-w-0"><span className="block font-medium">Flight {r.leg_ref}</span><span className="text-graphite">{r.passengers} passengers</span></span>
              <StatusPill tone={r.status === "operator_confirmed" ? "ok" : r.status === "requested" ? "neutral" : "warn"}>{r.status === "operator_confirmed" ? "Confirmed" : r.status === "requested" ? "Waiting" : r.status}</StatusPill>
            </li>))}</ul>
        </section>
      )}
      <SectionHead title={`${legs.length} flight${legs.length === 1 ? "" : "s"}`} sub="Whole aircraft prices, before the fee and taxes." />
      <ul className="space-y-8">
        {legs.length === 0 && <li className="text-[14px] text-graphite">No open empty legs match. Expired listings are never shown.</li>}
        {legs.map((e) => (
          <li key={e.ref}>
            <PhotoCard
              photo={makerPhoto(e.model, null, e.category) ?? JET_PLACEHOLDER} alt={e.model} representative
              badge={<span className="rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-medium text-ink shadow-sm">{e.seats} seats</span>}
              title={`${e.from_city} to ${e.to_city}`}
              sub={`${e.model} · ${dayLabel(e.window_start)} to ${dayLabel(e.window_end)}`}
              price={formatMoney(e.price_minor, e.currency)} priceNote="whole aircraft"
            >
              {e.restrictions && <p className="mt-1 text-[13px] text-graphite">{e.restrictions}</p>}
              {actor ? (
                <form action={emptyLegAction} className="mt-3 grid grid-cols-[96px_1fr] items-end gap-2"><input type="hidden" name="back" value={here} /><input type="hidden" name="ref" value={e.ref} />
                  <label><span className="label">Passengers</span><input type="number" inputMode="numeric" name="passengers" min={1} max={e.seats} defaultValue={Math.min(seats, e.seats)} className="field" /></label>
                  <button className="btn-primary h-12! rounded-xl!">Request this flight</button></form>
              ) : <Link href={`/login?next=${encodeURIComponent(here)}`} className="btn-secondary mt-3 h-11! w-full rounded-xl!">Sign in to request</Link>}
            </PhotoCard>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-[13px] text-graphite">Times can move with the operator&apos;s schedule.</p>
    </AppPage>
  );
}
