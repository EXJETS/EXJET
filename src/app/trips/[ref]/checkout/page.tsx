import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, ChevronLeft, X } from "lucide-react";
import { requireMarketplace } from "@/lib/mkt/web";
import { Notice } from "@/components/Section";
import { StagingNote } from "@/components/mkt/Fictional";
import { ActionBar } from "@/components/mkt/ui";
import { quotePhotos, QuoteFacts } from "@/components/mkt/quotes";
import { loadTrip } from "../trip-data";
import { TripTimeline, PricePanel, CarSection, SignSection, PaySection, ExtrasSection } from "../parts";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

const STEPS = ["Trip", "Extras", "Agreement", "Pay"] as const;

export default async function Checkout({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ step?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const { ref } = await params;
  const sp = await searchParams;
  const d = await loadTrip(ref, `/trips/${ref}/checkout`);
  const base = `/trips/${encodeURIComponent(d.trip.ref)}`;
  const { b, checkout, own, selected, payable } = d;
  if (!b || !checkout || !own) redirect(base);
  const signed = b.signature_status === "signed";
  const fallback = signed ? 4 : 1;
  const step = Math.min(4, Math.max(1, Number(sp.step) || fallback));
  // Paying needs a signature; signing needs a current price.
  if (step === 4 && !signed) redirect(`${base}/checkout?step=3`);
  const href = (n: number) => `${base}/checkout?step=${n}`;
  const photo = selected ? quotePhotos(selected)[0] : null;
  const showPay = d.canPay && !d.intent?.status.match(/pending|requires_action/);

  const btn = "btn-primary h-12! rounded-xl! px-6! text-[16px]!";
  const bar: { note: string; cta: React.ReactNode } | null =
    step === 1 ? { note: "Total, 4% fee and taxes included", cta: <Link href={href(2)} className={btn}>Continue</Link> }
    : step === 2 ? { note: d.carChoices.length ? "Car optional" : "Nothing else needed", cta: <Link href={href(3)} className={btn}>Continue</Link> }
    : step === 3 ? (d.signing ? { note: "Sign to continue", cta: <button form="sign-form" className={btn} disabled={checkout.tax_status !== "provided"}>Sign agreement</button> }
      : signed ? { note: "Agreement signed", cta: <Link href={href(4)} className={btn}>Continue to pay</Link> } : null)
    : showPay ? { note: b.kind === "charter" ? "Bank transfer recommended for jets" : "Card recommended", cta: <button form="pay-form" className={btn}>Pay</button> }
    : { note: "See your trip", cta: <Link href={base} className="btn-secondary h-12! rounded-xl! px-6! text-[16px]!">Back to trip</Link> };

  const summary = (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-platinum">
      {photo && <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-2xl bg-mist"><img src={photo.url} alt={photo.alt} className="h-full w-full object-cover" /></div>}
      {selected && <p className="text-[17px] font-semibold">{selected.aircraft.manufacturer} {selected.aircraft.model}</p>}
      <p className="text-[14px] text-graphite">{d.title} · {d.subline}</p>
      {selected && <div className="mt-2"><QuoteFacts c={selected} /></div>}
      <div className="mt-4 flex items-baseline justify-between border-t border-platinum pt-4"><span className="text-[14px] text-graphite">Total, all in</span><span className="text-[20px] font-semibold">{payable}</span></div>
      {bar && <div className="mt-4 hidden lg:block [&>*]:w-full">{bar.cta}<p className="mt-2 text-center text-[12px] text-graphite">{bar.note}</p></div>}
    </div>
  );

  return (
    <div className="pb-36 lg:pb-16">
      <div className="sticky top-0 z-40 border-b border-platinum bg-white/95 backdrop-blur lg:top-16">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
          {step > 1 ? <Link href={href(step - 1)} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-full border border-platinum"><ChevronLeft size={18} aria-hidden /></Link>
            : <Link href={base} aria-label="Close checkout" className="grid h-9 w-9 place-items-center rounded-full border border-platinum"><X size={18} aria-hidden /></Link>}
          <div className="min-w-0 flex-1 lg:hidden">
            <p className="text-[12px] text-palladium">Step {step} of 4</p>
            <p className="truncate text-[15px] font-semibold">{STEPS[step - 1]}</p>
          </div>
          <ol className="hidden flex-1 items-center gap-2 lg:flex" aria-label="Checkout steps">
            {STEPS.map((s, i) => {
              const n = i + 1, reachable = n <= step || (n === 4 && signed);
              const pill = <span className={`flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-medium ${n === step ? "bg-navy text-white" : n < step ? "text-ink hover:bg-mist" : "text-palladium"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${n === step ? "bg-white text-ink" : n < step ? "bg-navy text-white" : "border border-silver"}`}>{n < step ? <Check size={12} aria-hidden /> : n}</span>{s}</span>;
              return <li key={s} className="flex items-center gap-2">{reachable && n !== step ? <Link href={href(n)}>{pill}</Link> : pill}{n < 4 && <span className="h-px w-6 bg-platinum" />}</li>;
            })}
          </ol>
          <Link href={base} className="text-[13px] font-medium text-palladium">Exit</Link>
        </div>
        <div className="h-0.5 bg-mist lg:hidden" aria-hidden><div className="h-full bg-navy" style={{ width: `${step * 25}%` }} /></div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_380px] lg:py-10">
        <div className="min-w-0 space-y-4">
          {sp.ok && <div role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
          {sp.err && <div role="alert"><Notice tone="bad">{sp.err}</Notice></div>}

          {step === 1 && (<>
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] lg:text-[30px]">Review your trip</h1>
            <div className="lg:hidden">{summary}</div>
            <div className="rounded-3xl bg-white p-5 ring-1 ring-platinum"><TripTimeline d={d} /></div>
            <h2 className="pt-2 text-[18px] font-semibold">Price</h2>
            <PricePanel d={d} />
          </>)}

          {step === 2 && (<>
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] lg:text-[30px]">Extras</h1>
            <p className="text-[15px] text-graphite">Add your car now. Stays and perks are requests to partners and never block your flight.</p>
            <CarSection d={d} />
            <h2 className="pt-4 text-[18px] font-semibold">Stays and perks</h2>
            <ExtrasSection d={d} back={href(2)} />
          </>)}

          {step === 3 && (<>
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] lg:text-[30px]">Agreement</h1>
            <p className="text-[15px] text-graphite">The operator named in the agreement flies your trip and holds operational control. EXJET is the booking platform.</p>
            <SignSection d={d} />
          </>)}

          {step === 4 && (<>
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] lg:text-[30px]">Pay</h1>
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
