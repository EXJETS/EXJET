import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Gauge, Luggage, Package, Users } from "lucide-react";
import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { JetArt } from "./JetArt";
import { CATEGORIES } from "@/lib/catalog";
import { CLASS_SPECS, hoursLabel, rateLabel, tripEstimate, usd } from "@/lib/pricing";
import { SERVICE_LINES, classesFor, type ServiceLine } from "@/lib/services";
import { routes } from "@/content/routes";
import { SITE_URL, bookHref } from "@/lib/content-helpers";
import { RoutePair } from "./Iata";

// Builds each landing page's metadata from its service line, so every page
// has its own title, description, canonical URL and social card.
export function serviceMetadata(s: ServiceLine): Metadata {
  const url = `/${s.slug}`;
  return {
    title: { absolute: `${s.seoTitle} | EXJET` },
    description: s.seoDescription,
    keywords: s.keywords,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: s.seoTitle, description: s.seoDescription, siteName: "EXJET", images: [s.heroImage ?? "/images/hero-g700-1280.webp"] },
    twitter: { card: "summary_large_image", title: s.seoTitle, description: s.seoDescription },
  };
}

export function ServiceLanding({ s }: { s: ServiceLine }) {
  const url = `${SITE_URL}/${s.slug}`;
  const others = SERVICE_LINES.filter((x) => x.kind !== s.kind);
  const classes = classesFor(s.kind);
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Service", "@id": `${url}#service`,
      name: s.name, serviceType: s.name, description: s.seoDescription, url, areaServed: "Worldwide",
      provider: { "@type": "Organization", name: "EXJET", url: SITE_URL },
      hasOfferCatalog: {
        "@type": "OfferCatalog", name: `${s.name} aircraft classes`,
        itemListElement: (s.kind === "jet" ? CATEGORIES.map((c) => c.name) : classes.map((c) => c.name)).map((n) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: `${n} ${s.kind === "cargo" ? "cargo charter" : "charter"}` } })),
      },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
        { "@type": "ListItem", position: 3, name: s.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-platinum bg-ink text-white">
        {s.heroImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.heroImage} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_30%] opacity-80" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/60 to-ink lg:bg-gradient-to-r lg:from-ink/90 lg:via-ink/50 lg:to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />
        )}
        <div className="wrap grid gap-6 py-8 lg:grid-cols-[1fr_440px] lg:items-center lg:gap-10 lg:py-20">
          <div>
            <nav aria-label="Breadcrumb" className="text-[13px] text-white/60">
              <Link href="/" className="hover:text-white">Home</Link> <span className="mx-1">/</span> <Link href="/services" className="hover:text-white">Services</Link> <span className="mx-1">/</span> <span className="text-white">{s.name}</span>
            </nav>
            <span className="metal-rule mt-4 hidden lg:block" aria-hidden />
            <h1 className="h1 mt-4 text-white">{s.headline}</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75 lg:mt-4 lg:text-[17px]">{s.intro}</p>
            <ul className="mt-6 hidden max-w-xl gap-2 sm:grid-cols-2 lg:grid">
              {s.uses.map((u) => <li key={u} className="flex items-start gap-2 text-[14px] text-white/85"><Check size={16} className="mt-0.5 shrink-0" /> {u}</li>)}
            </ul>
            {!s.heroImage && <JetArt kind={s.kind === "cargo" ? "freighter" : "airliner"} scale={1} dark className="mt-8 hidden h-40 max-w-xl lg:grid" label={`${s.name} illustration`} />}
          </div>
          <div className="text-ink"><MobileSearch service={s.kind} /><div className="hidden lg:block"><BookingWidget variant="card" service={s.kind} /></div></div>
        </div>
      </section>

      {/* Points */}
      <section className="border-b border-platinum">
        <div className="wrap grid grid-cols-2 gap-x-4 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-platinum">
          {s.points.map((p) => (
            <div key={p.title} className="py-4 lg:px-5 lg:py-6 lg:first:pl-0">
              <p className="text-[14px] font-semibold">{p.title}</p>
              <p className="muted mt-1 text-[13px] leading-snug">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Classes */}
      <section className="wrap py-10 lg:py-16">
        <p className="eyebrow">{s.kind === "cargo" ? "Freighter classes" : "Aircraft classes"}</p>
        <h2 className="h2 mt-2">{s.kind === "jet" ? "From light jets to ultra long range" : s.kind === "airliner" ? "From regional jets to large widebodies" : "From express freighters to outsize lift"}</h2>
        <div className="mt-8 overflow-hidden rounded-lg border border-platinum">
          <div className="hidden grid-cols-[1.4fr_1.6fr_120px_120px_150px] gap-4 border-b border-platinum bg-mist px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.06em] text-palladium lg:grid">
            <span>Class</span><span>Example aircraft</span><span>{s.kind === "cargo" ? "Payload" : "Seats"}</span><span>Range</span><span className="text-right">{s.kind === "jet" ? "From" : "Price"}</span>
          </div>
          {s.kind === "jet"
            ? CATEGORIES.map((c) => {
                const spec = CLASS_SPECS[c.slug];
                return (
                  <Row key={c.slug} name={c.name} art={<JetArt category={c.slug} className="h-12 w-20 rounded-md" />} examples={c.types.slice(0, 3).join(", ")}
                    cap={<><Users size={13} /> {spec.maxSeats}</>} range={spec.rangeNm} price={rateLabel(c.slug)} href={`/book?category=${c.slug}`} />
                );
              })
            : classes.map((c) => (
                <Row key={c.slug} name={c.name} art={<JetArt kind={s.kind === "cargo" ? "freighter" : "airliner"} scale={c.scale} className="h-12 w-20 rounded-md" />} examples={c.examples.join(", ")}
                  cap={c.seats ? <><Users size={13} /> {c.seats}</> : <><Package size={13} /> {c.payloadLb?.toLocaleString()} lb</>} range={c.rangeNm} price="Quote on request"
                  href={`/book?service=${s.kind}&category=${c.slug}`} />
              ))}
        </div>
        <p className="muted mt-3 text-[12px]">{s.kind === "jet" ? "Starting hourly rates before 7.5% federal excise tax. " : "Typical figures. "}Capacity and range vary by aircraft and configuration.</p>
      </section>

      {/* Routes, private jets only */}
      {s.kind === "jet" && (
        <section className="border-y border-platinum bg-mist">
          <div className="wrap py-10 lg:py-16">
            <p className="eyebrow">Popular routes</p>
            <h2 className="h2 mt-2">Private jet charter from Dallas</h2>
            <div className="mt-8 overflow-hidden rounded-lg border border-platinum bg-white">
              {routes.slice(0, 6).map((r) => {
                const e = tripEstimate([{ from: r.from.code, to: r.to.code }], "super-midsize");
                return (
                  <div key={r.slug} className="flex items-center justify-between gap-4 border-b border-platinum px-4 py-3 last:border-b-0">
                    <Link href={`/routes/${r.slug}`} className="min-w-0 flex-1 hover:underline">
                      <RoutePair from={r.from.code} to={r.to.code} /> <span className="muted block text-[13px] lg:inline">{r.from.city} to {r.to.city}{e.hours ? ` · ${hoursLabel(e.hours)}` : ""}{e.total ? ` · est. ${usd(e.total)}` : ""}</span>
                    </Link>
                    <Link href={bookHref(r.from.code, r.to.code)} className="btn-secondary btn-sm shrink-0">Book</Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="wrap py-10 lg:py-16">
        <p className="eyebrow">How it works</p>
        <h2 className="h2 mt-2">One request, quotes from certificated operators</h2>
        <ol className="mt-8 grid overflow-hidden rounded-lg border border-platinum sm:grid-cols-2 lg:grid-cols-4">
          {(s.kind === "cargo"
            ? ["Enter the route and ready date", "Choose a freighter class", "Add weight, pieces and dimensions", "Compare quotes and book"]
            : s.kind === "airliner"
              ? ["Enter the route and dates", "Choose an airliner class", "Add group size and services", "Compare quotes and book"]
              : ["Enter the route and dates", "Choose a class and see an estimate", "Add bags, pets and services", "Compare quotes and book"]
          ).map((t, i) => (
            <li key={t} className="border-b border-platinum p-5 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
              <span className="code text-[12px] text-palladium">0{i + 1}</span>
              <p className="mt-2 text-[15px] font-semibold lg:mt-3">{t}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section className="border-t border-platinum">
        <div className="wrap grid gap-6 py-10 lg:grid-cols-[320px_1fr] lg:gap-8 lg:py-16">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 className="h2 mt-2">{s.name} FAQ</h2>
          </div>
          <div className="divide-y divide-platinum rounded-lg border border-platinum">
            {s.faqs.map((f) => (
              <details key={f.q} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                  <h3>{f.q}</h3><ChevronDown size={16} className="shrink-0 transition group-open:rotate-180" />
                </summary>
                <p className="muted mt-2 text-[14px] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Other services */}
      <section className="wrap pb-10 lg:pb-12">
        <div className="grid gap-3 sm:grid-cols-2">
          {others.map((o) => (
            <Link key={o.slug} href={`/${o.slug}`} className="card card-hover group flex items-center justify-between gap-4 p-5">
              <span><span className="eyebrow block">Also from EXJET</span><span className="mt-1 block text-[16px] font-semibold">{o.name}</span><span className="muted block text-[13px]">{o.intro.split(". ")[0]}.</span></span>
              <ArrowUpRight size={16} className="shrink-0 text-palladium group-hover:text-ink" />
            </Link>
          ))}
        </div>
        <p className="muted mt-6 text-[12px] leading-relaxed">EXJET is a marketplace booking platform, not an air carrier. Each flight is operated by the certificated operator named in your quote, which holds operational control.</p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

function Row({ name, art, examples, cap, range, price, href }: { name: string; art: React.ReactNode; examples: string; cap: React.ReactNode; range: number; price: string; href: string }) {
  return (
    <Link href={href} className="group grid grid-cols-[80px_1fr] items-center gap-x-4 gap-y-1 border-b border-platinum px-4 py-3 last:border-b-0 hover:bg-mist lg:grid-cols-[1.4fr_1.6fr_120px_120px_150px] lg:gap-4">
      <span className="row-span-3 flex items-center gap-3 lg:row-span-1">{art}<span className="hidden text-[14px] font-semibold lg:inline">{name}</span></span>
      <span className="text-[14px] font-semibold lg:hidden">{name}</span>
      <span className="muted truncate text-[13px]">{examples}</span>
      <span className="col-start-2 flex items-center justify-between gap-2 text-[12px] lg:hidden">
        <span className="code inline-flex items-center gap-1 text-graphite">{cap} · {range.toLocaleString()} nm</span>
        <span className="code font-medium">{price}</span>
      </span>
      <span className="hidden items-center gap-1 text-[13px] lg:inline-flex"><span className="code inline-flex items-center gap-1">{cap}</span></span>
      <span className="code hidden text-[13px] lg:block">{range.toLocaleString()} nm</span>
      <span className="code hidden items-center justify-end gap-1 text-right text-[13px] font-medium lg:flex">{price} <ArrowRight size={13} className="text-palladium group-hover:text-ink" /></span>
    </Link>
  );
}

export { Luggage, Gauge };
