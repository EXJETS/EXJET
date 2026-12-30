import Link from "next/link";
import type { Metadata } from "next";
import { Gauge, Luggage } from "@/components/icons";
import { XCargoBox, XGroupBox } from "./x/XServiceBox";
import { XBookBox } from "./x/XBookBox";
import { CATEGORIES } from "@/lib/catalog";
import { classesFor, type ServiceLine } from "@/lib/services";
import { SITE_URL } from "@/lib/content-helpers";
import { Steps } from "./brand/Editorial";
import { OneDesk, XFaq, XHead, XSection } from "./x/page";
import { FleetRail, HowCharter, OneWayRail, RouteRows } from "./x/cards";
import { XI } from "./x/icons";
import { G700_SRCSET } from "@/lib/service-visuals";
import { BROKER_SHORT, SINGLE_ENTITY } from "@/lib/legal";
import { cities } from "@/content/cities";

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
      <XHead cap={s.name} title={s.headline} intro={s.intro}
        crumbs={[["Home", "/"], ["Services", "/services"], [s.name]]}
        photo={s.heroImage ? { src: s.heroImage, srcSet: s.heroImage.includes("hero-g700") ? G700_SRCSET : undefined, alt: s.heroAlt ?? "" } : undefined}
        facts={s.points.map((p) => ({ k: p.title, v: p.body }))}>
        {s.kind === "airliner" ? <div className="x-svw"><XGroupBox /></div>
          : s.kind === "cargo" ? <div className="x-svw"><XCargoBox /></div>
          : <div className="x-svw"><XBookBox /></div>}
      </XHead>

      {/* Aircraft classes: the fleet cards for jets, a list for airliners and freighters */}
      {s.kind === "jet" ? (
        <XSection cap="The fleet" title="Aircraft categories" intro="Hourly, whole aircraft, before 7.5% FET." href="/fleet">
          <FleetRail />
        </XSection>
      ) : (
        <XSection cap={s.kind === "cargo" ? "Freighter classes" : "Aircraft classes"} title={s.kind === "airliner" ? "Regional, narrow body and wide body" : "Narrow body, wide body and outsize freighters"}>
          <div className="x-cards">
            {classes.map((c) => (
              <Link key={c.slug} href={`/book?service=${s.kind}&category=${c.slug}`} className="x-card">
                <h3>{c.name}</h3>
                <p>{c.types.join(", ")}</p>
                <p className="x-num">{c.seats ? `${c.seats} seats` : `${c.payloadLb?.toLocaleString()} lb`} · {c.rangeNm.toLocaleString()} nm</p>
                <span className="x-lnk">Quote on request<XI n="cr" style={{ width: 16, height: 16 }} /></span>
              </Link>
            ))}
          </div>
        </XSection>
      )}

      {s.kind === "jet" && (
        <XSection cap="Jet charter" title="How it works"><HowCharter /></XSection>
      )}

      {s.kind === "jet" && (
        <XSection cap="This week" title="Confirmed one ways" intro="Set departures. Whole aircraft, confirmed by the operator before you pay." href="/empty-legs">
          <OneWayRail />
        </XSection>
      )}

      {s.kind === "jet" && (
        <XSection cap="From Dallas" title="Popular routes" href="/routes"><RouteRows /></XSection>
      )}

      {s.kind === "jet" && (
        <XSection cap="Destinations" title="Private jet charter by city" href="/destinations" label="All destinations">
          <div className="x-chips">
            {cities.map((c) => <Link key={c.slug} href={`/private-jet-charter/${c.slug}`}>{c.name}</Link>)}
          </div>
          <p className="x-note"><Link href="/aircraft">Aircraft guide</Link>: 23 jet types, seats, range and cabin.</p>
        </XSection>
      )}

      {s.kind !== "jet" && (
        <XSection cap="How it works" title="One request">
          <Steps steps={(s.kind === "cargo"
            ? ["Route and ready date", "Freighter class", "Weight and dimensions", "Accept a quote"]
            : ["Route and dates", "Airliner class", "Group and services", "Accept a quote"]
          ).map((title) => ({ title }))} />
        </XSection>
      )}

      <XSection cap="Questions" title="Before you fly"><XFaq items={s.faqs} /></XSection>

      <OneDesk exclude={s.slug === "group-charter" ? "group" : s.slug === "cargo-charter" ? "cargo" : "charter"}
        fine={<>{BROKER_SHORT} {SINGLE_ENTITY}{s.slug === "cargo-charter" ? " Shipments must meet the operator's acceptance rules, including dangerous goods rules. EXJET does not act as a freight forwarder." : ""}</>} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

export { Luggage, Gauge };
