import { XBookBox, XFTabs } from "@/components/x/XBookBox";
import { FleetRail, HowCharter, OneWayRail, RouteRows, SecHead, Services, TravelInfo } from "@/components/x/cards";
import { XI } from "@/components/x/icons";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

// Home (EXJET, a jet charter company, Dec 17 2026): G700 hero, charter
// search first, the fleet, how charter works, confirmed one ways, popular
// routes, travel information, three services.
export default function Home() {
  return (
    <>
      <div className="x-hero">
        <div className="x-ph">
          <picture>
            <source media="(min-width:960px)" srcSet="/images/hero-g700-2000.webp" />
            <img src="/images/hero-g700-mobile.webp" alt="Gulfstream G700 in flight over open water" fetchPriority="high" />
          </picture>
          <div className="x-copy x-wrap">
            <div className="x-cap">Private jet charter</div>
            <h1>Global Access, <span style={{ whiteSpace: "nowrap" }}>On-Demand.</span></h1>
            <p>Any jet. Any airport. One total price.</p>
          </div>
        </div>
      </div>

      <div className="x-bk"><div className="x-wrap">
        <XFTabs on="book" />
        <XBookBox />
        <div className="x-trust">
          <span><XI n="shield" />Part 135 operators only</span>
          <span><XI n="tix" />Total price, taxes included</span>
          <span className="x-dsk"><XI n="user" />Operator named before you pay</span>
        </div>
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="The fleet" title="Choose your aircraft" href="/fleet" />
        <FleetRail />
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="Jet charter" title="How it works" />
        <HowCharter />
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="This week" title="Confirmed one ways" href="/empty-legs" />
        <OneWayRail />
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="From Dallas" title="Popular routes" href="/routes" />
        <RouteRows />
      </div></div>

      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="Before you fly" title="Travel information" />
        <TravelInfo />
      </div></div>

      <div className="x-sec x-mist"><div className="x-wrap">
        <SecHead cap="EXJET" title="Services" />
        <Services />
      </div></div>
    </>
  );
}
