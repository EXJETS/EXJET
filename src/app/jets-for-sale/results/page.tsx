import type { Metadata } from "next";
import { CircleCheck } from "@/components/icons";
import { CLOSED_SAMPLE } from "@/content/auctions";
import { SOLD } from "@/content/sales-record";
import { categoryName } from "@/lib/catalog";
import { PageHead } from "@/components/Section";
import { OneDesk } from "@/components/x/page";
import { Flag } from "@/components/ListingCard";
import { SalesNav } from "@/components/sales/SalesNav";

export const metadata: Metadata = {
  title: "Aircraft sales results",
  description: "Closed aircraft sales by EXJET, with the record at the time of sale.",
  alternates: { canonical: "/jets-for-sale/results" },
};

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function ResultsPage() {
  return (
    <>
      <PageHead eyebrow="Aircraft sales & acquisitions" title="Results" intro="Closed sales, with the record as listed at the time of sale." />
      <SalesNav at="/jets-for-sale/results" />
      <section className="x-sec"><div className="x-wrap space-y-10">
        {SOLD.map((a) => (
          <article key={a.type + a.year} className="border border-line">
            <div className="flex flex-wrap items-start justify-between gap-4 bg-night p-5 text-white lg:p-7">
              <div>
                <div className="flex gap-px"><Flag tone="silver">Sold by EXJET</Flag></div>
                <h2 className="mt-3 font-semibold text-[18px] tracking-[-0.01em] lg:text-[24px]">{a.year} {a.type}</h2>
                <p className="mt-1.5 text-[13px] text-white/60">{categoryName(a.category)}{a.tail ? ` · ${a.tail}` : ""}{a.serial ? ` · S/N ${a.serial}` : ""}</p>
              </div>
              {a.soldUsd != null && <div className="text-right"><p className="text-[11px] uppercase tracking-[0.14em] text-white/55">Sold for</p><p className="code mt-1 text-[22px] font-semibold lg:text-[28px]">{usd(a.soldUsd)}</p></div>}
            </div>
            {a.specs && (
              <dl className="grid px-5 pb-2 pt-3 sm:grid-cols-2 sm:gap-x-8 lg:px-7">
                {a.specs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-[14px]"><dt className="text-graphite">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
              </dl>
            )}
            {a.equipment && <p className="px-5 pb-5 pt-3 text-[13px] text-graphite lg:px-7">{a.equipment.join(" · ")}</p>}
          </article>
        ))}

        {process.env.EXJET_SAMPLE_AUCTIONS === "on" && <section>
          <div className="flex items-center gap-3"><h2 className="eyebrow">Auction results</h2><Flag tone="silver">Sample</Flag></div>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {CLOSED_SAMPLE.map((r) => (
              <li key={r.model} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div><p className="font-semibold text-[13px] tracking-[-0.01em]">{r.year} {r.make} {r.model}</p><p className="mt-1 text-[12.5px] text-graphite">{categoryName(r.category)} · {r.bids} bids · closed {r.closed}</p></div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-palladium">{r.result === "sold" ? "Sold for" : "Bid to"}</p>
                  <p className="code mt-0.5 font-semibold">{r.usd != null ? usd(r.usd) : "Private"}</p>
                  {r.result === "reserve-not-met" && <p className="text-[12px] text-graphite">Reserve not met</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-palladium"><CircleCheck size={13} /> Sample rows show the layout. Real results appear after each close.</p>
        </section>}
      </div></section>
      <OneDesk exclude="sale" />
    </>
  );
}
