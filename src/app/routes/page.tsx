import Link from "next/link";
import { routes } from "@/content/routes";
import { XHead, XSection, CharterBand } from "@/components/x/page";
import { XI } from "@/components/x/icons";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Popular Private Jet Routes | Flight Times and Costs",
  description: `${routes.length} popular private jet charter routes from Dallas, New York, Los Angeles, Houston, Miami and more: distances, flight times, aircraft that fit and one way estimates.`,
  path: "/routes",
  keywords: ["private jet routes", "private jet flight times", "private jet cost by route", "popular private jet routes"],
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function RoutesPage() {
  const groups = new Map<string, typeof routes>();
  for (const r of routes) groups.set(r.from.city, [...(groups.get(r.from.city) ?? []), r]);
  const order = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <>
      <JsonLd data={breadcrumbs([["Routes", "/routes"]])} />
      <XHead crumbs={[["Routes"]]} cap="Routes" title="Popular private jet routes" intro="Flight times, the aircraft that fit and one way estimates with tax. Pick a route to price it." />
      {/* Layout pass, Dec 22 2026: one section, departure cities as groups,
          with a jump list, instead of 14 stacked sections. */}
      <XSection cap={`${routes.length} routes`} title="By departure city">
        <nav className="x-chips x-jump" aria-label="Departure cities">
          {order.map(([city]) => <a key={city} href={`#from-${slug(city)}`} className="chip">{city}</a>)}
        </nav>
        {order.map(([city, list]) => (
          <div key={city} id={`from-${slug(city)}`} className="x-grp">
            <h3>From {city}<span>{list.length} route{list.length > 1 ? "s" : ""}</span></h3>
            <div className="x-cards">
              {list.map((r) => (
                <Link key={r.slug} href={`/routes/${r.slug}`} className="x-card">
                  <span className="x-p" style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="x-pill">{r.from.code}</span><XI n="plane" style={{ width: 16, height: 16, color: "var(--ink2)" }} /><span className="x-pill">{r.to.code}</span></span>
                  <h4>{r.from.city} to {r.to.city}</h4>
                  <p className="x-num">{r.distanceNm.toLocaleString()} nm · {r.flightTime}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </XSection>
      <CharterBand />
    </>
  );
}
