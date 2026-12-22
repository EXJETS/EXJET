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

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const label = (r: string) => (r === "International" ? "Mexico, Caribbean and Europe" : r);

export default function DestinationsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([["Jet charter", "/private-jet-charter"], ["Destinations", "/destinations"]])} />
      <XHead crumbs={[["Jet charter", "/private-jet-charter"], ["Destinations"]]} cap="Private jet charter" title="Destinations" intro={`${cities.length} cities, the business aviation airports that serve them, and what it takes to fly there.`} />
      {/* Layout pass, Dec 22 2026: one section, regions as groups. */}
      <XSection cap={`${cities.length} cities`} title="By region">
        <nav className="x-chips x-jump" aria-label="Regions">
          {REGIONS.filter((r) => cities.some((c) => c.region === r)).map((r) => <a key={r} href={`#${slug(r)}`} className="chip">{label(r)}</a>)}
        </nav>
        {REGIONS.map((r) => {
          const list = cities.filter((c) => c.region === r);
          if (!list.length) return null;
          return (
            <div key={r} id={slug(r)} className="x-grp">
              <h3>{label(r)}<span>{list.length} {list.length > 1 ? "cities" : "city"}</span></h3>
              <div className="x-cards">
                {list.map((c) => (
                  <Link key={c.slug} href={`/private-jet-charter/${c.slug}`} className="x-card">
                    <span className="code">{c.airports.map((a) => a.code).join(" · ")}</span>
                    <h4>{c.name}</h4>
                    <p>{findAirport(c.airports[0].code)?.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </XSection>
      <CharterBand />
    </>
  );
}
