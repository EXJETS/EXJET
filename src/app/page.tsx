import Link from "next/link";
import { ArrowRight, ArrowUpRight, Briefcase, Clock, FileCheck2, Gauge, Luggage, MapPinned, ShieldCheck, Timer, Users, Plane, Route as RouteIcon } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { AircraftCard } from "@/components/AircraftCard";
import { JetArt } from "@/components/JetArt";
import { CATEGORIES, type ServiceSlug } from "@/lib/catalog";
import { SERVICE_LINES } from "@/lib/services";
import { featuredAircraft } from "@/lib/data";
import { routes } from "@/content/routes";
import { articles } from "@/content/articles";
import { SERVICE_ICONS, bookHref } from "@/lib/content-helpers";
import { CLASS_SPECS, hoursLabel, rateLabel, tripEstimate, usd } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const TRUST = [
  { icon: ShieldCheck, title: "Part 135 operators only", body: "Every quote names the certificated operator." },
  { icon: FileCheck2, title: "Safety rated aircraft", body: "Ratings shown on every listing and quote." },
  { icon: Briefcase, title: "All in quotes", body: "Taxes and fees itemized before you accept." },
  { icon: Timer, title: "Fast first quotes", body: "Our desk targets a first quote within 2 hours." },
];

const STEPS = [
  { icon: MapPinned, title: "Enter your trip", body: "Route, date, time and passengers. One way, round trip or multi leg." },
  { icon: Plane, title: "Choose a class", body: "Compare light to VIP with seats, bags, range and an estimate for your route." },
  { icon: RouteIcon, title: "Add the details", body: "Bags, pets, catering, cars at both ends and anything else the crew should know." },
  { icon: Clock, title: "Get quotes and fly", body: "Operators quote, you accept one, sign the contract and track it in Trips." },
];

