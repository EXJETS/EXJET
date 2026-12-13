import Link from "next/link";
import { ArrowRight, ArrowUpRight, Briefcase, FileCheck2, Gauge, Luggage, MapPinned, ShieldCheck, Timer } from "lucide-react";
import { CabinSeat, JetDeparture, JetProfile, Runway } from "@/components/icons/jet";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { AircraftCard } from "@/components/AircraftCard";
import { JetArt } from "@/components/JetArt";
import { CATEGORIES } from "@/lib/catalog";
import { SITE_SERVICES } from "@/lib/site-services";
import { MEMBERSHIP } from "@/lib/membership";
import { featuredAircraft } from "@/lib/data";
import { routes } from "@/content/routes";
import { articles } from "@/content/articles";
import { bookHref } from "@/lib/content-helpers";
import { CLASS_SPECS, hoursLabel, rateLabel, tripEstimate, usd } from "@/lib/pricing";
import { RoutePair } from "@/components/Iata";

export const dynamic = "force-dynamic";

export const metadata = { alternates: { canonical: "/" } };

const TRUST = [
  { icon: ShieldCheck, title: "Part 135 operators only", body: "Operator named on every quote." },
  { icon: FileCheck2, title: "Safety rated", body: "Ratings on every listing." },
  { icon: Briefcase, title: "All in quotes", body: "Taxes and fees itemized." },
  { icon: Timer, title: "Quoted in 2 hours", body: "From a complete request." },
];

const STEPS = [
  { icon: MapPinned, title: "Enter your trip", body: "Route, date, passengers." },
  { icon: JetProfile, title: "Choose a class", body: "Light to VIP, priced for your route." },
  { icon: Runway, title: "Add the details", body: "Bags, catering, cars." },
  { icon: JetDeparture, title: "Accept and fly", body: "Choose a quote. Sign. Board." },
];

