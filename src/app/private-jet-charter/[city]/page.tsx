import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { XHead, XSection, XFaq, CharterBand } from "@/components/x/page";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { cities, getCity } from "@/content/cities";
import { aircraftTypes } from "@/content/aircraft-types";
import { findAirport } from "@/lib/airports";
import { bookHref } from "@/lib/content-helpers";
import { usd } from "@/lib/pricing";
import { CATEGORIES } from "@/lib/catalog";
import { popularFlights, className, routeBetween } from "@/lib/destinations";
import { routesFor } from "@/content/routes";
import { pageMeta, faqLd, charterServiceLd } from "@/lib/seo";

export function generateStaticParams() {
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  const ap = c.airports.slice(0, 2).map((a) => findAirport(a.code)?.name).filter(Boolean).join(", ");
  return pageMeta({
    title: `Private Jet Charter ${c.name} | ${ap}`,
    description: `Charter a private jet in ${c.name}, ${c.area}. ${c.airports.length > 1 ? `${c.airports.length} airports` : findAirport(c.airports[0].code)?.name}, flight times and one way estimates with tax included. Light jets to ultra long range.`,
    path: `/private-jet-charter/${c.slug}`,
    keywords: c.keywords,
  });
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const c = getCity((await params).city);
  if (!c) notFound();
  const codes = c.airports.map((a) => a.code);
  const primary = findAirport(codes[0])!;
  const flights = popularFlights(codes[0], codes);
  const rts = routesFor(codes);
  const near = cities.filter((x) => x.region === c.region && x.slug !== c.slug).slice(0, 6);
  const intl = c.region === "International";
  const top = flights[0], second = flights[1];
  const types = CATEGORIES.filter((k) => k.slug !== "vip").map((k) => aircraftTypes.find((t) => t.category === k.slug)).filter(Boolean);
  const path = `/private-jet-charter/${c.slug}`;

  const faq = [
    { q: `Which airport is best for a private jet in ${c.name}?`, a: `${primary.name} (${primary.code}) for most trips. ${c.airports[0].note}${c.airports.length > 1 ? ` Other options: ${c.airports.slice(1).map((a) => `${findAirport(a.code)?.name} (${a.code})`).join(", ")}.` : ""}` },
    ...(top ? [{ q: `How long is a private jet flight from ${c.name} to ${top.toCity}?`, a: `${top.time[0].toUpperCase()}${top.time.slice(1)} in a super midsize jet, ${Math.round(top.nm).toLocaleString()} nm. Winds and routing change it on the day; the operator confirms the schedule.` }] : []),
    ...(second && second.total ? [{ q: `How much is a private jet from ${c.name} to ${second.toCity}?`, a: `EXJET's one way estimate starts at about ${usd(second.total)} in a ${className(second.cls).toLowerCase()}, including the 7.5% federal excise tax. The operator's quote is final and lists every fee before you sign.` }] : []),
    { q: `Can I book a one way private jet from ${c.name}?`, a: `Yes. You pay for the trip you request, one way, round trip or multi leg. When an aircraft is already repositioning, it shows on Confirmed one ways at a lower price.` },
    ...(intl ? [{ q: `What do I need to fly private to ${c.name}?`, a: `A valid passport for every passenger and any entry documents ${c.area} requires. The operator files customs and passenger data from the details you give at booking.` }] : []),
  ];

  return (
    <>
      <JsonLd data={[
        breadcrumbs([["Jet charter", "/private-jet-charter"], ["Destinations", "/destinations"], [c.name, path]]),
        charterServiceLd({ name: `Private jet charter ${c.name}`, path, area: `${c.name}, ${c.area}`, description: c.blurb }),
        faqLd(faq),
      ]} />
      <XHead
        crumbs={[["Jet charter", "/private-jet-charter"], ["Destinations", "/destinations"], [c.name]]}
        cap="Private jet charter"
        title={`Private jet charter ${c.name}`}
        intro={c.blurb}
        facts={[
          { k: "Airports", v: String(c.airports.length) },
          { k: "Main airport", v: primary.code },
          { k: "Aircraft", v: "Light to ultra long range" },
          { k: "Estimates", v: "Include 7.5% FET" },
        ]}
        actions={<><Link href={bookHref(primary.code, "")} className="x-btn x-lt">Fly from {c.name}</Link><Link href={bookHref("", primary.code)} className="x-btn x-ol">Fly to {c.name}</Link></>}
      />

      <XSection cap="Airports" title={`Where private jets fly in ${c.name}`}>
        <div className="x-cards">
          {c.airports.map((a) => {
            const ap = findAirport(a.code);
            return (
              <div key={a.code} className="x-card">
                <span className="x-pill" style={{ alignSelf: "flex-start" }}>{a.code}</span>
                <h3>{ap?.name ?? a.code}</h3>
                <p>{a.note}</p>
                <Link href={bookHref(a.code, "")} className="x-lnk">Fly from {a.code}</Link>
              </div>
            );
          })}
        </div>
        {c.season && <p className="x-note">{c.season}</p>}
      </XSection>

      {flights.length > 0 && (
        <XSection cap="Flight times" title={`Popular private flights from ${c.name}`} intro="Typical time in a super midsize jet. Estimates are one way, from EXJET's published rates, with 7.5% FET.">
          <div className="x-dtw">
            <table className="x-dt">
              <thead><tr><th>To</th><th>Distance</th><th>Flight time</th><th>Estimate from</th></tr></thead>
              <tbody>
                {flights.map((f) => (
                  <tr key={f.to}>
                    <td><Link href={f.href}>{f.toCity}</Link> <span className="code">{f.to}</span></td>
                    <td className="n" data-label="Distance">{Math.round(f.nm).toLocaleString()} nm</td>
                    <td className="n" data-label="Flight time">{f.time.replace("about ", "")}</td>
                    <td className="n" data-label="Estimate from">{f.total ? `${usd(f.total)} · ${className(f.cls)}` : "Quote"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="x-note">Estimates only. The operator&apos;s quote is final and lists positioning, overnight and airport fees before you sign.</p>
          {rts.length > 0 && (
            <div className="x-chips x-rchips" aria-label={`${c.name} route guides`}>
              {rts.slice(0, 9).map((r) => <Link key={r.slug} href={`/routes/${r.slug}`} className="chip">{r.from.city} to {r.to.city}</Link>)}
            </div>
          )}
        </XSection>
      )}

      {flights.length === 0 && rts.length > 0 && (
        <XSection cap="Routes" title={`${c.name} routes`} href="/routes" label="All routes">
          <div className="x-cards">
            {rts.slice(0, 9).map((r) => (
              <Link key={r.slug} href={`/routes/${r.slug}`} className="x-card">
                <span className="code">{r.from.code} to {r.to.code}</span>
                <h3>{r.from.city} to {r.to.city}</h3>
                <p className="x-num">{r.distanceNm.toLocaleString()} nm · {r.flightTime}</p>
              </Link>
            ))}
          </div>
        </XSection>
      )}

      <XSection cap="Aircraft" title={`Jets for ${c.name}`} href="/aircraft" label="Aircraft guide">
        <div className="x-cards">
          {types.map((t) => t && (
            <Link key={t.slug} href={`/aircraft/${t.slug}`} className="x-card">
              <span className="x-cap">{CATEGORIES.find((k) => k.slug === t.category)?.short}</span>
              <h3>{t.name}</h3>
              <p>{t.seats} seats · {t.rangeNm.toLocaleString()} nm</p>
            </Link>
          ))}
        </div>
        <p className="x-rm-link"><Link href={`/range-map?from=${c.airports[0].code}`} className="x-lnk">See how far each jet flies from {findAirport(c.airports[0].code)?.name ?? c.name}</Link></p>
      </XSection>

      {near.length > 0 && (
        <XSection cap={c.region} title="Nearby destinations" href="/destinations" label="All destinations">
          <div className="x-chips">
            {near.map((n) => {
              const r = routeBetween(c, n);
              return <Link key={n.slug} href={`/private-jet-charter/${n.slug}`} className="chip">{n.name}{r ? ` · ${r.flightTime.replace("about ", "")}` : ""}</Link>;
            })}
          </div>
        </XSection>
      )}

      <XSection cap="Questions" title={`Flying private in ${c.name}`}>
        <XFaq items={faq} />
      </XSection>

      <CharterBand title={`Fly private from ${c.name}`} />
    </>
  );
}
