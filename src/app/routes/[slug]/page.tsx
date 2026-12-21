import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { XHead, XSection, MemberBand } from "@/components/x/page";
import { routes, getRoute } from "@/content/routes";
import { bookHref } from "@/lib/content-helpers";
import { RouteMap } from "@/components/RouteMap";
import { hoursLabel, tripEstimate, usd } from "@/lib/pricing";
import { CATEGORIES } from "@/lib/catalog";
import { RoutePair } from "@/components/Iata";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { XFaq } from "@/components/x/page";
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
    description: `Private jet charter from ${r.from.city} to ${r.to.city}: ${r.flightTime}, ${r.distanceNm.toLocaleString()} nm.${p.total ? ` One way estimates from ${usd(p.total)} with tax.` : ""} Compare aircraft and request quotes on EXJET.`,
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
  const fitTypes = aircraftTypes.filter((t) => r.typicalCategories.some((c) => categorySlug(c) === t.category)).slice(0, 6);
  const faq = [
    { q: `How long is a private jet flight from ${r.from.city} to ${r.to.city}?`, a: `${r.flightTime[0].toUpperCase()}${r.flightTime.slice(1)} in a super midsize jet over about ${r.distanceNm.toLocaleString()} nm. Winds and routing change it on the day.` },
    { q: `How much does a private jet from ${r.from.city} to ${r.to.city} cost?`, a: p.total ? `EXJET's one way estimate starts at about ${usd(p.total)} in a ${className(p.cls).toLowerCase()}, including the 7.5% federal excise tax. The operator's quote is final and lists every fee before you sign.` : `This route is quoted on request. The operator's quote lists the total with tax before you sign.` },
    { q: `Which private jets fly ${r.from.city} to ${r.to.city} nonstop?`, a: `${r.typicalCategories.join(", ")} jets fly it nonstop with normal loads.${fitTypes.length ? ` Common choices include the ${fitTypes.slice(0, 3).map((t) => t.name).join(", ")}.` : ""}` },
    { q: `Which airports does this route use?`, a: `${r.from.airport} (${r.from.code}) to ${r.to.airport} (${r.to.code}). Other airports in either city can be quoted on request.` },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbs([["Routes", "/routes"], [`${r.from.city} to ${r.to.city}`, `/routes/${r.slug}`]]), faqLd(faq)]} />
      <XHead crumbs={[["Routes", "/routes"], [`${r.from.code} to ${r.to.code}`]]} cap="Private jet charter" title={`${r.from.city} to ${r.to.city}`} intro={`${r.from.airport} (${r.from.code}) to ${r.to.airport} (${r.to.code})`} />
    <div className="x-wrap x-body">
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="max-w-2xl text-[17px] leading-relaxed text-charcoal">{r.blurb}</p>
          <div className="x-led" style={{ marginTop: 24 }}>
            <div><b className="x-num">{r.distanceNm.toLocaleString()} nm</b><span>Approximate distance</span></div>
            <div><b className="x-num">{r.flightTime}</b><span>Typical in a super midsize</span></div>
            <div><b className="x-num">{r.typicalCategories.length}</b><span>Categories that fit</span></div>
          </div>
          <h2 className="h2 mt-12">Aircraft that fit this trip</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {r.typicalCategories.map((c) => {
              const slug = categorySlug(c);
              return slug ? <Link key={c} href={`/categories/${slug}`} className="chip">{c}</Link> : <span key={c} className="chip">{c}</span>;
            })}
          </div>
          <p className="muted mt-6 text-[13px]">Typical times. The operator confirms the schedule.</p>
          {fitTypes.length > 0 && (<>
            <h2 className="h2 mt-12">Jets often flown on this route</h2>
            <div className="mt-4 flex flex-wrap gap-2">{fitTypes.map((t) => <Link key={t.slug} href={`/aircraft/${t.slug}`} className="chip">{t.name}</Link>)}</div>
          </>)}
          {(fromCity || toCity) && (<>
            <h2 className="h2 mt-12">Airports and destinations</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {fromCity && <Link href={`/private-jet-charter/${fromCity.slug}`} className="chip">Private jet charter {fromCity.name}</Link>}
              {toCity && toCity.slug !== fromCity?.slug && <Link href={`/private-jet-charter/${toCity.slug}`} className="chip">Private jet charter {toCity.name}</Link>}
            </div>
          </>)}
          <h2 className="h2 mt-12">Questions</h2>
          <div className="mt-2"><XFaq items={faq} /></div>
        </div>
        <aside className="card self-start overflow-hidden lg:sticky lg:top-24">
          <RouteMap legs={[{ from: r.from.code, to: r.to.code }]} className="h-40 w-full border-b border-line" />
          <div className="p-5">
          <RoutePair from={r.from.code} to={r.to.code} />
          <p className="muted mt-1 text-[13px]">One way estimates by class, with 7.5% FET.</p>
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line text-[13px]">
            {CATEGORIES.map((c) => {
              const e = tripEstimate([{ from: r.from.code, to: r.to.code }], c.slug);
              return <li key={c.slug} className="flex items-center justify-between gap-3 px-3 py-2"><span>{c.short}</span><span className="code text-right">{e.total ? `${usd(e.total)} · ${hoursLabel(e.hours)}` : "Quote"}</span></li>;
            })}
          </ul>
          <Link href={bookHref(r.from.code, r.to.code)} className="btn-primary mt-5 w-full">Book this route <ArrowRight size={16} /></Link>
          <Link href={bookHref(r.to.code, r.from.code)} className="btn-secondary mt-3 w-full">Book the return</Link>
          </div>
        </aside>
      </div>
    </div>
      <XSection cap="Routes" title="More routes" href="/routes">
        <div className="x-cards">
          {others.map((o) => (
            <Link key={o.slug} href={`/routes/${o.slug}`} className="x-card">
              <RoutePair from={o.from.code} to={o.to.code} />
              <h3>{o.from.city} to {o.to.city}</h3>
            </Link>
          ))}
        </div>
      </XSection>
      <MemberBand />
    </>
  );
}
