import type { Metadata } from "next";
import { fetApplies } from "@/lib/pricing";
import { NOTICE_LINE } from "@/lib/booking-terms";
import Link from "next/link";
import { notFound } from "next/navigation";
import { XHead, XSection, MemberBand } from "@/components/x/page";
import { routes, getRoute } from "@/content/routes";
import { bookHref } from "@/lib/content-helpers";
import { RouteMap } from "@/components/RouteMap";
import { INTL_EST_NOTE, INTL_ROUND_TRIP, hoursLabel, tripEstimate, usd } from "@/lib/pricing";
import { CATEGORIES } from "@/lib/catalog";
import { RoutePair } from "@/components/Iata";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { XFaq } from "@/components/x/page";
import { RouteGrid } from "@/components/x/RouteCard";
import { cityForAirport } from "@/content/cities";
import { aircraftTypes } from "@/content/aircraft-types";
import { fromPrice, className } from "@/lib/destinations";
import { pageMeta, faqLd } from "@/lib/seo";

export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = getRoute((await params).slug);
  if (!r) return {};
  const p = fromPrice(r.from.code, r.to.code);
  return pageMeta({
    title: `Private Jet ${r.from.city} to ${r.to.city} | ${r.from.code} to ${r.to.code}`,
    description: `Private jet charter from ${r.from.city} to ${r.to.city}: ${r.flightTime}, ${r.distanceNm.toLocaleString()} nm.${p.total ? ` One way estimates from ${usd(p.total)} ${fetApplies([{ from: r.from.code, to: r.to.code }]) ? "with tax" : "before international taxes"}.` : ""} Compare aircraft and request quotes on EXJET.`,
    path: `/routes/${r.slug}`,
    keywords: [`private jet ${r.from.city} to ${r.to.city}`, `private jet charter ${r.from.city} to ${r.to.city}`, `${r.from.city} to ${r.to.city} private jet cost`, `${r.from.code} to ${r.to.code} private jet`].map((k) => k.toLowerCase()),
  });
}

function categorySlug(label: string) {
  return CATEGORIES.find((c) => c.name.toLowerCase() === label.toLowerCase() || c.slug === label.toLowerCase())?.slug;
}

