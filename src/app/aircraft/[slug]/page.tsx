import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { XHead, XSection, XFaq, CharterBand } from "@/components/x/page";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { aircraftTypes, getAircraftType } from "@/content/aircraft-types";
import { CATEGORIES } from "@/lib/catalog";
import { CLASS_SPECS, rateLabel, usd } from "@/lib/pricing";
import { reachFrom } from "@/lib/destinations";
import { pageMeta, faqLd } from "@/lib/seo";
import { RangeMap } from "@/components/x/RangeMap";
import { rangeForPage } from "@/lib/range-load";

export function generateStaticParams() {
  return aircraftTypes.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = getAircraftType((await params).slug);
  if (!t) return {};
  const cat = CATEGORIES.find((c) => c.slug === t.category)!;
  return pageMeta({
    title: `${t.name} Charter | ${cat.short}, ${t.seats} Seats`,
    description: `Charter a ${t.maker} ${t.name}: ${t.seats} seats, about ${t.rangeNm.toLocaleString()} nm range, ${t.standUp ? "stand up cabin" : `${t.cabinHeightFt} ft cabin`}. ${rateLabel(t.category)} before tax. Request a quote on EXJET.`,
    path: `/aircraft/${t.slug}`,
    image: t.photo,
    keywords: t.keywords,
  });
}

export default async function TypePage({ params }: { params: Promise<{ slug: string }> }) {
  const t = getAircraftType((await params).slug);
  if (!t) notFound();
  const cat = CATEGORIES.find((c) => c.slug === t.category)!;
  const rate = CLASS_SPECS[t.category].ratePerHour;
  const reach = reachFrom("KDAL", t.rangeNm);
  const rng = rangeForPage(t.slug).slice(0, 6);
  const nb = rng.filter((r) => r.nbaa);
  const same = aircraftTypes.filter((x) => x.category === t.category && x.slug !== t.slug);
  const path = `/aircraft/${t.slug}`;
  const faq = [
    { q: `How many passengers does the ${t.name} seat?`, a: `${t.seats} in a typical charter layout. Each aircraft's exact layout is on the operator's quote.` },
    { q: `How far can the ${t.name} fly nonstop?`, a: nb[0]
      ? `${nb.length > 1 ? `From ${Math.min(...nb.map((r) => r.rangeNm)).toLocaleString()} to ${Math.max(...nb.map((r) => r.rangeNm)).toLocaleString()} nm across its variants` : `About ${nb[0].rangeNm.toLocaleString()} nm`} at NBAA IFR reserves, by the published figure. Passengers, bags, winds and the airports reduce it; the operator confirms final range and any fuel stop.`
      : `About ${t.rangeNm.toLocaleString()} nm with light loads, by the manufacturer's published figure. Passengers, bags, winds and the airports reduce it; the operator plans any fuel stop.` },
    { q: `How much does it cost to charter a ${t.name}?`, a: rate ? `EXJET's published ${cat.short.toLowerCase()} rate starts at ${usd(rate)} per flight hour before the 7.5% federal excise tax. Your quote adds positioning, overnight and airport fees where they apply.` : `${cat.short} pricing depends on the aircraft and the trip, so EXJET quotes it on request.` },
    { q: `Does the ${t.name} have a stand up cabin?`, a: t.standUp ? `Yes. The cabin is about ${t.cabinHeightFt} ft tall.` : `No. The cabin is about ${t.cabinHeightFt} ft tall, typical for a light jet.` },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbs([["Aircraft", "/aircraft"], [t.name, path]]), faqLd(faq)]} />
      <XHead
        crumbs={[["Aircraft", "/aircraft"], [cat.short, `/categories/${cat.slug}`], [t.name]]}
        cap={`${t.maker} · ${cat.short}`}
        title={`${t.name} charter`}
        intro={t.blurb}
        photo={t.photo ? { src: t.photo, alt: `${t.maker} ${t.name} in flight` } : undefined}
        facts={[
          { k: "Seats", v: t.seats },
          { k: "Range", v: `${t.rangeNm.toLocaleString()} nm` },
          { k: "Cruise", v: `${t.cruiseKts} kt` },
          { k: "Cabin height", v: `${t.cabinHeightFt} ft` },
        ]}
        actions={<><Link href={`/book?category=${t.category}&aircraft=${encodeURIComponent(t.name)}`} className="x-btn x-lt">Request a {t.name}</Link><Link href="#range" className="x-btn x-ol">Range map</Link></>}
      />

      <XSection cap="Overview" title={`Why charter the ${t.name}`}>
        <div className="x-prose">
          <p>Best for: {t.bestFor.toLowerCase()}.{t.variants ? ` This page also covers the ${t.variants}.` : ""}{t.variantNote ? ` ${t.variantNote}` : ""}</p>
          <p style={{ marginTop: 12 }}>{rate ? `${cat.name} jets on EXJET start at ${usd(rate)} per flight hour before tax.` : `${cat.name} aircraft are quoted on request.`} Every quote names the operator, its FAA certificate and the total with tax before you sign.</p>
        </div>
        <p className="x-note">Manufacturer published figures, rounded. Seats are typical charter layouts. Real range depends on passengers, bags, winds and airports.</p>
      </XSection>

      <XSection cap="Range" title={`How far the ${t.name} flies`} intro="Pick the airport, passengers and bags. Rings use the maker's published NBAA IFR range." id="range">
        <RangeMap pool={rng.map((r) => r.id)} initial={rng.map((r) => r.id)} />
        {reach.length > 0 && (
          <div className="x-rm-link">
            <span>Nonstop from Dallas with light loads:</span>
            <div className="x-chips x-rchips" style={{ padding: 0 }}>
              {reach.slice(0, 12).map(({ c, nm }) => <Link key={c.slug} href={`/private-jet-charter/${c.slug}`} className="chip">{c.name} · {Math.round(nm).toLocaleString()} nm</Link>)}
            </div>
          </div>
        )}
      </XSection>

      <XSection cap="Questions" title={`${t.name} charter questions`}>
        <XFaq items={faq} />
      </XSection>

      {same.length > 0 && (
        <XSection cap={cat.short} title={`Compare ${cat.name.toLowerCase()} jets`} href="/aircraft" label="All aircraft">
          <div className="x-cards">
            {same.map((s) => (
              <Link key={s.slug} href={`/aircraft/${s.slug}`} className="x-card">
                <span className="x-cap">{s.maker}</span>
                <h3>{s.name}</h3>
                <p>{s.seats} seats · {s.rangeNm.toLocaleString()} nm · {s.cruiseKts} kt</p>
              </Link>
            ))}
          </div>
        </XSection>
      )}
      <CharterBand title={`Fly a ${t.name}`} />
    </>
  );
}
