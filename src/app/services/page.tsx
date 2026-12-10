import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICE_ICONS } from "@/lib/content-helpers";
import { SERVICE_LINES } from "@/lib/services";
import type { ServiceSlug } from "@/lib/catalog";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "Charter Services",
  description: "EXJET books private jet charter, airliner charter for groups and air cargo charter worldwide. Each flight runs with a certificated operator.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHead eyebrow="Services" title="Three ways to charter with EXJET" intro="Private jets for you and your team, airliners for large groups and freighters for cargo. One request gets quotes from certificated operators." />
      <div className="wrap grid gap-4 py-12 md:grid-cols-3">
        {SERVICE_LINES.map((s) => {
          const Icon = SERVICE_ICONS[s.slug as ServiceSlug];
          return (
            <Link key={s.slug} href={`/${s.slug}`} className="card card-hover group flex flex-col p-6">
              <span className="grid h-9 w-9 place-items-center rounded-md border border-platinum"><Icon size={16} /></span>
              <h2 className="h3 mt-5">{s.name}</h2>
              <p className="muted mt-1 flex-1 text-[14px] leading-relaxed">{s.seoDescription}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-[14px] font-semibold">
                Explore {s.nav.toLowerCase()} <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