export default async function RoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRoute((await params).slug);
  if (!r) notFound();
  const others = [...routes.filter((x) => x.slug !== r.slug && (x.from.code === r.from.code || x.to.code === r.to.code)), ...routes.filter((x) => x.slug !== r.slug && x.from.code !== r.from.code && x.to.code !== r.to.code)].slice(0, 6);
  const fromCity = cityForAirport(r.from.code), toCity = cityForAirport(r.to.code);
  const p = fromPrice(r.from.code, r.to.code);
  const taxed = fetApplies([{ from: r.from.code, to: r.to.code }]);
  const fitTypes = aircraftTypes.filter((t) => r.typicalCategories.some((c) => categorySlug(c) === t.category)).slice(0, 6);
  const faq = [
    { q: `How long is a private jet flight from ${r.from.city} to ${r.to.city}?`, a: `${r.flightTime[0].toUpperCase()}${r.flightTime.slice(1)} in a super midsize jet over about ${r.distanceNm.toLocaleString()} nm. Winds and routing change it on the day.` },
    { q: `How much does a private jet from ${r.from.city} to ${r.to.city} cost?`, a: p.total ? `EXJET's one way estimate starts at about ${usd(p.total)} in a ${className(p.cls).toLowerCase()}, ${taxed ? "including the 7.5% federal excise tax" : "before the per passenger international tax on the quote"}. The operator's quote is final and lists every fee before you sign.` : `This route is quoted on request. The operator's quote lists the total with tax before you sign.` },
    { q: `Which private jets fly ${r.from.city} to ${r.to.city} nonstop?`, a: `${r.typicalCategories.join(", ")} jets fly it nonstop with normal loads.${fitTypes.length ? ` Common choices include the ${fitTypes.slice(0, 3).map((t) => t.name).join(", ")}.` : ""}` },
    { q: `How much notice do I need to book ${r.from.city} to ${r.to.city}?`, a: NOTICE_LINE },
    { q: `Which airports does this route use?`, a: `${r.from.airport} (${r.from.code}) to ${r.to.airport} (${r.to.code}). Other airports in either city can be quoted on request.` },
  ];
  const ests = CATEGORIES.map((c) => ({ c, e: tripEstimate([{ from: r.from.code, to: r.to.code }], c.slug) }));
  // Layout pass, Dec 23 2026 ("fix the popular routes wire frame and design"): the page now uses the
  // site's own header, facts, panel and route cards instead of the older generic layout.
  return (
    <>
      <JsonLd data={[breadcrumbs([["Routes", "/routes"], [`${r.from.city} to ${r.to.city}`, `/routes/${r.slug}`]]), faqLd(faq)]} />
      <XHead crumbs={[["Routes", "/routes"], [`${r.from.city} to ${r.to.city}`]]} cap="Private jet charter" title={`${r.from.city} to ${r.to.city}`}
        intro={`${r.from.airport} (${r.from.code}) to ${r.to.airport} (${r.to.code})`}
        actions={<><Link href={bookHref(r.from.code, r.to.code)} className="x-btn x-lt">Book this route</Link><Link href={bookHref(r.to.code, r.from.code)} className="x-btn x-ol">Book the return</Link></>}
        facts={[
          { k: p.total ? usd(p.total) : "Quote", v: p.total ? `One way from, ${className(p.cls).toLowerCase()}` : "One way" },
          { k: r.flightTime.replace(/^about /, ""), v: "Typical, super midsize" },
          { k: `${r.distanceNm.toLocaleString()} nm`, v: "Distance" },
          { k: r.typicalCategories.join(", "), v: "Classes that fit" },
        ]} />
      <div className="x-wrap x-rtp">
        <div>
          <div className="x-prose"><p>{r.blurb}</p></div>
          <h2>Aircraft that fit this trip</h2>
          <div className="x-chips x-rchips" style={{ paddingTop: 0 }}>
            {r.typicalCategories.map((c) => {
              const slug = categorySlug(c);
              return slug ? <Link key={c} href={`/categories/${slug}`} className="chip">{c}</Link> : <span key={c} className="chip">{c}</span>;
            })}
          </div>
          {fitTypes.length > 0 && (<>
            <h2>Jets often flown on this route</h2>
            <div className="x-chips x-rchips" style={{ paddingTop: 0 }}>{fitTypes.map((t) => <Link key={t.slug} href={`/aircraft/${t.slug}`} className="chip">{t.name}</Link>)}</div>
          </>)}
          {(fromCity || toCity) && (<>
            <h2>Airports and destinations</h2>
            <div className="x-chips x-rchips" style={{ paddingTop: 0 }}>
              {fromCity && <Link href={`/private-jet-charter/${fromCity.slug}`} className="chip">Private jet charter {fromCity.name}</Link>}
              {toCity && toCity.slug !== fromCity?.slug && <Link href={`/private-jet-charter/${toCity.slug}`} className="chip">Private jet charter {toCity.name}</Link>}
            </div>
          </>)}
          <h2>Questions</h2>
          <XFaq items={faq} />
        </div>
        <aside aria-label="One way estimates">
          <RouteMap legs={[{ from: r.from.code, to: r.to.code }]} className="h-40 w-full border-b border-line" />
          <div className="x-rtp-in">
            <RoutePair from={r.from.code} to={r.to.code} />
            <h3 style={{ marginTop: 12 }}>{ests.some(({ e }) => e.roundTrip) ? "Estimates, priced as a round trip" : "One way estimates"}</h3>
            <p>By class, {taxed ? "with 7.5% FET" : "before international taxes"}. Typical times; the operator confirms the schedule and the final price.{ests.some(({ e }) => e.roundTrip) ? ` ${INTL_ROUND_TRIP} ${INTL_EST_NOTE}` : ""}</p>
            <ul className="x-est">
              {ests.map(({ c, e }) => (
                <li key={c.slug} className={c.slug === p.cls ? "x-lo" : undefined}><span>{c.short}</span><span className="x-num">{e.total ? `${usd(e.total)} · ${hoursLabel(e.hours)}` : "Quote"}</span></li>
              ))}
            </ul>
            <Link href={bookHref(r.from.code, r.to.code)} className="x-btn" style={{ marginTop: 16 }}>Book this route</Link>
            <Link href={bookHref(r.to.code, r.from.code)} className="x-btn x-ghost">Book the return</Link>
          </div>
        </aside>
      </div>
      <XSection cap="Routes" title="More routes" href="/routes">
        <RouteGrid list={others} />
      </XSection>
      <MemberBand />
    </>
  );
}
