import type { Metadata } from "next";
import { SITE_SERVICES } from "@/lib/site-services";
import { PageHead } from "@/components/Section";
import { ClosingCta, ServiceTiles } from "@/components/brand/Editorial";
import { XSection } from "@/components/x/page";
import { FleetRail, HowCharter } from "@/components/x/cards";
import { JsonLd, absUrl, breadcrumbs } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Services",
  description: "EXJET services: aircraft sourcing, confirmed one ways, chauffeur service, aircraft sales and acquisition data, door to door coordination, and membership. Members get wholesale rates on all but aircraft sales and acquisitions.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "EXJET services",
    itemListElement: SITE_SERVICES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.label, url: absUrl(s.href) })),
  };
  return (
    <>
      <JsonLd data={[list, breadcrumbs([["Services", "/services"]])]} />
      <PageHead eyebrow="Services" title="Five services. One desk." intro="Aircraft sourcing, confirmed one ways, chauffeur service, aircraft sales and acquisition data, and door to door coordination. Members get wholesale rates on all of them except aircraft sales and acquisitions." />
      <XSection cap="EXJET" title="Six services"><ServiceTiles /></XSection>
      <XSection id="chauffeur" cap="Chauffeur service" title="A car at each end of the flight." intro="Chauffeur service is arranged with your trip, planeside or at the FBO. Members get wholesale rates. The price is shown on your quote before you approve, and it is not part of the membership fee." />
      <XSection id="door-to-door" cap="Door to door coordination" title="One desk from your door to theirs." intro="EXJET plans the whole trip: the aircraft, the FBO at each end, the chauffeur and the timing between them. Members get wholesale rates, shown on the quote before you approve." />
      <XSection cap="Aircraft sourcing" title="How it works"><HowCharter /></XSection>
      <XSection cap="The fleet" title="Aircraft categories" href="/fleet"><FleetRail /></XSection>
      <ClosingCta />
    </>
  );
}