export default async function Home() {
  const featured = await featuredAircraft();
  return (
    <>
      <Hero />

      <section className="border-b border-platinum">
        <div className="wrap grid grid-cols-2 divide-platinum md:grid-cols-4 md:divide-x">
          {TRUST.map((t) => (
            <div key={t.title} className="flex gap-3 py-5 md:px-5 md:first:pl-0">
              <t.icon size={16} className="mt-0.5 shrink-0" />
              <div><p className="text-[13px] font-medium">{t.title}</p><p className="muted text-[12px] leading-snug">{t.body}</p></div>
            </div>
          ))}
        </div>
      </section>

      <Section eyebrow="Aircraft classes" title="Choose your class, the way you choose a car" intro="Starting hourly rates before 7.5% federal excise tax. Your estimate updates with your route." href="/book" hrefLabel="Start booking">
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {CATEGORIES.map((c) => {
            const s = CLASS_SPECS[c.slug];
            return (
              <Link key={c.slug} href={`/book?category=${c.slug}`} className="card card-hover group w-[78%] shrink-0 snap-start overflow-hidden sm:w-auto">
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
                    <span className="inline-flex items-center gap-1"><Users size={13} /> Up to {s.maxSeats}</span>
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
        <div className="wrap py-14 md:py-20">
          <p className="eyebrow">How it works</p>
          <h2 className="h2 mt-2 max-w-xl">Booked in four steps</h2>
          <ol className="mt-8 grid overflow-hidden rounded-xl border border-platinum bg-white sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-b border-platinum p-6 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
                <div className="flex items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-md border border-platinum"><s.icon size={16} /></span>
                  <span className="code text-[12px] text-palladium">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-[15px] font-semibold">{s.title}</h3>
                <p className="muted mt-1.5 text-[14px] leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="btn-secondary mt-6">See the full process <ArrowRight size={14} /></Link>
        </div>
      </section>

      <Section eyebrow="Popular routes" title="Where clients fly from Dallas" intro="Estimated for a super midsize jet. Pick a date to see quotes." href="/routes" hrefLabel="All routes">
        <div className="overflow-hidden rounded-xl border border-platinum">
          {routes.slice(0, 6).map((r) => {
            const e = tripEstimate([{ from: r.from.code, to: r.to.code }], "super-midsize");
            return (
              <div key={r.slug} className="flex items-center justify-between gap-4 border-b border-platinum px-4 py-3.5 last:border-b-0 hover:bg-mist">
                <Link href={`/routes/${r.slug}`} className="min-w-0 flex-1 sm:grid sm:grid-cols-[180px_1fr_140px] sm:items-center sm:gap-4">
                  <p className="code flex items-center gap-2 text-[15px] font-medium">{r.from.code} <ArrowRight size={13} className="text-palladium" /> {r.to.code}</p>
                  <p className="muted truncate text-[13px]">{r.from.city} to {r.to.city}{e.hours ? ` · ${hoursLabel(e.hours)}` : ""}</p>
                  <p className="code hidden text-right text-[13px] sm:block">{e.total ? `est. ${usd(e.total)}` : ""}</p>
                </Link>
                <Link href={bookHref(r.from.code, r.to.code)} className="btn-secondary btn-sm shrink-0">Book</Link>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Featured aircraft" title="Jets ready to quote" intro="Sample listings until your fleet database is imported." href="/search" hrefLabel="View the fleet">
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {featured.map((a) => <div key={a.id} className="w-[80%] shrink-0 snap-start sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)]"><AircraftCard a={a} /></div>)}
        </div>
      </Section>

      <Section eyebrow="Services" title="Private jets, airliners and air cargo" intro="Three charter lines, one booking flow. Every flight runs with a certificated operator named on your quote." href="/services" hrefLabel="All services">
        <div className="grid gap-4 md:grid-cols-3">
          {SERVICE_LINES.map((s) => {
            const Icon = SERVICE_ICONS[s.slug as ServiceSlug];
            return (
              <Link key={s.slug} href={`/${s.slug}`} className="card card-hover group flex flex-col overflow-hidden">
                <JetArt kind={s.kind === "jet" ? "jet" : s.kind === "airliner" ? "airliner" : "freighter"} category={s.kind === "jet" ? "super-midsize" : undefined} scale={s.kind === "jet" ? undefined : 0.9} className="h-36 border-b border-platinum" label={`${s.name} illustration`} />
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-2 text-[15px] font-semibold"><Icon size={16} /> {s.name}</p>
                  <p className="muted mt-1 flex-1 text-[13px] leading-relaxed">{s.intro.split(". ")[0]}.</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium">Explore {s.nav.toLowerCase()} <ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></span>
                </div>
              </Link>
            );
          })}
        </div>
      </Section>

      <section className="wrap py-12 md:py-16">
        <div className="grid items-stretch overflow-hidden rounded-xl border border-charcoal bg-ink text-white md:grid-cols-2">
          <div className="p-8 md:p-12">
            <p className="eyebrow text-white/50">Jets for sale</p>
            <h2 className="h2 mt-2 text-white">Buy or sell an approved aircraft type</h2>
            <p className="mt-3 text-[15px] text-white/70">Every listing needs proof of ownership, a signed mandate and maintenance records before it goes live.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/jets-for-sale" className="btn bg-white text-ink hover:bg-platinum">Browse jets for sale</Link>
              <Link href="/jets-for-sale/list" className="btn border border-white/25 text-white hover:border-white">List a jet</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/bombardier-global-8000-coast.webp" alt="Bombardier Global 8000 over the coast" loading="lazy" className="h-full max-h-[420px] w-full object-cover" />
        </div>
      </section>

      <Section eyebrow="Insights" title="Guides for private flyers" href="/insights" hrefLabel="All articles">
        <div className="grid gap-4 md:grid-cols-3">
          {articles.slice(0, 3).map((a) => (
            <Link key={a.slug} href={`/insights/${a.slug}`} className="card card-hover group p-5">
              <p className="eyebrow">{a.category} · {a.readMinutes} min</p>
              <h3 className="mt-3 text-[16px] font-semibold leading-snug">{a.title}</h3>
              <p className="muted mt-2 text-[14px] leading-relaxed">{a.description}</p>
            </Link>
          ))}
        </div>
      </Section>

      <section className="wrap pb-6">
        <div className="bg-grid flex flex-col items-start justify-between gap-6 rounded-xl border border-platinum p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="h2">Where are you flying next?</h2>
            <p className="muted mt-2">See an estimate for every class in seconds. No charge to request.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/book" className="btn-primary btn-lg">Book a jet <ArrowRight size={16} /></Link>
            <Link href="/search" className="btn-secondary btn-lg">View the fleet</Link>
          </div>
        </div>
      </section>
    </>
  );
}
