import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, ClipboardList, Upload, CircleCheck } from "@/components/icons";
import { LOTS } from "@/content/auctions";
import { OFF_MARKET, SOLD } from "@/content/sales-record";
import { categoryName, type CategorySlug } from "@/lib/catalog";
import { PageHead } from "@/components/Section";
import { Ledger } from "@/components/brand/Editorial";
import { SALES_FEE } from "@/lib/sales-fee";
import { StagingNote } from "@/components/mkt/Fictional";
import { SalesNav } from "@/components/sales/SalesNav";
import { LotCard } from "@/components/sales/LotCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Aircraft sales & acquisitions",
  description: "Private business aircraft sales for qualified buyers, closed results and buyer acquisition searches through EXJET.",
  alternates: { canonical: "/jets-for-sale" },
};

const FILTERS: [string, string][] = [["", "All"], ["ending", "Ending soon"], ["no-reserve", "No reserve"], ["light", "Light"], ["super-midsize", "Super midsize"], ["heavy", "Heavy"]];

// Timed auctions are built but use sample lots, so they stay off until EXJET has real ones.
const AUCTIONS_ON = process.env.EXJET_SAMPLE_AUCTIONS === "on";

export default async function SalesHub({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const now = Date.now();
  let lots = [...LOTS].sort((a, b) => a.endsInHours - b.endsInHours);
  if (f === "ending") lots = lots.filter((l) => l.endsInHours <= 48);
  else if (f === "no-reserve") lots = lots.filter((l) => !l.reserve);
  else if (f) lots = lots.filter((l) => l.category === (f as CategorySlug));
  const ends = (h: number) => new Date(now + h * 3_600_000).toISOString();
  const m2 = SOLD[0];

  return (
    <>
      <PageHead eyebrow="Sales" title="Acquire. Sell. In confidence." intro="Private sales and acquisition searches. Records reviewed before any aircraft is shown.">
        <Ledger tone="dark" items={[{ figure: SALES_FEE.flatLabel, label: "Flat fee" }, { figure: SALES_FEE.pctLabel, label: "Of the price, whichever is greater" }]} />
      </PageHead>
      <SalesNav at="/jets-for-sale" />

      {AUCTIONS_ON && (<div className="x-wrap x-body">
        <StagingNote>Sample lots, sellers and bids. No bid, deposit or payment is taken.</StagingNote>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div><p className="eyebrow">Live auctions</p><h2 className="h2 mt-2">{lots.length} lots</h2></div>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {FILTERS.map(([v, label]) => (
            <Link key={v} href={v ? `/jets-for-sale?f=${v}` : "/jets-for-sale"} className={`chip shrink-0 ${f === v ? "chip-on" : ""}`}>{label}</Link>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {lots.map((l) => <LotCard key={l.slug} lot={l} endsAt={ends(l.endsInHours)} />)}
        </div>
        {lots.length === 0 && <p className="muted mt-6">No lots match. <Link href="/jets-for-sale" className="underline">Show all</Link></p>}
      </div>)}

      <section className="bg-night text-white">
        <div className="wrap grid gap-8 py-12 lg:grid-cols-[1fr_1.2fr] lg:py-20">
          <div>
            <p className="eyebrow-light">Private sales</p>
            <span className="metal-rule mt-5 block" aria-hidden />
            <h2 className="mt-5 font-semibold text-[22px] leading-snug lg:text-[30px]">Off market, for qualified buyers</h2>
            <p className="mt-3 max-w-md text-[15px] text-white/70">Specifications, records and price after an NDA.</p>
            <Link href="/jets-for-sale/private" className="btn-light mt-6">View private sales <ArrowRight size={16} /></Link>
          </div>
          <div className="grid gap-px bg-white/10">
            {OFF_MARKET.map((a) => (
              <Link key={a.type} href="/jets-for-sale/private" className="flex items-center justify-between gap-4 bg-night p-5 hover:bg-white/5">
                <div className="flex items-center gap-4"><Lock size={20} className="text-silver" /><div><p className="font-semibold text-[14px] tracking-[-0.01em]">{a.year} {a.type}</p><p className="mt-1 text-[13px] text-white/60">{categoryName(a.category)} · Details under NDA</p></div></div>
                <ArrowRight size={18} className="text-white/60" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="x-wrap x-body">
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
          <Link href="/jets-for-sale/results" className="x-card">
            <CircleCheck size={22} className="text-ink" />
            <p className="eyebrow mt-5">Results</p>
            <h3 className="mt-2 font-semibold text-[15px] tracking-[-0.01em]">{m2 ? `${m2.year} ${m2.type.replace(/^Cessna /, "")} sold` : "Closed sales"}</h3>
            <p className="muted mt-2 flex-1 text-[14px]">Closed sales with the record at the time of sale.</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium">See results <ArrowRight size={16} /></span>
          </Link>
          <Link href="/jets-for-sale/acquisitions" className="x-card">
            <ClipboardList size={22} className="text-ink" />
            <p className="eyebrow mt-5">Acquisitions</p>
            <h3 className="mt-2 font-semibold text-[15px] tracking-[-0.01em]">Tell us what to find</h3>
            <p className="muted mt-2 flex-1 text-[14px]">Type, budget and timeline. Searched on and off market, in confidence. {SALES_FEE.short}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium">Start a buyer brief <ArrowRight size={16} /></span>
          </Link>
          <Link href="/jets-for-sale/sell" className="x-card">
            <Upload size={22} className="text-ink" />
            <p className="eyebrow mt-5">Sell your aircraft</p>
            <h3 className="mt-2 font-semibold text-[15px] tracking-[-0.01em]">Auction or private sale</h3>
            <p className="muted mt-2 flex-1 text-[14px]">Submit the aircraft. Records reviewed before anything is shown. {SALES_FEE.short}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium">Submit an aircraft <ArrowRight size={16} /></span>
          </Link>
        </div>
      </div>
    </>
  );
}
