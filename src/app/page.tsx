import Link from "next/link";
import { ArrowRight, Lock } from "@/components/icons";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { JetArt } from "@/components/JetArt";
import { ClassCard } from "@/components/ClassCard";
import { LegCard } from "@/components/EmptyLegBoard";
import { ClosingCta, Ledger, Steps } from "@/components/brand/Editorial";
import { CATEGORIES } from "@/lib/catalog";
import { routes } from "@/content/routes";
import { articles } from "@/content/articles";
import { OFF_MARKET } from "@/content/sales-record";
import { LOTS } from "@/content/auctions";
import { SAMPLE_LEGS } from "@/content/empty-legs";
import { LotCard } from "@/components/sales/LotCard";
import { bookHref } from "@/lib/content-helpers";
import { hoursLabel, tripEstimate, usd } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export const metadata = { alternates: { canonical: "/" } };

// Home wireframe (identity v2, Dec 15 2026). Built from the EXJET deck: cover (hero),
// key figures, then one numbered section per service, the itinerary table, the steps,
// and the closing slide. Every part uses the identity's caption over value rows.
const PROOF = [
  { figure: "Part 135", label: "Certificated operators only, named on every quote" },
  { figure: "2 hours", label: "To a quote from a complete request" },
  { figure: "Itemized", label: "Every tax and fee shown before you accept" },
  { figure: "Audited", label: "The operator's safety audit shown on every listing" },
];

const BOOKING_STEPS = [
  { title: "Search", body: "Route, date, passengers and category." },
  { title: "Choose aircraft", body: "Tails available from your departure airport." },
  { title: "Request", body: "Send the request for that aircraft. No charge." },
  { title: "Confirm", body: "Accept the all in quote. Your trip desk handles the rest." },
];

