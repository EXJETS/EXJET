import type { Metadata } from "next";
import { SITE_SERVICES } from "@/lib/site-services";
import { PageHead } from "@/components/Section";
import { ClosingCta, ServiceTiles } from "@/components/brand/Editorial";
import { XSection } from "@/components/x/page";
import { FleetRail, HowCharter } from "@/components/x/cards";
import { JsonLd, absUrl, breadcrumbs } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Services",
  description: "EXJET services: jet charter, confirmed one ways, membership, concierge (hotels, rental cars, chauffeur), trip bundles, and aircraft sales and acquisitions.",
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
      <PageHead eyebrow="Services" title="Charter first. One desk." intro="Jet charter first. Then the hotel, the car and the driver, and the aircraft itself when you are ready to own." />
      <XSection cap="EXJET" title="Six services"><ServiceTiles /></XSection>
      <XSection cap="Jet charter" title="How it works"><HowCharter /></XSection>
      <XSection cap="The fleet" title="Aircraft categories" href="/fleet"><FleetRail /></XSection>
      <ClosingCta />
    </>
  );
}
