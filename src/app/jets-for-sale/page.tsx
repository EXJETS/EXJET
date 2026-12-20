import type { Metadata } from "next";
import Link from "next/link";
import { LOTS } from "@/content/auctions";
import { OFF_MARKET, SOLD } from "@/content/sales-record";
import { categoryName, type CategorySlug } from "@/lib/catalog";
import { Steps } from "@/components/brand/Editorial";
import { OneDesk, XFaq, XHead, XSection } from "@/components/x/page";
import { XI } from "@/components/x/icons";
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

const FAQ = [
  { q: "What is the fee?", a: `${SALES_FEE.flatLabel} flat or ${SALES_FEE.pctLabel} of the price, whichever is greater.` },
  { q: "Is my search private?", a: "Yes. Briefs and listings stay with the sales desk. Records and price are shared after an NDA." },
  { q: "Who do I contact?", a: "The sales desk at sales@exjet.com." },
];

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
      <XHead cap="Aircraft sales & acquisitions" title="Acquire. Sell. In confidence." intro="Private sales and acquisition searches. Records reviewed before any aircraft is shown."
        actions={<><Link href="/jets-for-sale/acquisitions" className="x-btn x-lt">Start a buyer brief</Link><Link href="/jets-for-sale/sell" className="x-btn x-ol">Sell your aircraft</Link></>}
        facts={[{ k: SALES_FEE.flatLabel, v: "Flat fee" }, { k: SALES_FEE.pctLabel, v: "Of the price, whichever is greater" }, { k: "Under NDA", v: "Records and price" }]} />
      <SalesNav at="/jets-for-sale" />

      {AUCTIONS_ON && (
        <XSection cap="Live auctions" title={`${lots.length} lots`}>
          <StagingNote>Sample lots, sellers and bids. No bid, deposit or payment is taken.</StagingNote>
          <nav className="x-chips" aria-label="Filter">
            {FILTERS.map(([v, label]) => <Link key={v} href={v ? `/jets-for-sale?f=${v}` : "/jets-for-sale"} className={f === v ? "x-on" : undefined}>{label}</Link>)}
          </nav>
          <div className="x-cards x-c3">{lots.map((l) => <LotCard key={l.slug} lot={l} endsAt={ends(l.endsInHours)} />)}</div>
          {lots.length === 0 && <p className="x-note">No lots match. <Link href="/jets-for-sale">Show all</Link></p>}
        </XSection>
      )}

      <XSection cap="Private sales" title="Off market, for qualified buyers" intro="Specifications, records and price after an NDA." href="/jets-for-sale/private" label="View">
        <div className="x-cards x-c3">
          {OFF_MARKET.map((a) => (
            <Link key={a.type} href="/jets-for-sale/private" className="x-card">
              <span className="x-ic"><XI n="shield" /></span>
              <h3>{a.year} {a.type}</h3>
              <p>{categoryName(a.category)} · Details under NDA</p>
              <span className="x-lnk">Request details<XI n="cr" style={{ width: 16, height: 16 }} /></span>
            </Link>
          ))}
        </div>
      </XSection>

      <XSection cap="Sales desk" title="Buy or sell">
        <div className="x-cards x-c3">
          <Link href="/jets-for-sale/acquisitions" className="x-card">
            <span className="x-ic"><XI n="search" /></span>
            <h3>Acquisitions</h3>
            <p>Type, budget and timeline. Searched on and off market, in confidence.</p>
            <span className="x-lnk">Start a buyer brief<XI n="cr" style={{ width: 16, height: 16 }} /></span>
          </Link>
          <Link href="/jets-for-sale/sell" className="x-card">
            <span className="x-ic"><XI n="swap" /></span>
            <h3>Sell your aircraft</h3>
            <p>Private sale or timed auction. Records reviewed before anything is shown.</p>
            <span className="x-lnk">Submit an aircraft<XI n="cr" style={{ width: 16, height: 16 }} /></span>
          </Link>
          <Link href="/jets-for-sale/results" className="x-card">
            <span className="x-ic"><XI n="check" /></span>
            <h3>{m2 ? `${m2.year} ${m2.type.replace(/^Cessna /, "")} sold` : "Closed sales"}</h3>
            <p>Closed sales with the record at the time of sale.</p>
            <span className="x-lnk">See results<XI n="cr" style={{ width: 16, height: 16 }} /></span>
          </Link>
        </div>
      </XSection>

      <XSection cap="Sales and acquisitions" title="How it works">
        <Steps steps={[
          { icon: "mail", title: "Brief", body: "Type, budget, timeline and mission, or the aircraft you are selling." },
          { icon: "search", title: "Search or market", body: "Listed, private and pre market aircraft, in confidence." },
          { icon: "shield", title: "Review", body: "Records reviewed before you see a name. NDA first." },
          { icon: "check", title: "Close", body: `Purchase agreement, pre buy and closing. ${SALES_FEE.short}` },
        ]} />
      </XSection>

      <XSection cap="Questions" title="Before you buy or sell"><XFaq items={FAQ} /></XSection>

      <OneDesk exclude="sale" />
    </>
  );
}
