import type { Metadata } from "next";
import { SITE_SERVICES } from "@/lib/site-services";
import { PageHead } from "@/components/Section";
import { ClosingCta, ServiceTiles } from "@/components/brand/Editorial";
import { JsonLd, absUrl, breadcrumbs } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Services",
  description: "EXJET business aviation services: private jet charter, empty leg flights, aircraft dry lease, fractional ownership, founding membership and aircraft for sale.",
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
      <PageHead eyebrow="Services" title="Six services. One desk." />
      <div className="wrap py-10 lg:py-16"><ServiceTiles /></div>
      <ClosingCta />
    </>
  );
}
