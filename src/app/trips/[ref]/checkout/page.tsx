import { CONCIERGE_SHOWN } from "@/lib/site-services";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, X } from "@/components/icons";
import { BookingSteps } from "@/components/BookingSteps";
import { requireMarketplace } from "@/lib/mkt/web";
import { Notice } from "@/components/Section";
import { StagingNote } from "@/components/mkt/Fictional";
import { ActionBar } from "@/components/mkt/ui";
import { quotePhotos, QuoteFacts } from "@/components/mkt/quotes";
import { loadTrip } from "../trip-data";
import { TripTimeline, PricePanel, BrokerDisclosures, CarSection, SignSection, PaySection, ExtrasSection } from "../parts";
import { manifestAction } from "../native-actions";
import { currentUser } from "@/lib/session";
import { FitImg } from "@/components/FitImg";

// The database driver may hand back a Date for a date column; the form needs YYYY-MM-DD.
function isoDate(d: unknown): string {
  if (d instanceof Date) return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
  return typeof d === "string" ? d.slice(0, 10) : "";
}

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

// Checkout covers journey steps 4 (Quote) and 5 (Passengers & pay); each screen is a sub step.
const STEPS = ["Review", "Passengers", "Extras", "Agreement", "Pay"] as const;
const N = STEPS.length;

