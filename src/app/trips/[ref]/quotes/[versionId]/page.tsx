import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ShieldCheck, CalendarClock, Check } from "@/components/icons";
import { requireMarketplace } from "@/lib/mkt/web";
import { formatMoney } from "@/lib/mkt/money";
import { dateTime } from "@/lib/format";
import { localDateTime } from "@/components/mkt/status";
import { Rows } from "@/components/mkt/ui";
import { StagingNote } from "@/components/mkt/Fictional";
import { Notice } from "@/components/Section";
import { FloorPlan, QuoteBadges, QuoteFacts, TERM_LABEL, jetName, quotePhotos, flightMinutes, hm } from "@/components/mkt/quotes";
import { BookingSteps } from "@/components/BookingSteps";
import { JetArt } from "@/components/JetArt";
import { FitImg } from "@/components/FitImg";
import type { CategorySlug } from "@/lib/catalog";
import { loadTrip } from "../../trip-data";
import { selectOfferAction } from "../../native-actions";

export const metadata: Metadata = { title: "Jet details", robots: { index: false } };
export const dynamic = "force-dynamic";

const utc = (s: string) => dateTime(s);

export default async function QuoteDetail({ params, searchParams }: { params: Promise<{ ref: string; versionId: string }>; searchParams: Promise<{ err?: string }> }) {
  requireMarketplace();
  const { ref, versionId } = await params;
  const sp = await searchParams;
  const d = await loadTrip(ref, `/trips/${ref}/quotes/${versionId}`);
  const c = d.cards.find((x) => x.versionId === versionId);
  if (!c) notFound();
  const base = `/trips/${encodeURIComponent(d.trip.ref)}`;
  const photos = quotePhotos(c);
  const chosen = d.b?.offer_version_id === c.versionId;
  const canSelect = d.own && !d.b && !c.expired;
  const mins = flightMinutes(c);
  const price = formatMoney(c.totalMinor, c.currency);
  // No operator photos yet: one class drawing, not a grid of empty tiles.
  const noPhotos = photos.every((p) => p.placeholder);
  const art = (
    <div className="grid h-full w-full place-items-center bg-mist px-8">
      <JetArt category={c.aircraft.category as CategorySlug} type={c.aircraft.model} className="h-full max-h-56 w-full max-w-[520px]" label={jetName(c)} />
    </div>
  );

  const action = chosen ? (
    <Link href={`${base}/checkout`} className="btn-primary h-12! w-full rounded-lg! text-[16px]!">Continue checkout</Link>
  ) : canSelect ? (
    <form action={selectOfferAction} className="w-full">
      <input type="hidden" name="tripRef" value={d.trip.ref} /><input type="hidden" name="versionId" value={c.versionId} />
      <button className="btn-primary h-12! w-full rounded-lg! text-[16px]!">Select this jet</button>
    </form>
  ) : null;

  return (
    <div className="pb-32 lg:pb-16">
      {/* Phone: edge to edge photo strip with an overlaid back button */}
      <div className="relative lg:hidden">
        {noPhotos ? <div className="aspect-[16/9]">{art}</div> : (
        <ul className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" aria-label="Photos">
          {photos.map((p, i) => (
            <li key={i} className="relative aspect-[4/3] w-full shrink-0 snap-start bg-mist">
              <FitImg src={p.url} alt={p.alt} frame={4 / 3} loading={i ? "lazy" : "eager"} />
              <span className="absolute bottom-3 right-3 rounded-sm bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white">{i + 1} / {photos.length}</span>
            </li>
          ))}
        </ul>
        )}
        <Link href={`${base}#quotes`} aria-label="Back to quotes" className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/95 shadow-md"><ChevronLeft size={20} aria-hidden /></Link>
        <div className="absolute right-4 top-4"><QuoteBadges card={c} cmp={d.cmp} overlay /></div>
        {photos[0]?.representative && <span className="absolute bottom-3 left-4 rounded-sm bg-white/90 px-2.5 py-1 text-[11px] font-medium text-charcoal">{photos[0].placeholder ? "Photos on request" : "Representative photos"}</span>}
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="pt-4 lg:pt-6"><BookingSteps at={4} sub="Jet details" /></div>
        <div className="hidden pt-4 lg:block">
          <Link href={`${base}#quotes`} className="-ml-2 inline-flex h-10 items-center gap-1 rounded-sm px-2 text-[15px] font-medium text-charcoal hover:bg-mist"><ChevronLeft size={20} aria-hidden /> All quotes for {d.title}</Link>
        </div>

        <div className="mt-5 lg:mt-3 lg:flex lg:items-end lg:justify-between lg:gap-6">
          <div className="min-w-0">
            <h1 className="text-[21px] leading-[1.2] lg:text-[25px] font-semibold tracking-[-0.01em]">{jetName(c)}</h1>
            <p className="mt-1.5 text-[15px] text-graphite">{c.aircraft.year ? `${c.aircraft.year} · ` : ""}{c.aircraft.category.replace(/-/g, " ")} · operated by {c.carrier.name}</p>
          </div>
          <div className="mt-2 hidden lg:block"><QuoteBadges card={c} cmp={d.cmp} /></div>
        </div>

        {/* Desktop photo grid */}
        {noPhotos ? (
          <div className="relative mt-5 hidden h-[360px] overflow-hidden rounded-2xl lg:block">
            {art}
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-charcoal">Photos on request</span>
          </div>
        ) : (
        <div className="mt-5 hidden h-[440px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl lg:grid">
          {[0, 1, 2, 3, 4].map((i) => {
            const p = photos[i];
            return (
              <div key={i} className={`relative bg-mist ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                {p ? <FitImg src={p.url} alt={p.alt} frame={i === 0 ? 1 : 4 / 3} /> : <div className="grid h-full place-items-center bg-mist text-[12px] text-palladium">{i === 1 ? "Cabin photo on request" : i === 2 ? "Galley" : i === 3 ? "Seating" : "Baggage"}</div>}
                {i === 0 && p?.representative && <span className="absolute bottom-3 left-3 rounded-sm bg-white/90 px-2.5 py-1 text-[11px] font-medium text-charcoal">{p.placeholder ? "Photos on request" : "Representative photo"}</span>}
              </div>
            );
          })}
        </div>
        )}

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <div className="lg:hidden"><StagingNote /></div>
            {sp.err && <div className="mt-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}
            {c.expired && <div className="mt-4"><Notice tone="bad">This quote expired at {utc(c.validUntil)}. Message the desk for a new price.</Notice></div>}
            {d.b && !chosen && <div className="mt-4"><Notice tone="warn">You already picked another jet for this trip.</Notice></div>}

            <div className="border-b border-line py-5"><QuoteFacts c={c} large /></div>

            <section className="border-b border-line py-6">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Your schedule</h2>
              <ul className="mt-4 space-y-4">
                {c.legs.map((l) => {
                  const dp = localDateTime(l.departLocal), ar = localDateTime(l.arriveLocal);
                  return (
                    <li key={l.seq} className="rounded-lg bg-mist p-4">
                      <p className="text-[13px] font-medium text-graphite">{dp.date}</p>
                      <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div><p className="text-[20px] font-semibold tracking-tight sm:text-[22px]">{dp.time}</p><p className="text-[13px] text-graphite">{l.from}{l.departAbbr ? ` · ${l.departAbbr}` : ""}</p></div>
                        <span className="text-center text-[12px] text-graphite">{hm((Date.parse(l.arriveUtc) - Date.parse(l.departUtc)) / 60000)}<span aria-hidden className="mx-auto mt-1 block h-px w-12 bg-silver" /></span>
                        <div className="text-right"><p className="text-[20px] font-semibold tracking-tight sm:text-[22px]">{ar.time}</p><p className="text-[13px] text-graphite">{l.to}{l.arriveAbbr ? ` · ${l.arriveAbbr}` : ""}</p></div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {mins > 0 && <p className="mt-3 text-[13px] text-graphite">Total flight time {hm(mins)}. Times are local to each airport.</p>}
            </section>

            <section className="border-b border-line py-6">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Cabin</h2>
              <div className="mt-4"><FloorPlan seats={c.floorPlan.seats} /></div>
              {c.aircraft.amenities.length > 0 && (
                <ul className="mt-4 grid grid-cols-2 gap-2 text-[14px]">
                  {c.aircraft.amenities.map((a) => <li key={a} className="flex items-center gap-2"><Check size={15} aria-hidden className="text-ok" />{a}</li>)}
                </ul>
              )}
              {c.luggageNote && <p className="mt-3 text-[14px] text-graphite">{c.luggageNote}</p>}
            </section>

            <section className="border-b border-line py-6">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Operator</h2>
              <div className="mt-3 flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist"><ShieldCheck size={18} aria-hidden /></span>
                <div className="text-[14px]">
                  <p className="font-medium">{c.carrier.name}</p>
                  <p className="text-graphite">{c.carrier.authority ? `Holds ${c.carrier.authority} operating authority` : "Operating authority checked by EXJET before you sign"}{c.carrier.country ? ` · ${c.carrier.country}` : ""}</p>
                  {c.via && <p className="text-graphite">Quoted via {c.via.name} (broker)</p>}
                  <p className="mt-2 text-graphite">The operator holds operational control of the flight. EXJET is the booking platform, not the air carrier.</p>
                </div>
              </div>
            </section>

            {Object.keys(c.terms).length > 0 && (
              <section className="py-6">
                <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Terms</h2>
                <dl className="mt-3 space-y-3 text-[14px]">
                  {Object.entries(c.terms).map(([k, v]) => <div key={k}><dt className="font-medium">{TERM_LABEL[k] ?? k}</dt><dd className="text-graphite">{v}</dd></div>)}
                </dl>
              </section>
            )}
          </div>

          {/* Booking card: sticky on desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-[0_8px_28px_-12px_rgba(11,26,51,.25)] ring-1 ring-line">
              <p className="text-[26px] font-semibold tracking-tight">{price}</p>
              <p className="text-[13px] text-graphite">Total, all in</p>
              <div className="mt-4">
                <Rows rows={[
                  { label: "Charter price", value: formatMoney(c.subtotalMinor, c.currency) },
                  { label: "EXJET fee (4%)", value: formatMoney(c.feeMinor, c.currency) },
                  ...(c.taxStatus === "pending_review" ? [{ label: "Taxes", value: "Under review", muted: true }] : c.taxLines.map((t) => ({ label: t.label, value: formatMoney(t.minor, c.currency), muted: true }))),
                ]} total={{ label: "Total", value: price }} />
              </div>
              <div className="mt-5">{action}</div>
              <p className="mt-3 flex items-center gap-2 text-[12px] text-graphite"><CalendarClock size={14} aria-hidden /> Quote valid until {utc(c.validUntil)}</p>
              <p className="mt-1 text-[12px] text-graphite">You will not pay yet. Next you review the trip, sign and pay.</p>
              <div className="mt-4"><StagingNote /></div>
            </div>
          </aside>

          {/* Phone: price breakdown inline */}
          <section className="-mt-4 lg:hidden">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Price</h2>
            <div className="mt-3">
              <Rows rows={[
                { label: "Charter price", value: formatMoney(c.subtotalMinor, c.currency) },
                { label: "EXJET fee (4%)", value: formatMoney(c.feeMinor, c.currency) },
                ...(c.taxStatus === "pending_review" ? [{ label: "Taxes", value: "Under review", muted: true }] : c.taxLines.map((t) => ({ label: t.label, value: formatMoney(t.minor, c.currency), muted: true }))),
              ]} total={{ label: "Total", value: price }} />
            </div>
            <p className="mt-3 text-[12px] text-graphite">Quote valid until {utc(c.validUntil)}.</p>
          </section>
        </div>
      </div>

      {action && (
        <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0"><p className="text-[17px] font-semibold">{price}</p><p className="text-[12px] text-graphite">Total, all in</p></div>
            <div className="w-44 shrink-0">{action}</div>
          </div>
        </div>
      )}
    </div>
  );
}
