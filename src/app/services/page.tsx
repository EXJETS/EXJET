import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICE_ICONS } from "@/lib/content-helpers";
import { SERVICES } from "@/lib/catalog";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "Services",
  description: "Charter, dry lease, fractional, ACMI, aircraft sales and acquisition, parts, insurance and aviation AI from EXJET in Dallas Fort Worth.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHead eyebrow="Services" title="Everything around the aircraft" intro="Book a charter in the marketplace, or send a request to the team for leasing, ownership, sales, parts, insurance and AI." />
      <div className="wrap grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s) => {
          const Icon = SERVICE_ICONS[s.slug];
          return (
            <Link key={s.slug} href={`/services/${s.slug}`} className="card group flex flex-col p-6 transition hover:ring-ink">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist"><Icon size={22} strokeWidth={1.6} /></span>
              <h2 className="h3 mt-5">{s.name}</h2>
              <p className="muted mt-1 flex-1 text-[14px] leading-relaxed">{s.tagline}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-[14px] font-semibold">
                {s.slug === "charter" ? "Search jets" : "Learn more"} <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
