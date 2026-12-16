import type { Metadata } from "next";
import Link from "next/link";
import { optionalActor } from "@/lib/mkt/web";
import { marketplaceEnabled } from "@/lib/mkt/core";
import { ServiceBrief } from "@/components/ServiceBrief";
import { searchEmptyLegs, myEmptyLegRequests } from "@/lib/mkt/ground";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { Flash } from "@/app/ops/_ui/bits";
import { AppPage, PageTitle, SectionHead, PhotoCard, makerPhoto, JET_PLACEHOLDER, dayLabel } from "@/components/mkt/ui";
import { emptyLegAction } from "@/app/_mkt/traveler-actions";
import { EmptyLegBoard, legWindow } from "@/components/EmptyLegBoard";
import { getSampleLeg } from "@/content/empty-legs";

export const metadata: Metadata = { title: "Confirmed One Way Private Jet Flights", description: "Confirmed one way private jet flights: point to point, whole aircraft, the operator named and the flight confirmed before you pay.", alternates: { canonical: "/empty-legs" } };
export const dynamic = "force-dynamic";

export default async function EmptyLegs({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; df?: string; dt?: string; seats?: string; ok?: string; err?: string; leg?: string }> }) {
  // Public site: register for empty legs. Staging marketplace: the live board below.
  const sp = await searchParams;
  if (!marketplaceEnabled()) return <PublicEmptyLegs leg={sp.leg} />;
  const actor = await optionalActor();
  const seats = Math.max(Number(sp.seats) || 1, 1);
  const legs = await searchEmptyLegs({ fromCode: sp.from?.trim(), toCode: sp.to?.trim(), dateFrom: sp.df, dateTo: sp.dt, seats });
  const mine = actor ? await myEmptyLegRequests(actor) : [];
  const here = `/empty-legs?${new URLSearchParams(Object.entries({ from: sp.from, to: sp.to, df: sp.df, dt: sp.dt, seats: sp.seats }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <AppPage>
      <PageTitle title="Confirmed one ways" sub="Point to point. Whole aircraft. Confirmed by the operator." />
      <div className="mt-3"><StagingNote /></div>
      <div className="mt-3"><Flash sp={sp} /></div>
      <form className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-mist p-4 sm:grid-cols-5 sm:items-end" role="search">
        <label><span className="label">From</span><input name="from" defaultValue={sp.from} className="field" placeholder="City or code" /></label>
        <label><span className="label">To</span><input name="to" defaultValue={sp.to} className="field" placeholder="Anywhere" /></label>
        <label><span className="label">Earliest</span><input type="date" name="df" defaultValue={sp.df} className="field" /></label>
        <label><span className="label">Latest</span><input type="date" name="dt" defaultValue={sp.dt} className="field" /></label>
        <label className="col-span-2 sm:col-span-1"><span className="label">Seats</span><input type="number" inputMode="numeric" min={1} max={19} name="seats" defaultValue={seats} className="field" /></label>
        <button className="btn-primary col-span-2 h-12! rounded-lg! sm:col-span-5">Search</button>
      </form>
      {mine.length > 0 && (
        <section>
          <SectionHead title="Your requests" />
          <ul className="space-y-2">{mine.map((r) => (
            <li key={r.ref} className="flex items-center justify-between gap-3 rounded-lg bg-white px-4 py-3 ring-1 ring-line text-[14px]">
              <span className="min-w-0"><span className="block font-medium">Flight {r.leg_ref}</span><span className="text-graphite">{r.passengers} passengers</span></span>
              <StatusPill tone={r.status === "operator_confirmed" ? "ok" : r.status === "requested" ? "neutral" : "warn"}>{r.status === "operator_confirmed" ? "Confirmed" : r.status === "requested" ? "Waiting" : r.status}</StatusPill>
            </li>))}</ul>
        </section>
      )}
      <SectionHead title={`${legs.length} flight${legs.length === 1 ? "" : "s"}`} sub="Whole aircraft, before fee and taxes." />
      <ul className="space-y-8">
        {legs.length === 0 && <li className="text-[14px] text-graphite">No open flights match.</li>}
        {legs.map((e) => (
          <li key={e.ref}>
            <PhotoCard
              photo={makerPhoto(e.model, null, e.category) ?? JET_PLACEHOLDER} alt={e.model} representative
              badge={<span className="rounded-sm bg-white/95 px-2.5 py-1 text-[12px] font-medium text-ink shadow-sm">{e.seats} seats</span>}
              title={`${e.from_city} to ${e.to_city}`}
              sub={`${e.model} · ${dayLabel(e.window_start)} to ${dayLabel(e.window_end)}`}
              price={formatMoney(e.price_minor, e.currency)} priceNote="whole aircraft"
            >
              {e.restrictions && <p className="mt-1 text-[13px] text-graphite">{e.restrictions}</p>}
              {actor ? (
                <form action={emptyLegAction} className="mt-3 grid grid-cols-[96px_1fr] items-end gap-2"><input type="hidden" name="back" value={here} /><input type="hidden" name="ref" value={e.ref} />
                  <label><span className="label">Passengers</span><input type="number" inputMode="numeric" name="passengers" min={1} max={e.seats} defaultValue={Math.min(seats, e.seats)} className="field" /></label>
                  <button className="btn-primary h-12! rounded-lg!">Request this flight</button></form>
              ) : <Link href={`/login?next=${encodeURIComponent(here)}`} className="btn-secondary mt-3 h-11! w-full rounded-lg!">Sign in to request</Link>}
            </PhotoCard>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-[13px] text-graphite">Times follow the operator&apos;s schedule.</p>
    </AppPage>
  );
}

function PublicEmptyLegs({ leg }: { leg?: string }) {
  const l = getSampleLeg(leg);
  return (
    <ServiceBrief board={<EmptyLegBoard />} hidden={l ? { leg: `${l.ref} ${l.from} to ${l.to}, ${l.maker} ${l.type}` } : undefined}
      selected={l ? <><span className="font-medium">{l.ref}</span> · {l.from} to {l.to} · {l.maker} {l.type} · {legWindow(l)}</> : undefined} guide={{ href: "/insights/empty-leg-flights-explained", title: "How confirmed one ways work" }} serviceType="One way private jet flights" k="empty-legs" headline="Confirmed one ways" topic="empty-legs" inbox="charter@exjet.com" submitLabel={l ? "Request this flight" : "Register your routes"}
      facts={[
        { title: "Fixed route and date", body: "One way, on the operator's schedule." },
        { title: "Operator named", body: "Shown on every flight before you request." },
        { title: "Confirmed before you pay", body: "The operator confirms the flight first." },
      ]}
      // A chosen leg only needs the seat count (contact comes from the form itself);
      // the alert sign up asks for routes and class.
      fields={l ? [
        { name: "passengers", label: "Passengers", type: "number" },
      ] : [
        { name: "routes", label: "Usual routes" },
        { name: "aircraft_class", label: "Aircraft class", type: "select", options: ["Any", "Light", "Midsize", "Super midsize", "Heavy", "Ultra long range"] },
        { name: "passengers", label: "Passengers", type: "number" },
      ]} />
  );
}
