import Link from "next/link";
import { XHead, XSection, CharterBand } from "@/components/x/page";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { cities, REGIONS } from "@/content/cities";
import { findAirport } from "@/lib/airports";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Private Jet Charter Destinations | US, Caribbean and Europe",
  description: `Private jet charter in ${cities.length} cities: Dallas, New York, Los Angeles, Miami, Aspen, Palm Beach, Cabo, London and more. Airports, flight times and estimates.`,
  path: "/destinations",
  keywords: ["private jet charter destinations", "private jet charter near me", "private jet charter cities", "private jet airports"],
});

export default function DestinationsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([["Jet charter", "/private-jet-charter"], ["Destinations", "/destinations"]])} />
      <XHead crumbs={[["Jet charter", "/private-jet-charter"], ["Destinations"]]} cap="Private jet charter" title="Destinations" intro={`${cities.length} cities, the business aviation airports that serve them, and what it takes to fly there.`} />
      {REGIONS.map((r) => {
        const list = cities.filter((c) => c.region === r);
        if (!list.length) return null;
        return (
          <XSection key={r} cap={r} title={r === "International" ? "Mexico, Caribbean and Europe" : r}>
            <div className="x-cards">
              {list.map((c) => (
                <Link key={c.slug} href={`/private-jet-charter/${c.slug}`} className="x-card">
                  <span className="code">{c.airports.map((a) => a.code).join(" · ")}</span>
                  <h3>{c.name}</h3>
                  <p>{findAirport(c.airports[0].code)?.name}</p>
                </Link>
              ))}
            </div>
          </XSection>
        );
      })}
      <CharterBand />
    </>
  );
}
