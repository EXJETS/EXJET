import Link from "next/link";
import { XHead, XSection, CharterBand } from "@/components/x/page";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { aircraftTypes } from "@/content/aircraft-types";
import { CATEGORIES } from "@/lib/catalog";
import { rateLabel } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Private Jet Types for Charter | Seats, Range and Rates",
  description: `Compare ${aircraftTypes.length} private jets for charter, from the Phenom 300 to the Gulfstream G700 and Global 7500: seats, range, speed, cabin and hourly rates.`,
  path: "/aircraft",
  keywords: ["private jet types", "private jet sizes", "private jet comparison", "charter aircraft types"],
});

export default function AircraftIndex() {
  return (
    <>
      <JsonLd data={breadcrumbs([["Aircraft", "/aircraft"]])} />
      <XHead crumbs={[["Aircraft"]]} cap="Aircraft guide" title="Private jets for charter" intro="Seats, range and speed for the jets EXJET charters most, by class. Every quote names the exact aircraft and its operator." actions={<Link href="/range-map" className="x-btn x-lt">Open the range map</Link>} />
      {CATEGORIES.map((c) => {
        const list = aircraftTypes.filter((t) => t.category === c.slug);
        if (!list.length) return null;
        return (
          <XSection key={c.slug} cap={rateLabel(c.slug)} title={`${c.name} jets`} intro={`${c.seats}. ${c.range}. ${c.bestFor}.`} href={`/categories/${c.slug}`} label={`${c.name} class`}>
            <div className="x-dtw">
              <table className="x-dt">
                <thead><tr><th>Aircraft</th><th>Seats</th><th>Range</th><th>Cruise</th><th>Cabin</th></tr></thead>
                <tbody>
                  {list.map((t) => (
                    <tr key={t.slug}>
                      <td><Link href={`/aircraft/${t.slug}`}>{t.name}</Link> <span className="muted">{t.maker}</span></td>
                      <td className="n" data-label="Seats">{t.seats}</td>
                      <td className="n" data-label="Range">{t.rangeNm.toLocaleString()} nm</td>
                      <td className="n" data-label="Cruise">{t.cruiseKts} kt</td>
                      <td className="n" data-label="Cabin">{t.cabinHeightFt} ft{t.standUp ? ", stand up" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </XSection>
        );
      })}
      <div className="x-wrap"><p className="x-note x-notel">Manufacturer published figures, rounded. Seats are typical charter layouts. Real range depends on passengers, bags, winds and airports.</p></div>
      <CharterBand />
    </>
  );
}