export default async function Home() {
  const featured = await featuredAircraft();
  return (
    <>
      <Hero />

      <section className="border-b border-platinum">
        <div className="wrap py-4 lg:py-0"><div className="snap-row lg:grid lg:grid-cols-4 lg:divide-x lg:divide-platinum">
          {TRUST.map((t) => (
            <div key={t.title} className="flex w-[72%] gap-3 rounded-lg border border-platinum p-3 sm:w-[44%] lg:w-auto lg:rounded-none lg:border-0 lg:px-5 lg:py-5 lg:first:pl-0">
              <t.icon size={16} className="mt-0.5 shrink-0" />
              <div><p className="text-[13px] font-medium">{t.title}</p><p className="muted text-[12px] leading-snug">{t.body}</p></div>
            </div>
          ))}
        </div></div>
      </section>

      <Section eyebrow="Aircraft classes" title="Choose your class" intro="Hourly rates before 7.5% FET." href="/book" hrefLabel="Start booking">
        <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-4">
          {CATEGORIES.map((c) => {
            const s = CLASS_SPECS[c.slug];
            return (
              <Link key={c.slug} href={`/book?category=${c.slug}`} className="card card-hover group w-[78%] overflow-hidden sm:w-[46%] lg:w-auto">
                <div className="aspect-[16/9] overflow-hidden border-b border-platinum">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {s.photo ? <img src={s.photo} alt={`${c.name} jet`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]" /> : <JetArt category={c.slug} className="h-full" />}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{c.name}</p>
                      <p className="muted truncate text-[13px]">{c.types.slice(0, 2).join(", ")} or similar</p>
                    </div>
                    <ArrowUpRight size={16} className="shrink-0 text-palladium transition group-hover:text-ink" />
                  </div>
                  <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-graphite">
                    <span className="inline-flex items-center gap-1"><CabinSeat size={13} /> Up to {s.maxSeats}</span>
                    <span className="inline-flex items-center gap-1"><Luggage size={13} /> {s.bags} bags</span>
                    <span className="inline-flex items-center gap-1"><Gauge size={13} /> <span className="code">{s.rangeNm.toLocaleString()} nm</span></span>
                  </p>
                  <p className="code mt-3 border-t border-platinum pt-3 text-[13px] font-medium">{rateLabel(c.slug)}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Section>

      <section className="border-y border-platinum bg-mist">
        <div className="wrap py-10 lg:py-20">
          <p className="eyebrow">How it works</p>
          <h2 className="h2 mt-2 max-w-xl">Four steps</h2>
          <ol className="mt-8 grid overflow-hidden rounded-lg border border-platinum bg-white sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-b border-platinum p-4 last:border-b-0 lg:p-6 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
                <div className="flex items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-md border border-platinum"><s.icon size={16} /></span>
                  <span className="code text-[12px] text-palladium">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-[15px] font-semibold">{s.title}</h3>
                <p className="muted mt-1.5 text-[14px] leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="btn-secondary mt-6 w-full lg:w-auto">See the full process <ArrowRight size={16} /></Link>
        </div>
      </section>

      <Section eyebrow="Popular routes" title="From Dallas" intro="Super midsize estimates." href="/routes" hrefLabel="All routes">
        <div className="overflow-hidden rounded-lg border border-platinum">
          {routes.slice(0, 6).map((r) => {
            const e = tripEstimate([{ from: r.from.code, to: r.to.code }], "super-midsize");
            return (
              <div key={r.slug} className="flex items-center justify-between gap-4 border-b border-platinum px-4 py-3.5 last:border-b-0 hover:bg-mist">
                <Link href={`/routes/${r.slug}`} className="min-w-0 flex-1 sm:grid sm:grid-cols-[180px_1fr_140px] sm:items-center sm:gap-4">
                  <p className="flex items-center"><RoutePair from={r.from.code} to={r.to.code} /></p>
                  <p className="muted truncate text-[13px]">{r.from.city} to {r.to.city}{e.hours ? ` · ${hoursLabel(e.hours)}` : ""}</p>
                  <p className="code hidden text-right text-[13px] sm:block">{e.total ? `est. ${usd(e.total)}` : ""}</p>
                </Link>
                <Link href={bookHref(r.from.code, r.to.code)} className="btn-secondary btn-sm shrink-0">Book</Link>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Featured aircraft" title="Jets ready to quote" intro="Sample listings." href="/search" hrefLabel="View the fleet">
        <div className="no-scrollbar snap-row lg:flex lg:snap-x lg:gap-4 lg:overflow-x-auto lg:pb-2">
          {featured.map((a) => <div key={a.id} className="w-[80%] shrink-0 snap-start sm:w-[46%] lg:w-[calc(25%-12px)]"><AircraftCard a={a} /></div>)}
        </div>
      </Section>

      <Section eyebrow="Services" title="Six services. One desk." href="/services" hrefLabel="All services">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4">
          {SITE_SERVICES.map(({ key, label, href, line, icon: Icon }) => (
            <Link key={key} href={href} className="card card-hover group flex flex-col p-4 lg:p-6">
              <Icon size={28} strokeWidth={1.5} className="text-navy" aria-hidden />
              <p className="mt-4 text-[15px] font-semibold">{label}</p>
              <p className="muted mt-1 flex-1 text-[13px]">{line}</p>
              <ArrowRight size={16} className="mt-3 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
        </div>
      </Section>

      <section className="wrap pt-10 lg:pt-16">
        <div className="card flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between lg:p-10">
          <div>
            <p className="eyebrow">Membership</p>
            <h2 className="h2 mt-2">Founding membership</h2>
            <p className="muted mt-2 max-w-xl text-[15px]">No hourly cap. No prepaid hours.</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 lg:items-end">
            <p className="code text-[28px] font-semibold tracking-[-0.03em]"><span className="text-[15px] font-normal text-graphite">From </span>{MEMBERSHIP.feeLabel}<span className="text-[15px] font-normal text-graphite"> / {MEMBERSHIP.period}</span></p>
            <p className="muted text-[12px] lg:text-right">{MEMBERSHIP.tier}</p>
            <Link href="/membership" className="btn-primary w-full lg:w-auto">See membership</Link>
          </div>
        </div>
      </section>

      <section className="wrap py-10 lg:py-16">
        <div className="flex flex-col-reverse overflow-hidden rounded-lg border border-charcoal bg-ink text-white lg:grid lg:grid-cols-2 lg:items-stretch">
          <div className="p-6 lg:p-12">
            <p className="eyebrow text-white/50">Jets for sale</p>
            <h2 className="h2 mt-2 text-white">Buy or sell an aircraft</h2>
            <p className="mt-3 text-[15px] text-white/70">Verified ownership and records on every listing.</p>
            <div className="mt-6 grid grid-cols-2 gap-3 lg:flex">
              <Link href="/jets-for-sale" className="btn bg-white text-ink hover:bg-platinum">Browse jets</Link>
              <Link href="/jets-for-sale/list" className="btn border border-white/25 text-white hover:border-white">List a jet</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/bombardier-global-8000-coast.webp" alt="Bombardier Global 8000 over the coast" loading="lazy" className="aspect-[16/9] w-full object-cover lg:aspect-auto lg:h-full lg:max-h-[420px]" />
        </div>
      </section>

      <Section eyebrow="Insights" title="Guides for private flyers" href="/insights" hrefLabel="All articles">
        <div className="snap-row lg:grid lg:grid-cols-3 lg:gap-4">
          {[...articles].sort((x, y) => y.publishedAt.localeCompare(x.publishedAt)).slice(0, 3).map((a) => (
            <Link key={a.slug} href={`/insights/${a.slug}`} className="card card-hover group w-[80%] p-5 sm:w-[46%] lg:w-auto">
              <p className="eyebrow">{a.category} · {a.readMinutes} min</p>
              <h3 className="mt-3 text-[16px] font-semibold leading-snug">{a.title}</h3>
              </Link>
          ))}
        </div>
      </Section>

      <section className="wrap pb-6">
        <div className="flex flex-col items-stretch justify-between gap-6 rounded-lg border border-platinum p-6 lg:flex-row lg:items-center lg:p-10">
          <div>
            <h2 className="h2">Where are you flying next?</h2>
            <p className="muted mt-2">No charge to request.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:flex">
            <Link href="/book" className="btn-primary btn-lg">Book a charter <ArrowRight size={16} /></Link>
            <Link href="/search" className="btn-secondary btn-lg">View the fleet</Link>
          </div>
        </div>
      </section>
    </>
  );
}
