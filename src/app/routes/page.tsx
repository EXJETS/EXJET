import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { routes } from "@/content/routes";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "Popular private jet routes",
  description: "Typical flight times, distances and aircraft categories for popular private jet charter routes from Dallas Fort Worth and across the US.",
  alternates: { canonical: "/routes" },
};

export default function RoutesPage() {
  return (
    <>
      <PageHead eyebrow="Routes" title="Popular private jet routes" intro="Typical flight times and the categories that fit each trip. Pick a route to start a search." />
      <div className="wrap grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map((r) => (
          <Link key={r.slug} href={`/routes/${r.slug}`} className="card group p-5 transition hover:ring-ink">
            <div className="flex items-center gap-3 text-2xl font-semibold tracking-[-0.04em]">
              <span>{r.from.code}</span><ArrowRight size={16} className="text-palladium" /><span>{r.to.code}</span>
            </div>
            <p className="mt-1 text-[15px] font-medium">{r.from.city} to {r.to.city}</p>
            <p className="muted mt-3 text-[13px]">{r.distanceNm.toLocaleString()} nm · about {r.flightTime}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
