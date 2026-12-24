import Link from "next/link";
import { Gauge, Wifi, ArrowUpRight } from "@/components/icons";
import { CabinSeat, Runway } from "@/components/icons";
import type { Aircraft } from "@/lib/data";
import { categoryName, type CategorySlug } from "@/lib/catalog";
import { rateLabel } from "@/lib/pricing";
import { PhotoSlider } from "./PhotoSlider";
import { SampleBadge, SafetyBadge } from "./Badges";

export function AircraftCard({ a, query = "" }: { a: Aircraft; query?: string }) {
  const href = `/jets/${a.slug}${query ? `?${query}` : ""}`;
  const wifi = a.amenities.some((x) => x === "Wi-Fi" || x === "Starlink");
  return (
    <article className="group e-ac">
      <Link href={href} className="block">
        <div className="e-acph relative overflow-hidden">
          <PhotoSlider photos={a.photos} alt={`${a.manufacturer} ${a.type}`} category={a.category as CategorySlug} />
          <div className="absolute left-3 top-3 flex gap-1.5">
            {a.featured && <span className="pill bg-navy text-white ring-1 ring-metal/70">Featured</span>}
            {a.sample && <SampleBadge />}
          </div>
          <div className="absolute right-3 top-3"><SafetyBadge tier={a.safety_tier} overlay /></div>
        </div>
        {/* Wireframe v3: borderless plate, the class in caps, the aircraft in large light type. */}
        <div className="pt-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="caption">{categoryName(a.category)}</p>
              <h3 className="mt-2 truncate text-[20px] font-semibold leading-[1.2] tracking-[-0.01em]">{a.year ? `${a.year} ` : ""}{a.manufacturer} {a.type}</h3>
            </div>
            <ArrowUpRight size={18} className="mt-1 shrink-0 text-palladium transition group-hover:text-ink" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[12px] text-graphite">
            <span className="inline-flex items-center gap-1"><CabinSeat size={13} /> {a.seats} seats</span>
            {a.range_nm ? <span className="inline-flex items-center gap-1"><Gauge size={13} /> <span className="code">{a.range_nm.toLocaleString()} nm</span></span> : null}
            {a.base_icao ? <span className="inline-flex items-center gap-1"><Runway size={13} /> <span className="code">{a.base_icao}</span></span> : null}
            {wifi && <span className="inline-flex items-center gap-1"><Wifi size={13} /> Wi-Fi</span>}
          </div>
          <p className="code mt-3 text-[16px] font-semibold text-navy">{rateLabel(a.category as CategorySlug)}</p>
        </div>
      </Link>
    </article>
  );
}
