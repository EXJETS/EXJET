import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Gauge, Lock, Luggage } from "lucide-react";
import { CabinSeat } from "@/components/icons/jet";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { JetArt } from "@/components/JetArt";
import { ClosingCta, Ledger, ServiceTiles, Steps } from "@/components/brand/Editorial";
import { fitPhoto } from "@/lib/service-visuals";
import { MemberCardConcept } from "@/components/MemberCard";
import { CATEGORIES } from "@/lib/catalog";
import { MEMBERSHIP } from "@/lib/membership";
import { routes } from "@/content/routes";
import { articles } from "@/content/articles";
import { OFF_MARKET, SOLD } from "@/content/sales-record";
import { bookHref } from "@/lib/content-helpers";
import { CLASS_SPECS, hoursLabel, rateLabel, tripEstimate, usd } from "@/lib/pricing";
import { RoutePair } from "@/components/Iata";

export const dynamic = "force-dynamic";

export const metadata = { alternates: { canonical: "/" } };

const PROOF = [
  { figure: "Part 135", label: "Certificated operators only, named on every quote" },
  { figure: "2 hours", label: "To a quote from a complete request" },
  { figure: "All in", label: "Taxes and fees itemized before you accept" },
  { figure: "Rated", label: "Operator safety ratings on every listing" },
];

const BOOKING_STEPS = [
  { title: "Request", body: "Route, date and passengers. One form." },
  { title: "Compare", body: "Quotes from Part 135 operators, all in, side by side." },
  { title: "Confirm", body: "Accept the quote. Your trip desk handles the rest." },
  { title: "Fly", body: "Your trip desk is on call from departure to arrival." },
];

