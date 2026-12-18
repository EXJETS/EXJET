import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ChevronDown, Gauge, Luggage } from "@/components/icons";
import { CabinSeat, JetCargo } from "@/components/icons";
import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { XCargoBox, XGroupBox } from "./x/XServiceBox";
import { JetArt } from "./JetArt";
import { CATEGORIES } from "@/lib/catalog";
import { CLASS_SPECS, hoursLabel, rateLabel, tripEstimate, usd } from "@/lib/pricing";
import { classesFor, type ServiceLine } from "@/lib/services";
import { routes } from "@/content/routes";
import { SITE_URL, bookHref } from "@/lib/content-helpers";
import { RoutePair } from "./Iata";
import { EditorialHero, ServiceTiles, Steps } from "./brand/Editorial";
import { G700_SRCSET } from "@/lib/service-visuals";
import { BROKER_SHORT, SINGLE_ENTITY } from "@/lib/legal";

// Builds each landing page's metadata from its service line, so every page
// has its own title, description, canonical URL and social card.
export function serviceMetadata(s: ServiceLine): Metadata {
  const url = `/${s.slug}`;
  return {
    title: { absolute: `${s.seoTitle} | EXJET` },
    description: s.seoDescription,
    keywords: s.keywords,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: s.seoTitle, description: s.seoDescription, siteName: "EXJET", images: ["/brand/exjet-og.jpg"] },
    twitter: { card: "summary_large_image", title: s.seoTitle, description: s.seoDescription },
  };
}

