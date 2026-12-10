import Link from "next/link";
import { ArrowRight, Search, FileText, ShieldCheck, MessagesSquare, Plane } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { AircraftCard } from "@/components/AircraftCard";
import { Photo } from "@/components/Photo";
import { CATEGORIES, SERVICES } from "@/lib/catalog";
import { featuredAircraft, categoryCounts } from "@/lib/data";
import { routes } from "@/content/routes";
import { articles } from "@/content/articles";
import { SERVICE_ICONS, searchHref } from "@/lib/content-helpers";

export const dynamic = "force-dynamic";

const CATEGORY_PHOTO: Record<string, string | null> = {
  "super-midsize": "/images/bombardier-challenger-3500-water.webp",
  "ultra-long-range": "/images/gulfstream-g700-water.webp",
  heavy: null, light: null, midsize: null, vip: null,
};

const STEPS = [
  { icon: Search, title: "Search", body: "Enter your route, date and party size. Browse jets by category, cabin and range." },
  { icon: FileText, title: "Request quotes", body: "Send one request. Certificated operators quote the aircraft that fits your trip." },
  { icon: ShieldCheck, title: "Compare and accept", body: "See aircraft, year, safety rating and all in price side by side, then accept one." },
  { icon: MessagesSquare, title: "Fly and stay in touch", body: "Sign the operator's contract, share your manifest and chat with the desk in your trip." },
];

export default async function Home() {
  const [featured, counts] = await Promise.all([featuredAircraft(), categoryCounts()]);
  return (
    <>
      <Hero />

      <Section eyebrow="Browse by category" title="Every size of jet, from light to VIP" href="/search" hrefLabel="Search all jets">
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="group w-[62%] shrink-0 snap-start sm:w-auto">
              <div className="overflow-hidden rounded-2xl ring-1 ring-platinum">
                <Photo src={CATEGORY_PHOTO[c.slug]} alt={`${c.name} jet`} label={c.name} ratio="aspect-[4/5]" className="transition duration-500 group-hover:scale-[1.03]" />
              </div>
              <p className="mt-3 font-semibold">{c.name}</p>
              <p className="muted text-[13px]">{c.seats} · {counts[c.slug] ?? 0} listed</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section eyebrow="Featured aircraft" title="Jets ready to quote" intro="Sample listings until your fleet database is imported." href="/search">
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((a) => <AircraftCard key={a.id} a={a} />)}
        </div>
      </Section>

      <section className="bg-mist">
        <div className="wrap py-14 md:py-20">
          <p className="eyebrow">How it works</p>
          <h2 className="h2 mt-2 max-w-xl">Book a private jet the way you book everything else</h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white"><s.icon size={20} /></span>
                  <span className="text-[13px] font-semibold text-palladium">0{i + 1}</span>
                </div>
                <h3 className="h3 mt-5">{s.title}</h3>
                <p className="muted mt-2 text-[15px] leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="btn-secondary mt-8">See the full process <ArrowRight size={16} /></Link>
        </div>
      </section>

      <Section eyebrow="Popular routes" title="Where clients fly from Dallas and beyond" href="/routes" hrefLabel="All routes">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {routes.slice(0, 6).map((r) => (
            <div key={r.slug} className="card flex items-center justify-between gap-4 p-5">
              <Link href={`/routes/${r.slug}`} className="min-w-0">
                <p className="flex items-center gap-2 text-[17px] font-semibold">{r.from.code} <Plane size={15} className="text-palladium" /> {r.to.code}</p>
                <p className="muted truncate text-[14px]">{r.from.city} to {r.to.city} · {r.flightTime}</p>
              </Link>
              <Link href={searchHref(r.from.code, r.to.code)} className="btn-secondary btn-sm shrink-0">Search</Link>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Beyond charter" title="One platform for the whole aircraft lifecycle" href="/services" hrefLabel="All services">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => {
            const Icon = SERVICE_ICONS[s.slug];
            return (
              <Link key={s.slug} href={`/services/${s.slug}`} className="card group p-5 transition hover:ring-ink">
                <Icon size={22} strokeWidth={1.6} />
                <p className="mt-4 font-semibold">{s.name}</p>
                <p className="muted mt-1 text-[14px] leading-relaxed">{s.tagline}</p>
              </Link>
            );
          })}
        </div>
      </Section>

      <section className="wrap py-12 md:py-16">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-ink text-white md:grid-cols-2">
          <div className="p-8 md:p-12">
            <p className="eyebrow text-white/60">Jets for sale</p>
            <h2 className="h2 mt-2">Buy or sell an approved aircraft type</h2>
            <p className="mt-3 text-white/75">Every listing needs proof of ownership, a signed mandate and maintenance records before it goes live.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/jets-for-sale" className="btn bg-white text-ink hover:bg-platinum">Browse jets for sale</Link>
              <Link href="/jets-for-sale/list" className="btn ring-1 ring-white/40 hover:ring-white">List a jet</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/bombardier-global-8000-coast.webp" alt="Bombardier Global 8000 over the coast" loading="lazy" className="h-full max-h-[420px] w-full object-cover" />
        </div>
      </section>

      <Section eyebrow="Insights" title="Guides for private flyers" href="/insights" hrefLabel="All articles">
        <div className="grid gap-6 md:grid-cols-3">
          {articles.slice(0, 3).map((a) => (
            <Link key={a.slug} href={`/insights/${a.slug}`} className="group">
              <p className="eyebrow">{a.category} · {a.readMinutes} min read</p>
              <h3 className="h3 mt-2 group-hover:underline">{a.title}</h3>
              <p className="muted mt-2 text-[15px] leading-relaxed">{a.description}</p>
            </Link>
          ))}
        </div>
      </Section>

      <section className="wrap pb-4">
        <div className="card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="h2">Ready when you are</h2>
            <p className="muted mt-2">Create an account once, verify your identity, and request any jet in minutes.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/signup" className="btn-primary">Create account</Link>
            <Link href="/search" className="btn-secondary">Search jets</Link>
          </div>
        </div>
      </section>
    </>
  );
}
