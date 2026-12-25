import Link from "next/link";
import { runwayFigs } from "@/content/runway-data";
import { XHead, XSection, CharterBand } from "@/components/x/page";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { RangeMap } from "@/components/x/RangeMap";
import { rangeGroups, rangeTypes } from "@/lib/range-load";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Private Jet Range Map | NBAA IFR Range by Aircraft",
  description: `See how far ${rangeTypes.length} private jet types fly nonstop from your airport with your passengers and bags. Published NBAA IFR reserve ranges for every jet EXJET charters.`,
  path: "/range-map",
  keywords: ["private jet range map", "private jet range calculator", "NBAA IFR range", "how far can a private jet fly"],
});

const DEFAULT = ["phenom-300e", "citation-latitude", "challenger-350", "gulfstream-g450", "gulfstream-g650er", "boeing-business-jet"];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function RangeMapPage() {
  const groups = rangeGroups();
  return (
    <>
      <JsonLd data={breadcrumbs([["Aircraft", "/aircraft"], ["Range map", "/range-map"]])} />
      <XHead
        crumbs={[["Aircraft", "/aircraft"], ["Range map"]]}
        cap="NBAA IFR reserves"
        title="Private jet range map"
        intro="Pick your airport, passengers and bags. Each ring shows how far a jet flies nonstop with reserves, from the maker's published figures."
      />
      <XSection cap={`${rangeTypes.length} approved types`} title="How far you can fly nonstop">
        <RangeMap initial={DEFAULT} full />
      </XSection>
      <XSection cap="Published figures" title="Range for every approved type" intro="NBAA IFR range at the passengers each figure states, by charter class." id="figures">
        <nav className="x-chips x-jump" aria-label="Jump to a class">
          {groups.map((g) => <a key={g.cat.slug} href={`#rm-${slug(g.cat.slug)}`} className="chip">{g.cat.name}</a>)}
        </nav>
        {groups.map((g) => (
          <div key={g.cat.slug} id={`rm-${slug(g.cat.slug)}`} className="x-grp">
            <h3>{g.cat.name}<span>{g.types.length} types</span></h3>
            <div className="x-dtw">
              <table className="x-dt">
                <thead><tr><th>Aircraft</th><th>Range</th><th>Passengers</th><th>Takeoff</th><th>Source</th></tr></thead>
                <tbody>
                  {g.types.map((t) => (
                    <tr key={t.id}>
                      <td><Link href={`/aircraft/${t.page}`}>{t.name}</Link></td>
                      <td className="n" data-label="Range">{t.rangeNm.toLocaleString()} nm{t.nbaa ? "" : "*"}</td>
                      <td className="n" data-label="Passengers">{t.pax ?? "Not stated"}</td>
                      <td className="n" data-label="Takeoff">{runwayFigs[t.id] ? `${runwayFigs[t.id].takeoffFt.toLocaleString()} ft` : "Not stated"}</td>
                      <td data-label="Source">{t.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        <p className="x-note x-notel">NBAA IFR reserves, zero wind, standard day. Makers&apos; figures where published; Jetcraft, Business Jet Traveler or the BCA Purchase Planning Handbook where the maker publishes no current figure. * Not on an NBAA IFR basis: the maker gives a nominal figure without reserves. Takeoff is the published field length at max takeoff weight, sea level, standard day; heat, altitude, a wet runway or a lighter load change it. Operators confirm final range, runway and any fuel stop on the quote.</p>
      </XSection>
      <CharterBand title="Fly the jet that reaches nonstop" />
    </>
  );
}
