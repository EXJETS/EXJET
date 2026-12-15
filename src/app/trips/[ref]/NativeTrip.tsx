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
import { BookingSteps } from "@/components/BookingSteps";
import { RouteHero } from "@/components/Iata";
import { localDateTime } from "@/components/mkt/status";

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
      {trip.kind === "charter" && <div className="mb-5 mt-3"><BookingSteps at={confirmed ? 6 : b ? 5 : cards.length ? 4 : 3} /></div>}

      <div className="mt-2 flex items-start gap-4">
        {heroPhoto && b && (
          <div className="relative hidden aspect-[4/3] w-40 shrink-0 overflow-hidden bg-mist sm:block">
            <img src={heroPhoto} alt={selected ? `${selected.aircraft.manufacturer} ${selected.aircraft.model}` : "Private jet"} className="h-full w-full object-cover" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
          <h1 className="h2 mt-3">{title}</h1>
          {subline && <p className="mt-1.5 text-[15px] text-graphite">{subline}</p>}
        </div>
      </div>

      {sp.new && <div className="mt-4"><Notice tone="ok">Request sent. Quotes appear here as operators accept.</Notice></div>}
      {sp.ok && <div className="mt-4" role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
      {sp.err && <div className="mt-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}

      {/* Paid and confirmed: the booking confirmation, laid out like an airline e-ticket. */}
      {b && confirmed && leg0 && <Confirmation d={d} />}

      <NextStepCard d={d} />

      {trip.kind === "charter" && !b && (
        <section aria-labelledby="quotes" id="quotes" className="scroll-mt-20">
          <SectionHead id="quotes-h" title={cards.length ? `${cards.length} jet${cards.length > 1 ? "s" : ""} accepted your trip` : "Accepted jets"} sub={cards.length ? "Tap a jet for photos, schedule, cabin and terms. Every price includes the 4% EXJET fee and the operator's taxes." : undefined} />
          {cards.length === 0 ? (
            <Panel className="py-10 text-center">
              <p className="font-medium">{request?.status === "submitted" ? "EXJET is reviewing your request." : "Waiting for operators to accept."}</p>
              <p className="mx-auto mt-1 max-w-md text-[14px] text-graphite">Aircraft appear here once an operator confirms.</p>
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
            <div className="border border-line bg-white p-5 lg:sticky lg:top-28">
              <p className="doc-title mb-4 text-[10px] text-navy">Charter quote</p>
              {heroPhoto && <div className="relative mb-4 aspect-[16/10] overflow-hidden bg-mist sm:hidden lg:block"><img src={heroPhoto} alt="" className="h-full w-full object-cover" /><span className="absolute bottom-2 left-2 rounded-sm bg-white/90 px-2 py-0.5 text-[10px] font-medium">{heroPlaceholder ? "Photos on request" : "Representative photo"}</span></div>}
              {selected && <p className="font-semibold">{selected.aircraft.manufacturer} {selected.aircraft.model}</p>}
              {selected && <p className="text-[13px] text-graphite">{selected.aircraft.seats} seats · {selected.carrier.name}</p>}
              <div className="rule-key mt-4 flex items-baseline justify-between pt-4"><span className="caption">Total</span><span className="text-[20px] font-medium text-navy num">{formatMoney(checkout.total_minor, checkout.currency)}</span></div>
              <div className="mt-1 flex items-baseline justify-between text-[14px]"><span className="text-graphite">Payment</span><span>{lastPay ? PAYMENT_LABEL[lastPay.status] ?? lastPay.status : b.signature_status === "signed" ? "Due" : "After signing"}</span></div>
              <div className="mt-1 flex items-baseline justify-between text-[14px]"><span className="text-graphite">Agreement</span><span>{b.signature_status === "signed" ? "Signed" : b.signature_status === "needs_reacceptance" ? "Sign again" : "Not signed"}</span></div>
              {own && <Link href={`${base}/checkout`} className="btn-secondary mt-4 w-full">{b.payment_status === "unpaid" ? "Open checkout" : "Price, agreement and payment"}</Link>}
            </div>
          </aside>
        )}
      </div>

      <div className="mt-8 max-w-3xl"><StagingNote /></div>
      <p className="mt-6 text-[12px] text-palladium">Trip {trip.ref}{request ? ` · request ${request.ref}` : ""}{b ? ` · booking ${b.ref}` : ""}</p>
    </div>
  );
}

type Data = Awaited<ReturnType<typeof loadTrip>>;

/** Booking confirmation as an e-ticket: the reference, the route, the flight facts and
 *  the passengers named at checkout. Dates of birth stay off the screen. */
function Confirmation({ d }: { d: Data }) {
  const { b, legs, selected, view } = d;
  if (!b) return null;
  const names = (view?.manifest?.passengers ?? []).map((p) => p.split(" · ")[0]);
  return (
    <section aria-label="Booking confirmation" className="mt-6 bg-navy p-6 text-white sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="doc-title text-[10px] text-silver">Booking confirmation</p><p className="caption-light mt-5">Booking reference</p><p className="code-wide mt-2 text-[22px] lg:text-[26px]">{b.ref}</p></div>
        <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white"><span className="live-dot" aria-hidden /> Confirmed</span>
      </div>
      <div className="mt-8 space-y-6">
        {legs.map((l) => {
          const dt = localDateTime(l.departLocal);
          return (
            <div key={l.seq} className="border-t border-white/15 pt-6">
              <RouteHero light size="lg" from={l.from.code} to={l.to.code} fromCity={l.from.city} toCity={l.to.city} />
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                {([["Date", dt?.date ?? ""], ["Departs", dt?.time ? `${dt.time} local` : "To confirm"], ["Aircraft", selected ? `${selected.aircraft.manufacturer} ${selected.aircraft.model}` : "Confirmed jet"], ["Operator", selected?.carrier.name ?? "Named in agreement"]] as const).map(([c, v]) => (
                  <div key={c} className="min-w-0"><dt className="caption-light">{c}</dt><dd className="mt-2 truncate text-[14px]">{v}</dd></div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
      {names.length > 0 && (
        <div className="mt-8 border-t border-white/15 pt-6">
          <p className="caption-light">Passengers</p>
          <ol className="mt-3 grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2">{names.map((n, i) => <li key={i} className="flex gap-3"><span className="w-5 text-silver num">{i + 1}</span>{n}</li>)}</ol>
        </div>
      )}
      <p className="mt-8 text-[12px] text-silver">Bring the government photo ID each name was booked under. A passport on international flights.</p>
    </section>
  );
}