export function ServiceLanding({ s }: { s: ServiceLine }) {
  const url = `${SITE_URL}/${s.slug}`;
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
      <EditorialHero size="md" eyebrow={s.name} title={s.headline} intro={s.intro}
        crumbs={[["Home", "/"], ["Services", "/services"], [s.name]]}
        visual={s.heroImage ? { kind: "photo", src: s.heroImage, srcSet: s.heroImage.includes("hero-g700") ? G700_SRCSET : undefined, alt: s.heroAlt ?? "" } : undefined}>
        {s.kind === "airliner" ? <div className="x-svw"><XGroupBox /></div>
          : s.kind === "cargo" ? <div className="x-svw"><XCargoBox /></div>
          : <><MobileSearch service={s.kind} /><div className="hidden text-ink lg:block"><BookingWidget variant="bar" service={s.kind} /></div></>}
      </EditorialHero>

      {/* Points */}
      <section className="wrap">
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {s.points.map((p, i) => (
            <div key={p.title} className={`py-6 lg:px-8 lg:py-10 lg:first:pl-0 ${i < 2 ? "border-b border-line lg:border-b-0" : ""} ${i % 2 === 0 ? "pr-4" : "pl-4 lg:pl-8"}`}>
              <p className="text-[19px] font-light leading-tight tracking-[-0.015em] lg:text-[24px]">{p.title}</p>
              <p className="muted mt-2 text-[13px] leading-snug">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Classes */}
      <section className="wrap border-t border-line py-12 lg:py-24">
        <p className="eyebrow">{s.kind === "cargo" ? "Freighter classes" : "Aircraft classes"}</p>
        <h2 className="mt-3 h2">{s.kind === "jet" ? "From light jets to ultra long range" : s.kind === "airliner" ? "Regional, narrow body and wide body" : "Narrow body, wide body and outsize freighters"}</h2>
        <div className="mt-10 border-t border-ink">
          <div className="hidden grid-cols-[1.4fr_1.6fr_120px_120px_150px] gap-4 border-b border-line px-0 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-palladium lg:grid">
            <span>Class</span><span>Example aircraft</span><span>{s.kind === "cargo" ? "Payload" : "Seats"}</span><span>Range</span><span className="text-right">{s.kind === "jet" ? "From" : "Price"}</span>
          </div>
          {s.kind === "jet"
            ? CATEGORIES.map((c) => {
                const spec = CLASS_SPECS[c.slug];
                return (
                  <Row key={c.slug} name={c.name} art={<JetArt category={c.slug} className="h-12 w-20 rounded-md" />} examples={c.types.slice(0, 3).join(", ")}
                    cap={<><CabinSeat size={13} /> {spec.maxSeats}</>} range={spec.rangeNm} price={rateLabel(c.slug)} href={`/book?category=${c.slug}`} />
                );
              })
            : classes.map((c) => (
                <Row key={c.slug} name={c.name} art={<JetArt kind={s.kind === "cargo" ? "freighter" : "airliner"} scale={c.scale} className="h-12 w-20 rounded-md" />} examples={c.types.join(", ")}
                  cap={c.seats ? <><CabinSeat size={13} /> {c.seats}</> : <><JetCargo size={13} /> {c.payloadLb?.toLocaleString()} lb</>} range={c.rangeNm} price="Quote on request"
                  href={`/book?service=${s.kind}&category=${c.slug}`} />
              ))}
        </div>
        <p className="muted mt-3 text-[12px]">{s.kind === "jet" ? "Hourly, before 7.5% FET." : "Typical figures."}</p>
      </section>

      {/* Routes, private jets only */}
      {s.kind === "jet" && (
        <section className="bg-mist">
          <div className="wrap py-12 lg:py-24">
            <p className="eyebrow">Popular routes</p>
            <h2 className="mt-3 h2">From Dallas</h2>
            <div className="mt-10 grid grid-cols-1 border-t border-ink lg:grid-cols-2 lg:gap-x-10">
              {routes.slice(0, 6).map((r) => {
                const e = tripEstimate([{ from: r.from.code, to: r.to.code }], "super-midsize");
                return (
                  <div key={r.slug} className="flex min-w-0 items-center justify-between gap-4 border-b border-line py-4">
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

      {/* Confirmed one ways sit under Charter (EXJET, Dec 16 2026). */}
      {s.kind === "jet" && (
        <section className="wrap pt-12 lg:pt-24">
          <Link href="/empty-legs" className="group grid gap-8 bg-navy px-6 py-10 text-white sm:px-10 lg:grid-cols-[1fr_auto] lg:items-end lg:px-14 lg:py-16">
            <div>
              <p className="caption-light">Within charter</p>
              <h2 className="mt-5 text-[32px] font-light leading-[1.08] tracking-[-0.028em] lg:text-[48px]">Confirmed one ways</h2>
              <span className="coachline-light mt-6" aria-hidden />
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/70">Point to point flights. Whole aircraft, confirmed by the operator before you pay.</p>
            </div>
            <span className="btn-light btn-lg w-full sm:w-auto">View flights <ArrowRight size={16} /></span>
          </Link>
        </section>
      )}

      {/* How it works */}
      <section className="wrap py-12 lg:py-24">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 h2">One request</h2>
        <div className="mt-10">
          <Steps steps={(s.kind === "cargo"
            ? ["Route and ready date", "Freighter class", "Weight and dimensions", "Accept a quote"]
            : s.kind === "airliner"
              ? ["Route and dates", "Airliner class", "Group and services", "Accept a quote"]
              : ["Route and dates", "Class and estimate", "Bags and services", "Accept a quote"]
          ).map((title) => ({ title }))} />
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-mist">
        <div className="wrap grid gap-6 py-12 lg:grid-cols-[360px_1fr] lg:gap-10 lg:py-24">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 className="mt-3 h2">Before you fly</h2>
          </div>
          <div className="divide-y divide-line border-y border-ink">
            {s.faqs.map((f) => (
              <details key={f.q} className="group py-5">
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
      <section className="wrap py-12 lg:py-24">
        <p className="eyebrow">Also from EXJET</p>
        <h2 className="mt-3 h2">One desk for all of it</h2>
        <div className="mt-8"><ServiceTiles exclude="charter" compact /></div>
        <p className="muted mt-8 text-[12px] leading-relaxed">{BROKER_SHORT} {SINGLE_ENTITY}{s.slug === "cargo-charter" ? " Shipments must meet the operator's acceptance rules, including dangerous goods rules. EXJET does not act as a freight forwarder." : ""}</p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

function Row({ name, art, examples, cap, range, price, href }: { name: string; art: React.ReactNode; examples: string; cap: React.ReactNode; range: number; price: string; href: string }) {
  return (
    <Link href={href} className="group grid grid-cols-[80px_1fr] items-center gap-x-4 gap-y-1 border-b border-line px-4 py-3 last:border-b-0 hover:bg-mist lg:grid-cols-[1.4fr_1.6fr_120px_120px_150px] lg:gap-4">
      <span className="row-span-3 flex items-center gap-3 lg:row-span-1">{art}<span className="hidden text-[14px] font-semibold lg:inline">{name}</span></span>
      <span className="text-[14px] font-semibold lg:hidden">{name}</span>
      <span className="muted text-[13px]">{examples}</span>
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