export default async function Home() {
  // The table is titled From Dallas, so it lists Dallas area departures only.
  const dallas = routes.filter((r) => /dallas/i.test(r.from.city));
  const fromDallas = dallas.length >= 3;
  const popular = (fromDallas ? dallas : routes).slice(0, 6);
  return (
    <>
      <Hero />

      {/* Browse by aircraft class, directly under the search. */}
      <nav aria-label="Browse by aircraft" className="border-b border-line bg-white">
        <div className="wrap flex gap-2 overflow-x-auto py-4 [scrollbar-width:none] lg:justify-between lg:gap-4 lg:py-6">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/search?category=${c.slug}`} className="group flex min-h-16 shrink-0 flex-col items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-charcoal transition hover:bg-mist hover:text-ink lg:flex-1">
              <JetArt category={c.slug} className="h-7 w-[72px] !bg-transparent" label="" />
              <span className="whitespace-nowrap text-[13px] font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </nav>

      <section className="wrap pt-16 lg:pt-24"><Ledger items={PROOF} /></section>

      <Section index={1} eyebrow="Charter" title="Choose your aircraft" intro="Hourly rates before 7.5% FET." href="/search" hrefLabel="Search aircraft">
        <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-5">
          {CATEGORIES.map((c) => (
            <div key={c.slug} className="w-[80%] sm:w-[46%] lg:w-auto"><ClassCard slug={c.slug} name={c.name} types={c.types} href={`/search?category=${c.slug}`} /></div>
          ))}
        </div>
      </Section>

      <section className="bg-mist">
        <Section index={2} eyebrow="Confirmed one ways" title="Point to point, this week" intro="Whole aircraft, confirmed by the operator. Samples on staging." href="/empty-legs" hrefLabel="All one ways">
          <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-5">
            {SAMPLE_LEGS.slice(0, 3).map((l) => <div key={l.ref} className="w-[86%] sm:w-[48%] lg:w-auto"><LegCard l={l} /></div>)}
          </div>
        </Section>
      </section>

      <Section index={3} eyebrow="Sales" title="Live auctions" intro="Sample lots on staging. Bidders verified before they bid." href="/jets-for-sale" hrefLabel="All auctions">
        <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-5">
          {[...LOTS].sort((x, y) => x.endsInHours - y.endsInHours).slice(0, 3).map((l) => (
            <div key={l.slug} className="flex w-[84%] sm:w-[46%] lg:w-auto"><LotCard lot={l} endsAt={new Date(Date.now() + l.endsInHours * 3_600_000).toISOString()} /></div>
          ))}
        </div>
        <div className="mt-8 grid border-t border-line lg:grid-cols-3 lg:border-t-0 lg:gap-5">
          {OFF_MARKET.map((a) => (
            <Link key={a.type} href="/jets-for-sale/private" className="flex items-center justify-between gap-3 border-b border-line py-4 text-[14px] text-ink hover:bg-mist lg:border lg:px-5">
              <span className="flex items-center gap-3"><Lock size={15} />{a.year} {a.type}</span><span className="caption">Private sale</span>
            </Link>
          ))}
          <Link href="/jets-for-sale/acquisitions" className="flex items-center justify-between gap-3 border-b border-line py-4 text-[14px] text-ink hover:bg-mist lg:border lg:px-5">Start a buyer brief <ArrowRight size={15} /></Link>
          <Link href="/jets-for-sale/sell" className="flex items-center justify-between gap-3 border-b border-line py-4 text-[14px] text-ink hover:bg-mist lg:border lg:px-5">Sell your aircraft <ArrowRight size={15} /></Link>
        </div>
      </Section>

      {/* Popular routes as the itinerary table on the charter quote. */}
      <section className="border-t border-line">
        <Section eyebrow="Popular routes" title={fromDallas ? "From Dallas" : "Popular routes"} intro="Super midsize estimates, before taxes and fees." href="/routes" hrefLabel="All routes">
          <div className="hidden grid-cols-[1.1fr_1.6fr_1fr_1fr_auto] gap-6 pb-3 lg:grid">
            {["Route", "Cities", "Flight time", "Estimate", ""].map((h) => <span key={h} className="caption">{h}</span>)}
          </div>
          <div className="rule-key">
            {popular.map((r) => {
              const e = tripEstimate([{ from: r.from.code, to: r.to.code }], "super-midsize");
              return (
                <div key={r.slug} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-line py-4 lg:grid-cols-[1.1fr_1.6fr_1fr_1fr_auto] lg:gap-6">
                  <Link href={`/routes/${r.slug}`} className="code-wide inline-flex min-h-11 items-center text-[17px] text-ink hover:underline lg:text-[15px]">{r.from.code} <span className="mx-1 inline-block h-px w-6 bg-navy/40 align-middle" aria-hidden /> {r.to.code}</Link>
                  <Link href={bookHref(r.from.code, r.to.code)} className="btn-secondary btn-sm row-span-2 lg:order-last lg:row-span-1">Book</Link>
                  <span className="truncate text-[13px] text-graphite lg:text-[14px] lg:text-ink">{r.from.city} to {r.to.city}<span className="lg:hidden">{e.hours ? ` · ${hoursLabel(e.hours)}` : ""}{e.total ? ` · ${usd(e.total)}` : ""}</span></span>
                  <span className="hidden text-[14px] text-ink num lg:block">{e.hours ? hoursLabel(e.hours) : ""}</span>
                  <span className="hidden text-[14px] text-ink num lg:block">{e.total ? usd(e.total) : ""}</span>
                </div>
              );
            })}
          </div>
        </Section>
      </section>

      <section className="border-t border-line">
        <Section eyebrow="How booking works" title="Search. Choose. Fly." intro="No charge to request.">
          <Steps steps={BOOKING_STEPS} />
        </Section>
      </section>

      <section className="border-t border-line">
        <Section eyebrow="Insights" title="Guides for private flyers" href="/insights" hrefLabel="All articles">
          <div className="grid gap-x-8 lg:grid-cols-3">
            {[...articles].sort((x, y) => y.publishedAt.localeCompare(x.publishedAt)).slice(0, 3).map((a) => (
              <Link key={a.slug} href={`/insights/${a.slug}`} className="group border-t border-line py-5 lg:rule-key lg:pt-6">
                <p className="caption">{a.category} · {a.readMinutes} min</p>
                <h3 className="mt-4 text-[18px] leading-snug tracking-[-0.01em] text-ink group-hover:underline group-hover:decoration-rule group-hover:underline-offset-4 lg:text-[20px]">{a.title}</h3>
              </Link>
            ))}
          </div>
        </Section>
      </section>

      <ClosingCta />
    </>
  );
}
