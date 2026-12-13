// Native EXJET trip page: one next step, the accepted jets while quotes come
// in, then a single timeline of flights, cars and stays once booked.
// Price review, signing and payment live in the checkout steps.
import Link from "next/link";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { StagingNote } from "@/components/mkt/Fictional";
import { BackLink, SectionHead, Panel } from "@/components/mkt/ui";
import { QuoteFeed, SORTS, type SortKey } from "@/components/mkt/quotes";
import { formatMoney } from "@/lib/mkt/money";
import { PAYMENT_LABEL } from "@/components/mkt/status";
import { loadTrip } from "./trip-data";
import { NextStepCard, TripTimeline, ExtrasSection, ChangeSection } from "./parts";
import { FlightStatusCard } from "@/components/FlightStatus";
import { parsePhase } from "@/lib/flightdata";

export async function NativeTrip({ tripRef, sp }: { tripRef: string; sp: { ok?: string; err?: string; new?: string; sort?: string; flight?: string } }) {
  const d = await loadTrip(tripRef);
  const { trip, request, b, cards, cmp, status, own, title, subline, heroPhoto, heroPlaceholder, selected, checkout, view } = d;
  const sort = (SORTS.find(([k]) => k === sp.sort)?.[0] ?? "price") as SortKey;
  const base = `/trips/${encodeURIComponent(trip.ref)}`;
  const lastPay = view?.payments.at(-1);
  const confirmed = b?.booking_status === "confirmed" || b?.booking_status === "completed";
  const leg0 = d.legs[0];
  const sched0 = leg0 ? view?.schedule.find((x) => x.seq === leg0.seq) : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-32 pt-2 sm:px-6 lg:pb-16 lg:pt-8">
      <BackLink href="/trips">Trips</BackLink>

      <div className="mt-2 flex items-start gap-4">
        {heroPhoto && b && (
          <div className="relative hidden aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-lg bg-mist sm:block">
            <img src={heroPhoto} alt={selected ? `${selected.aircraft.manufacturer} ${selected.aircraft.model}` : "Private jet"} className="h-full w-full object-cover" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
          <h1 className="mt-2 text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[36px]">{title}</h1>
          {subline && <p className="mt-1.5 text-[15px] text-graphite">{subline}</p>}
        </div>
      </div>

      {sp.new && <div className="mt-4"><Notice tone="ok">Request sent. EXJET reviews it and sends it to verified operators one by one. Each jet that accepts appears here with its quote and photos.</Notice></div>}
      {sp.ok && <div className="mt-4" role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
      {sp.err && <div className="mt-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}

      <NextStepCard d={d} />

      {trip.kind === "charter" && !b && (
        <section aria-labelledby="quotes" id="quotes" className="scroll-mt-20">
          <SectionHead id="quotes-h" title={cards.length ? `${cards.length} jet${cards.length > 1 ? "s" : ""} accepted your trip` : "Accepted jets"} sub={cards.length ? "Tap a jet for photos, schedule, cabin and terms. Every price includes the 4% EXJET fee and the operator's taxes." : undefined} />
          {cards.length === 0 ? (
            <Panel className="py-10 text-center">
              <p className="font-medium">{request?.status === "submitted" ? "EXJET is reviewing your request." : "Waiting for operators to accept."}</p>
              <p className="mx-auto mt-1 max-w-md text-[14px] text-graphite">Each jet appears here once its operator accepts the trip and EXJET checks the quote. No aircraft is shown as available until an operator confirms.</p>
            </Panel>
          ) : own ? <QuoteFeed cards={cards} cmp={cmp} tripRef={trip.ref} sort={sort} /> : <p className="text-[14px] text-graphite">Only the traveler who made this request can pick a jet.</p>}
        </section>
      )}

      <div className={b ? "grid gap-10 lg:grid-cols-[1fr_360px]" : ""}>
        <div className="min-w-0">
          {confirmed && leg0 && (
            <div className="mt-8">
              <FlightStatusCard from={leg0.from.code} to={leg0.to.code} fromCity={leg0.from.city} toCity={leg0.to.city}
                departLocal={sched0?.depart_local ?? leg0.departLocal} arriveLocal={sched0?.arrive_local ?? null} phase={parsePhase(sp.flight)} />
            </div>
          )}
          <SectionHead id="itin" title="Your trip" />
          <div className={b ? "" : "max-w-3xl"}><TripTimeline d={d} /></div>

          {b && own && (
            <section id="extras" aria-labelledby="ex" className="scroll-mt-20">
              <SectionHead id="ex" title="Make it a trip" sub="Stays, events and perks near where you land" />
              <ExtrasSection d={d} />
            </section>
          )}
          {b && own && <div className="mt-9"><ChangeSection d={d} /></div>}
        </div>

        {b && checkout && (
          <aside className="lg:pt-9">
            <div className="rounded-3xl bg-white p-5 ring-1 ring-platinum lg:sticky lg:top-24">
              {heroPhoto && <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg bg-mist sm:hidden lg:block"><img src={heroPhoto} alt="" className="h-full w-full object-cover" /><span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium">{heroPlaceholder ? "Photos on request" : "Representative photo"}</span></div>}
              {selected && <p className="font-semibold">{selected.aircraft.manufacturer} {selected.aircraft.model}</p>}
              {selected && <p className="text-[13px] text-graphite">{selected.aircraft.seats} seats · {selected.carrier.name}</p>}
              <div className="mt-4 flex items-baseline justify-between border-t border-platinum pt-4"><span className="text-[14px] text-graphite">Total</span><span className="text-[20px] font-semibold">{formatMoney(checkout.total_minor, checkout.currency)}</span></div>
              <div className="mt-1 flex items-baseline justify-between text-[14px]"><span className="text-graphite">Payment</span><span>{lastPay ? PAYMENT_LABEL[lastPay.status] ?? lastPay.status : b.signature_status === "signed" ? "Due" : "After signing"}</span></div>
              <div className="mt-1 flex items-baseline justify-between text-[14px]"><span className="text-graphite">Agreement</span><span>{b.signature_status === "signed" ? "Signed" : b.signature_status === "needs_reacceptance" ? "Sign again" : "Not signed"}</span></div>
              {own && <Link href={`${base}/checkout`} className="btn-secondary mt-4 h-11! w-full rounded-lg!">{b.payment_status === "unpaid" ? "Open checkout" : "Price, agreement and payment"}</Link>}
            </div>
          </aside>
        )}
      </div>

      <div className="mt-8 max-w-3xl"><StagingNote /></div>
      <p className="mt-6 text-[12px] text-palladium">Trip {trip.ref}{request ? ` · request ${request.ref}` : ""}{b ? ` · booking ${b.ref}` : ""}</p>
    </div>
  );
}