export default async function Checkout({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ step?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const { ref } = await params;
  const sp = await searchParams;
  const d = await loadTrip(ref, `/trips/${ref}/checkout`);
  const base = `/trips/${encodeURIComponent(d.trip.ref)}`;
  const { b, checkout, own, selected, payable } = d;
  if (!b || !checkout || !own) redirect(base);
  const signed = b.signature_status === "signed";
  // As on an airline booking, every passenger is named before the agreement and payment.
  const manifest = d.view?.manifest ?? null;
  const named = !!manifest && manifest.passengers.length > 0;
  const fallback = signed ? 5 : named ? 3 : 1;
  const step = Math.min(N, Math.max(1, Number(sp.step) || fallback));
  if (step >= 4 && !named) redirect(`${base}/checkout?step=2`);
  // Extras only appear when there is something to add, as an airline skips seats and bags it cannot sell.
  const hasExtras = d.carChoices.length > 0 || d.stays.length > 0 || d.perks.length > 0 || (d.view?.rides?.length ?? 0) > 0;
  if (step === 3 && !hasExtras) redirect(`${base}/checkout?step=4${sp.ok ? `&ok=${encodeURIComponent(sp.ok)}` : ""}`);
  const shown = STEPS.map((s, i) => ({ s, n: i + 1 })).filter((x) => hasExtras || x.n !== 3);
  const at = shown.findIndex((x) => x.n === step);
  const prev = at > 0 ? shown[at - 1].n : 0;
  // Paying needs a signature; signing needs a current price.
  if (step === 5 && !signed) redirect(`${base}/checkout?step=4`);
  const user = await currentUser();
  const paxCount = Math.max(1, ...d.legs.map((l) => l.passengers || 1));
  const href = (n: number) => `${base}/checkout?step=${n}`;
  const photo = selected ? quotePhotos(selected)[0] : null;
  const showPay = d.canPay && !d.intent?.status.match(/pending|requires_action/);

  const btn = "btn-primary h-12! px-6!";
  const bar: { note: string; cta: React.ReactNode } | null =
    step === 1 ? { note: "Total, 4% fee and taxes included", cta: <Link href={href(2)} className={btn}>Continue</Link> }
    : step === 2 ? { note: "Names as on each passenger's ID", cta: <button form="pax-form" className={btn}>Save passengers</button> }
    : step === 3 ? { note: d.carChoices.length ? "Car optional" : "Nothing else needed", cta: <Link href={href(4)} className={btn}>Continue</Link> }
    : step === 4 ? (d.signing ? { note: "Sign to continue", cta: <button form="sign-form" className={btn} disabled={checkout.tax_status !== "provided"}>Sign agreement</button> }
      : signed ? { note: "Agreement signed", cta: <Link href={href(5)} className={btn}>Continue to pay</Link> } : null)
    : showPay ? { note: b.kind === "charter" ? "Bank transfer recommended for jets" : "Card recommended", cta: <button form="pay-form" className={btn}>Pay</button> }
    : { note: "See your trip", cta: <Link href={base} className="btn-secondary h-12! px-6!">Back to trip</Link> };

  const summary = (
    <div className="rounded-2xl border border-line bg-white p-5">
      <p className="caption">Charter quote</p>
      {photo && <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl bg-mist"><FitImg src={photo.url} alt={photo.alt} frame={16 / 10} /></div>}
      {selected && <p className="mt-4 text-[19px] font-semibold tracking-[-0.01em] text-ink">{selected.aircraft.manufacturer} {selected.aircraft.model}</p>}
      <p className="mt-1 text-[14px] text-graphite">{d.title} · {d.subline}</p>
      {selected && <div className="mt-2"><QuoteFacts c={selected} /></div>}
      <div className="rule-key mt-4 flex items-baseline justify-between pt-4"><span className="caption">Total, all in</span><span className="text-[22px] font-semibold text-ink num">{payable}</span></div>
      {bar && <div className="mt-4 hidden lg:block [&>*]:w-full">{bar.cta}<p className="mt-2 text-center text-[12px] text-graphite">{bar.note}</p></div>}
    </div>
  );

  return (
    <div className="pb-36 lg:pb-16">
      <div className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur lg:top-[84px]">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          {prev ? <Link href={href(prev)} aria-label="Back" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:bg-mist"><ChevronLeft size={18} aria-hidden /></Link>
            : <Link href={base} aria-label="Close checkout" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:bg-mist"><X size={18} aria-hidden /></Link>}
          <BookingSteps at={step === 1 ? 4 : 5} sub={STEPS[step - 1]} fraction={Math.max(0, at) / (shown.length - 1)} />
          <Link href={base} className="hidden text-[13px] font-medium text-graphite hover:text-ink sm:inline">Exit</Link>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_380px] lg:py-10">
        <div className="min-w-0 space-y-4">
          {sp.ok && <div role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
          {sp.err && <div role="alert"><Notice tone="bad">{sp.err}</Notice></div>}

          {step === 1 && (<>
            <h1 className="h2">Review your trip</h1>
            <div className="lg:hidden">{summary}</div>
            <div className="rounded-2xl border border-line bg-white p-5"><TripTimeline d={d} /></div>
            <h2 className="h3 pt-2">Price</h2>
            <PricePanel d={d} />
            <BrokerDisclosures d={d} />
          </>)}

          {step === 2 && (<>
            <h1 className="h2">Passengers</h1>
            <p className="text-[15px] text-graphite">Each name exactly as it appears on the government photo ID that passenger will show at the FBO, and date of birth. Bring a passport on international flights.</p>
            <form id="pax-form" action={manifestAction} className="space-y-4">
              <input type="hidden" name="bookingRef" value={b.ref} />
              <input type="hidden" name="count" value={paxCount} />
              {Array.from({ length: paxCount }, (_, i) => {
                const saved = manifest?.passengers[i]?.split(" · born ") ?? null;
                const parts = saved?.[0]?.split(" ") ?? [];
                const first = parts[0] ?? (i === 0 ? user?.first_name ?? "" : "");
                const last = parts.length > 1 ? parts[parts.length - 1] : i === 0 ? user?.last_name ?? "" : "";
                const middle = parts.length > 2 ? parts.slice(1, -1).join(" ") : "";
                const dob = saved?.[1] ?? (i === 0 ? (user?.date_of_birth ? isoDate(user.date_of_birth) : "") : "");
                return (
                  <fieldset key={i} className="rounded-2xl border border-line bg-white p-5">
                    <legend className="sr-only">Passenger {i + 1}</legend>
                    <div className="flex items-center justify-between"><p className="caption text-ink">Passenger {i + 1}</p>{i === 0 && <p className="caption">Lead passenger</p>}</div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      <label><span className="label">First name</span><input className="field" name={`p${i}_first`} defaultValue={first} required maxLength={60} autoComplete={i === 0 ? "given-name" : "off"} /></label>
                      <label><span className="label">Middle name</span><input className="field" name={`p${i}_middle`} defaultValue={middle} maxLength={60} placeholder="If on ID" autoComplete={i === 0 ? "additional-name" : "off"} /></label>
                      <label><span className="label">Last name</span><input className="field" name={`p${i}_last`} defaultValue={last} required maxLength={60} autoComplete={i === 0 ? "family-name" : "off"} /></label>
                      <label><span className="label">Date of birth</span><input className="field" type="date" name={`p${i}_dob`} defaultValue={dob} required autoComplete={i === 0 ? "bday" : "off"} /></label>
                      {i === 0 && <label className="sm:col-span-2"><span className="label">Mobile on the day</span><input className="field" type="tel" name="leadPhone" defaultValue={manifest?.lead_phone ?? user?.phone ?? ""} maxLength={40} autoComplete="tel" /></label>}
                    </div>
                  </fieldset>
                );
              })}
            </form>
            <p className="text-[12px] text-palladium">Shared only with EXJET and the operator flying your trip, once payment clears. No ID numbers are taken here.</p>
          </>)}

          {step === 3 && (<>
            <h1 className="h2">Extras</h1>
            {CONCIERGE_SHOWN ? (<>
              <p className="text-[15px] text-graphite">Add your car now. Stays and perks are requests to partners and never block your flight.</p>
              <CarSection d={d} />
              <h2 className="h3 pt-4">Stays and perks</h2>
              <ExtrasSection d={d} back={href(3)} />
            </>) : <p className="text-[15px] text-graphite">Nothing to add on this trip. Continue to the agreement.</p>}
          </>)}

          {step === 4 && (<>
            <h1 className="h2">Agreement</h1>
            <p className="text-[15px] text-graphite">The operator named in the agreement flies your trip and holds operational control. EXJET acts as an air charter broker, not a direct air carrier.</p>
            <SignSection d={d} />
          </>)}

          {step === 5 && (<>
            <h1 className="h2">Pay</h1>
            <p className="text-[15px] text-graphite">Through EXPAY. Your jet is held once funds clear and the operator confirms.</p>
            <PaySection d={d} />
          </>)}

          <StagingNote>Sandbox checkout. No money moves and no agreement reaches a real operator.</StagingNote>
        </div>

        <aside className="hidden lg:block"><div className="sticky top-36">{summary}</div></aside>
      </div>

      {bar && <div className="lg:hidden"><ActionBar flush label={payable} note={bar.note}>{bar.cta}</ActionBar></div>}
    </div>
  );
}
