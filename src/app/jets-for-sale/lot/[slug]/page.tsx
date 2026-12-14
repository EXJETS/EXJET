import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, FileText, MessageSquare, History, CircleCheck, TriangleAlert, MapPin } from "@/components/icons";
import { bidIncrement, getLot, lotTitle } from "@/content/auctions";
import { categoryName } from "@/lib/catalog";
import { fitPhoto } from "@/lib/service-visuals";
import { JetArt } from "@/components/JetArt";
import { Flag } from "@/components/ListingCard";
import { StagingNote } from "@/components/mkt/Fictional";
import { SalesNav } from "@/components/sales/SalesNav";
import { BidPanel } from "@/components/sales/BidPanel";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const lot = getLot((await params).slug);
  return { title: lot ? `${lotTitle(lot)} (sample lot)` : "Lot", robots: { index: false, follow: false } };
}

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default async function LotPage({ params }: { params: Promise<{ slug: string }> }) {
  const lot = getLot((await params).slug);
  if (!lot) notFound();
  const endsAt = new Date(Date.now() + lot.endsInHours * 3_600_000).toISOString();
  const fit = lot.photo ? fitPhoto(lot.photo, 16 / 9) : null;
  const specs: [string, string][] = [
    ["Year", String(lot.year)], ["Category", categoryName(lot.category)], ["Registration", `${lot.tail} (masked)`], ["Serial", `${lot.serial} (masked)`],
    ["Total time", `${lot.totalTime.toLocaleString()} hrs`], ["Landings", lot.landings.toLocaleString()], ["Engines", lot.engines], ["Engine program", lot.program],
    ["Avionics", lot.avionics], ["Seats", String(lot.seats)], ["Location", `${lot.location} (${lot.base})`], ["Seller", lot.seller],
  ];
  const views = ["Exterior", "Cabin", "Flight deck", "Galley", "Lavatory", "Records"];

  return (
    <>
      <SalesNav at="/jets-for-sale" />
      <div className="wrap pt-5"><Link href="/jets-for-sale" className="inline-flex items-center gap-1.5 text-[13px] text-graphite hover:text-ink"><ArrowLeft size={15} /> All auctions</Link></div>

      <div className="wrap mt-4">
        <div className="flex flex-wrap gap-px">{!lot.reserve && <Flag tone="navy">No reserve</Flag>}<Flag tone="silver">Sample lot</Flag></div>
        <h1 className="mt-3 font-display text-[22px] leading-snug tracking-[0.01em] lg:text-[34px]">{lotTitle(lot)}</h1>
        <p className="mt-2 flex items-center gap-1.5 text-[14px] text-graphite"><MapPin size={15} className="text-navy" />{lot.location} · {lot.totalTime.toLocaleString()} hrs · {lot.seller}</p>
      </div>

      <div className="wrap mt-5 grid gap-2 lg:grid-cols-[2fr_1fr]">
        <div className="relative aspect-[16/9] overflow-hidden bg-night">
          {fit ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fit.src} alt={lotTitle(lot)} className={`h-full w-full ${fit.fit === "cover" ? "object-cover" : "object-contain"}`} style={{ objectPosition: fit.position }} />
          ) : <div className="grid h-full place-items-center px-10"><JetArt dark category={lot.category} type={lotTitle(lot)} className="w-full !bg-transparent" label={lotTitle(lot)} /></div>}
        </div>
        <div className="hidden flex-col bg-night p-5 text-white lg:flex">
          <p className="text-[11px] uppercase tracking-[0.18em] text-silver">Photo set</p>
          <div className="mt-2 h-px w-10 bg-silver/60" />
          <ul className="mt-4 divide-y divide-white/10 text-[13px]">
            {views.map((v, i) => (
              <li key={v} className="flex items-center justify-between py-2.5"><span>{v}</span><span className="text-[12px] text-silver">{i === 0 && fit ? "Shown" : "When the lot opens"}</span></li>
            ))}
          </ul>
          <p className="mt-auto pt-4 text-[12px] leading-relaxed text-silver">The seller supplies the full photo set and records when a real lot opens.</p>
        </div>
      </div>
      <p className="wrap mt-2 text-[12px] text-palladium lg:hidden">Photo set: {views.join(", ")}. The seller supplies it when a real lot opens.</p>

      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_380px] lg:gap-14 lg:py-12">
        <div className="min-w-0 space-y-10">
          <StagingNote>Sample lot. Seller, bids and comments are placeholders.</StagingNote>

          <section aria-labelledby="take">
            <p id="take" className="eyebrow">Desk note</p>
            <p className="mt-3 border-l-2 border-navy pl-4 text-[16px] leading-relaxed text-charcoal lg:text-[17px]">{lot.take}</p>
          </section>

          <section aria-labelledby="specs">
            <h2 id="specs" className="eyebrow">Key specifications</h2>
            <dl className="mt-3 grid border-t border-platinum sm:grid-cols-2 sm:gap-x-8">
              {specs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-platinum py-2.5 text-[14px]"><dt className="text-graphite">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>)}
            </dl>
          </section>

          <section aria-labelledby="hl" className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 id="hl" className="eyebrow">Seller highlights</h2>
              <ul className="mt-3 space-y-2 text-[14px]">{lot.highlights.map((h) => <li key={h} className="flex gap-2"><CircleCheck size={16} className="mt-0.5 text-navy" />{h}</li>)}</ul>
            </div>
            <div>
              <h2 className="eyebrow">Equipment</h2>
              <ul className="mt-3 space-y-2 text-[14px]">{lot.equipment.map((h) => <li key={h} className="flex gap-2"><span className="mt-2 h-1 w-3 bg-silver" aria-hidden />{h}</li>)}</ul>
            </div>
            <div className="sm:col-span-2">
              <h2 className="eyebrow">Known items</h2>
              {lot.squawks.length ? <ul className="mt-3 space-y-2 text-[14px]">{lot.squawks.map((h) => <li key={h} className="flex gap-2"><TriangleAlert size={16} className="mt-0.5 text-graphite" />{h}</li>)}</ul> : <p className="muted mt-3 text-[14px]">None disclosed by the seller.</p>}
            </div>
          </section>

          <section aria-labelledby="docs">
            <h2 id="docs" className="eyebrow">Logbooks and maintenance records</h2>
            <ul className="mt-3 divide-y divide-platinum border-y border-platinum">
              {lot.docs.map((d) => <li key={d} className="flex items-center justify-between gap-3 py-3 text-[14px]"><span className="flex items-center gap-2.5"><FileText size={16} className="text-navy" />{d}</span><span className="flex items-center gap-1.5 text-[12px] text-palladium"><Lock size={13} /> Verified bidders</span></li>)}
            </ul>
          </section>

          <section aria-labelledby="qa">
            <h2 id="qa" className="eyebrow flex items-center gap-2"><MessageSquare size={14} /> Comments and questions · {lot.thread.length}</h2>
            <div className="mt-3 border border-platinum">
              <div className="border-b border-platinum p-4"><textarea className="field min-h-20" placeholder="Ask the seller a question" disabled /><p className="mt-2 text-[12px] text-palladium">Registered bidders can comment. Staging preview.</p></div>
              {lot.thread.length === 0 ? <p className="muted p-4 text-[14px]">No questions yet.</p> : (
                <ul className="divide-y divide-platinum">
                  {lot.thread.map((c, i) => (
                    <li key={i} className={`p-4 text-[14px] ${c.seller ? "bg-mist" : ""}`}>
                      <p className="flex items-center gap-2 text-[12px] text-graphite"><span className="font-semibold text-ink">{c.who}</span>{c.seller && <Flag tone="navy">Seller</Flag>}<span>{c.ago}</span></p>
                      <p className="mt-1.5 text-charcoal">{c.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section aria-labelledby="bh">
            <h2 id="bh" className="eyebrow flex items-center gap-2"><History size={14} /> Bid history</h2>
            <ul className="mt-3 divide-y divide-platinum border-y border-platinum">
              {lot.history.map((b, i) => <li key={i} className="flex items-center justify-between py-3 text-[14px]"><span>{b.who} <span className="text-palladium">· {b.ago}</span></span><span className={`code font-semibold ${i === 0 ? "text-navy" : "text-graphite"}`}>{usd(b.usd)}</span></li>)}
            </ul>
          </section>

          <section aria-labelledby="terms" className="bg-mist p-5">
            <h2 id="terms" className="eyebrow">How this sale works</h2>
            <ol className="mt-3 space-y-2 text-[14px] text-charcoal">
              <li>1. Bidders register and pass identity and funds verification.</li>
              <li>2. The high bidder at the close signs the purchase agreement with the seller.</li>
              <li>3. Pre buy inspection, escrow and closing follow the agreement.</li>
            </ol>
            <p className="mt-3 text-[12px] text-palladium">Buyer fees, deposits and escrow terms are confirmed before launch.</p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-[140px] lg:self-start">
          <BidPanel endsAt={endsAt} highBidUsd={lot.highBidUsd} bids={lot.bids} watchers={lot.watchers} increment={bidIncrement(lot.highBidUsd)} reserve={lot.reserve} />
        </aside>
      </div>
    </>
  );
}
