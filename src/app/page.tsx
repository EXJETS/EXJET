import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { XBookBox } from "@/components/x/XBookBox";
import { XSvcTabs } from "@/components/x/SvcTabs";
import { OneWayRail } from "@/components/x/cards";
import { XI } from "@/components/x/icons";
import { ClassCards, ConciergeBlock, FourServices, MemberSplit, More, Proof, Reading, RouteList, SalesBand, SecHead } from "@/components/e/home";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

// Home, rebuilt Dec 24 2026 (EXJET: "Fix the graphic design and wireframe from scratch", "Need the
// best wireframe based on the services provided"). The services set the order: the G700 and one
// search for every service, proof, membership, the concierge, one ways, aircraft, aircraft sales,
// routes and reading.
// Dec 25 2026 (EXJET: "Leave the website just for jet charter empty legs and membership and aircraft
// sales and acquisitions for now"): four services under the search, then membership, one ways,
// aircraft, aircraft sales, routes and reading. The concierge block returns when it is shown again.
export default function Home() {
  return (
    <>
      <section className="e-hero">
        {/* Dec 25 2026: the whole G700 shows on every screen; no text or gradient over it (see ex.css). */}
        <div className="e-hph"><picture>
          <source media="(min-width:960px)" srcSet="/images/hero-g700-2000.webp" />
          <img src="/images/card/gulfstream-g700-water-800.webp" srcSet="/images/card/gulfstream-g700-water-800.webp 800w, /images/card/gulfstream-g700-water-1200.webp 1200w" sizes="100vw" alt="Gulfstream G700 in flight over open water" fetchPriority="high" />
        </picture></div>
        <div className="e-wrap e-copy">
          <div className="e-cap">Global Access, On-Demand.</div>
          <h1>Private jet charter, on your time.</h1>
          <p>{CONCIERGE_SHOWN ? "Search your route and Part 135 operators quote you. Add the hotel, car and driver in the same request." : "Search your route and Part 135 operators quote you. One total, positioning included."}</p>
        </div>
      </section>

      <div className="e-sc" id="quote"><div className="e-wrap"><div className="e-card">
        <XSvcTabs on="jets" />
        <XBookBox />
        <div className="e-trust">
          <span><XI n="shield" />Part 135 operators only</span>
          <span><XI n="tix" />Point to point total, positioning included</span>
          <span><XI n="user" />Operator named before you pay</span>
        </div>
      </div></div></div>

      <Proof />
      <FourServices />
      <MemberSplit />
      {CONCIERGE_SHOWN && <ConciergeBlock />}

      <section className="e-sec"><div className="e-wrap">
        <SecHead cap="This week" title="Confirmed one ways." intro="Set departures at a firm price. Request one and the operator confirms." href="/empty-legs" label="All one ways" />
        <OneWayRail />
        <More href="/empty-legs" label="All one ways" />
      </div></section>

      <section className="e-sec"><div className="e-wrap">
        <SecHead cap="The fleet" title="Choose your aircraft." href="/fleet" label="All aircraft" />
        <ClassCards />
      </div></section>

      <SalesBand />

      <section className="e-sec"><div className="e-wrap">
        <SecHead cap="From Dallas" title="Popular routes." href="/routes" label="All routes" />
        <RouteList />
      </div></section>

      <section className="e-sec e-last"><div className="e-wrap">
        <SecHead cap="Insights" title="Before you fly." href="/insights" label="All articles" />
        <Reading />
      </div></section>
    </>
  );
}
