import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_SERVICES } from "@/lib/site-services";
import { PageHead } from "@/components/Section";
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
      <div className="wrap grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:py-14">
        {SITE_SERVICES.map(({ key, label, href, line, icon: Icon }) => (
          <Link key={key} href={href} className="card card-hover group flex flex-col p-6">
            <Icon size={28} strokeWidth={1.5} className="text-navy" aria-hidden />
            <h2 className="h3 mt-5">{label}</h2>
            <p className="muted mt-1 flex-1 text-[14px]">{line}</p>
            <span className="mt-5 inline-flex items-center gap-1 text-[14px] font-semibold">
              View <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