export default async function Home() {
  return (
    <>
      <Hero />

      {/* Browse by aircraft: category row under the search, as on the leading booking sites. */}
      <nav aria-label="Browse by aircraft" className="border-b border-platinum bg-white">
        <div className="wrap flex gap-2 overflow-x-auto py-4 [scrollbar-width:none] lg:justify-between lg:gap-4 lg:py-5">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/book?category=${c.slug}`} className="group flex shrink-0 flex-col items-center gap-1.5 rounded-lg px-3 py-2 text-center text-charcoal transition hover:bg-mist hover:text-ink lg:flex-1">
              <JetArt category={c.slug} className="h-7 w-[72px] !bg-transparent" label="" />
              <span className="whitespace-nowrap text-[12px] font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </nav>

      <section className="wrap"><Ledger items={PROOF} /></section>

      <Section eyebrow="The fleet" title="Choose your aircraft" intro="Hourly rates before 7.5% FET." href="/book" hrefLabel="Request a flight">
        <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10">
          {CATEGORIES.map((c) => {
            const s = CLASS_SPECS[c.slug];
            return (
              <Link key={c.slug} id={`class-${c.slug}`} href={`/book?category=${c.slug}`} className="group w-[78%] sm:w-[46%] lg:w-auto">
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-night">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {s.photo ? <img src={s.photo} alt={`${c.name} jet`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" style={{ objectPosition: fitPhoto(s.photo, 4 / 3).position }} /> : <div className="grid h-full place-items-center px-8"><JetArt dark category={c.slug} className="w-full" label={`${c.name} jet illustration`} /></div>}
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[18px] font-light tracking-[-0.01em]">{c.name}</p>
                    <p className="muted truncate text-[13px]">{c.types.slice(0, 2).join(", ")} or similar</p>
                  </div>
                  <ArrowUpRight size={18} className="mt-1 shrink-0 text-palladium transition group-hover:text-ink" />
                </div>
                <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-graphite">
                  <span className="inline-flex items-center gap-1"><CabinSeat size={13} /> Up to {s.maxSeats}</span>
                  <span className="inline-flex items-center gap-1"><Luggage size={13} /> {s.bags} bags</span>
                  <span className="inline-flex items-center gap-1"><Gauge size={13} /> <span className="code">{s.rangeNm.toLocaleString()} nm</span></span>
                </p>
                <p className="code mt-3 text-[14px] font-medium">{rateLabel(c.slug)}</p>
              </Link>
            );
          })}
        </div>
      </Section>

      <section className="border-t border-platinum">
        <Section eyebrow="How booking works" title="Request. Compare. Fly." intro="No charge to request.">
          <Steps steps={BOOKING_STEPS} />
        </Section>
      </section>

      <section className="border-t border-platinum bg-mist">
        <Section eyebrow="Services" title="Six services. One desk." href="/services" hrefLabel="All services">
          <ServiceTiles />
        </Section>
      </section>

      {/* Membership: night band with the card */}
      <section className="bg-night text-white">
        <div className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_420px] lg:items-center lg:gap-16 lg:py-28">
          <div>
            <p className="eyebrow-light">Founding membership</p>
            <span className="metal-rule mt-5 block" aria-hidden />
            <p className="mt-6 flex items-baseline gap-2"><span className="text-[15px] text-white/60">From</span><span className="figure text-[56px] lg:text-[88px]">{MEMBERSHIP.feeLabel}</span><span className="text-[15px] text-white/60">/ {MEMBERSHIP.period}</span></p>
            <p className="mt-2 text-[14px] text-white/60">{MEMBERSHIP.tier}</p>
            <ul className="mt-8 grid gap-3 text-[15px] text-white/85 sm:grid-cols-3 sm:gap-6">
              {["Wholesale charter rates", "No hourly cap", "No prepaid hours"].map((x) => <li key={x} className="flex items-center gap-2 border-t border-white/15 pt-3"><Check size={16} className="text-metal" />{x}</li>)}
            </ul>
            <div className="mt-8 grid gap-3 sm:flex">
              <Link href="/membership" className="btn-light btn-lg">See membership <ArrowRight size={16} /></Link>
              <Link href="/membership#apply" className="btn-outline-light btn-lg">Apply</Link>
            </div>
          </div>
          <div className="[&_figcaption]:text-white/50"><MemberCardConcept name="Founding member" className="mx-auto max-w-[380px]" /></div>
        </div>
      </section>

      <Section eyebrow="Popular routes" title="From Dallas" intro="Super midsize estimates." href="/routes" hrefLabel="All routes">
        <div className="grid grid-cols-1 border-t border-ink lg:grid-cols-2 lg:gap-x-10">
          {routes.slice(0, 6).map((r) => {
            const e = tripEstimate([{ from: r.from.code, to: r.to.code }], "super-midsize");
            return (
              <div key={r.slug} className="flex min-w-0 items-center justify-between gap-4 border-b border-platinum py-4">
                <Link href={`/routes/${r.slug}`} className="min-w-0 flex-1">
                  <p className="flex items-center"><RoutePair from={r.from.code} to={r.to.code} /></p>
                  <p className="muted mt-1 truncate text-[13px]">{r.from.city} to {r.to.city}{e.hours ? ` · ${hoursLabel(e.hours)}` : ""}{e.total ? ` · est. ${usd(e.total)}` : ""}</p>
                </Link>
                <Link href={bookHref(r.from.code, r.to.code)} className="btn-secondary btn-sm shrink-0">Book</Link>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Aircraft for sale */}
      <section className="wrap">
        <div className="grid overflow-hidden rounded-lg bg-night text-white lg:grid-cols-[1.15fr_1fr] lg:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/bombardier-global-8000-coast.webp" alt="Bombardier Global 8000 over the coast" loading="lazy" className="aspect-[1800/804] w-full object-cover" />
          <div className="p-6 lg:p-14">
            <p className="eyebrow-light">Aircraft for sale</p>
            <span className="metal-rule mt-5 block" aria-hidden />
            <h2 className="mt-5 text-[30px] font-extralight leading-[1.08] tracking-[-0.025em] lg:text-[44px]">Buy or sell, in confidence.</h2>
            <p className="mt-3 text-[15px] text-white/70">Verified ownership and records on every listing.</p>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10 text-[14px]">
              {OFF_MARKET.map((a) => <li key={a.type} className="flex items-center justify-between gap-3 py-3"><span>{a.year} {a.type}</span><span className="inline-flex items-center gap-1.5 text-white/60"><Lock size={13} /> Off market</span></li>)}
              {SOLD.map((a) => <li key={a.type} className="flex items-center justify-between gap-3 py-3"><span>{a.year} {a.type}</span><span className="text-white/60">Sold by EXJET</span></li>)}
            </ul>
            <div className="mt-8 grid grid-cols-2 gap-3 lg:flex">
              <Link href="/jets-for-sale" className="btn-light">View aircraft</Link>
              <Link href="/jets-for-sale/list" className="btn-outline-light">List an aircraft</Link>
            </div>
          </div>
        </div>
      </section>

      <Section eyebrow="Insights" title="Guides for private flyers" href="/insights" hrefLabel="All articles">
        <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-8">
          {[...articles].sort((x, y) => y.publishedAt.localeCompare(x.publishedAt)).slice(0, 3).map((a) => (
            <Link key={a.slug} href={`/insights/${a.slug}`} className="group w-[80%] border-t border-ink pt-5 sm:w-[46%] lg:w-auto">
              <p className="eyebrow">{a.category} · {a.readMinutes} min</p>
              <h3 className="mt-4 text-[20px] font-light leading-snug tracking-[-0.01em] group-hover:underline group-hover:decoration-metal group-hover:underline-offset-4">{a.title}</h3>
            </Link>
          ))}
        </div>
      </Section>

      <ClosingCta />
    </>
  );
}
