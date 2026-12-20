import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/content/routes";
import { PageHead } from "@/components/Section";
import { CharterBand } from "@/components/x/page";
import { XI } from "@/components/x/icons";

export const metadata: Metadata = {
  title: "Popular private jet routes",
  description: "Typical flight times, distances and aircraft categories for popular private jet charter routes from Dallas Fort Worth and across the US.",
  alternates: { canonical: "/routes" },
};

export default function RoutesPage() {
  return (
    <>
      <PageHead eyebrow="Routes" title="Popular private jet routes." intro="Flight times and the aircraft that fit. Pick a route to price it." />
      <div className="x-wrap x-body">
        <div className="x-cards">
          {routes.map((r) => (
            <Link key={r.slug} href={`/routes/${r.slug}`} className="x-card">
              <span className="x-p" style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="x-pill">{r.from.code}</span><XI n="plane" style={{ width: 16, height: 16, color: "var(--ink2)" }} /><span className="x-pill">{r.to.code}</span></span>
              <h3>{r.from.city} to {r.to.city}</h3>
              <p className="x-num">{r.distanceNm.toLocaleString()} nm · {r.flightTime}</p>
            </Link>
          ))}
        </div>
      </div>
      <CharterBand />
    </>
  );
}
