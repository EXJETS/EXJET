import { XBookBox } from "@/components/x/XBookBox";
import { XSvcTabs } from "@/components/x/SvcTabs";
import { FleetRail, HowCharter, OneWayRail, RouteRows, SecHead, Services, TravelInfo } from "@/components/x/cards";
import { XI } from "@/components/x/icons";
import Link from "next/link";
import { POINT_TO_POINT_SHORT } from "@/lib/member-savings";
import { MemberBand, OperatorProof } from "@/components/x/page";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

// Home (EXJET, a jet charter company, Dec 17 2026): G700 hero, charter
// search first. Dec 21 2026: membership leads ("Focus heavily on Exjet
// membership"). Dec 22 2026 layout pass: the three offers, membership, how it
// works, operator proof, one ways, fleet, routes, reading.
export default function Home() {
  return (
    <>
      <div className="x-hero">
        <div className="x-ph">
          <picture>
            <source media="(min-width:960px)" srcSet="/images/hero-g700-1280.webp 1280w, /images/hero-g700-2000.webp 2000w" sizes="100vw" />
            <img src="/images/hero-g700-mobile.webp" alt="Gulfstream G700 in flight over open water" fetchPriority="high" />
          </picture>
          <div className="x-copy x-wrap">
            <div className="x-cap">Global Access, On-Demand.</div>
            <h1>Private jet charter, <span style={{ whiteSpace: "nowrap" }}>on your time.</span></h1>
            <p>Book on demand: search your route, choose a category, and Part 135 operators quote you.</p>
            <Link href="/membership" className="x-hl-mb"><XI n="gem" />Or join: members fly at wholesale operator rates</Link>
          </div>
        </div>
      </div>

      <div className="x-bk" id="quote"><div className="x-wrap">
        <XSvcTabs on="jets" />
        <XBookBox />
        <div className="x-trust">
          <span><XI n="shield" />Part 135 operators only</span>
          <span><XI n="tix" />{POINT_TO_POINT_SHORT}</span>
          <span className="x-dsk"><XI n="user" />Operator named before you pay</span>
        </div>
      </div></div>

      {/* Layout pass, Dec 22 2026: what EXJET offers first, then membership,
          how it works and proof, then inventory and reading. */}
      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="EXJET" title="One desk for the whole trip" />
        <Services />
      </div></div>

      <MemberBand full />

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="Jet charter" title="How charter works" />
        <HowCharter />
      </div></div>

      <OperatorProof mist />

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="This week" title="Confirmed one ways" href="/empty-legs" />
        <OneWayRail />
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="The fleet" title="Aircraft categories" href="/fleet" />
        <FleetRail />
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="From Dallas" title="Popular routes" href="/routes" />
        <RouteRows />
      </div></div>

      <div className="x-sec x-last"><div className="x-wrap">
        <SecHead cap="Before you fly" title="Travel information" href="/insights" label="All articles" />
        <TravelInfo />
      </div></div>
    </>
  );
}
