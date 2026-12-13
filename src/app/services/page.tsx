import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_SERVICES } from "@/lib/site-services";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "Services",
  description: "Jet charter, empty legs, dry lease, fractional, membership and aircraft for sale.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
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
