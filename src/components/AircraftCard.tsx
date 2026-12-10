import Link from "next/link";
import { MapPin, Users, Gauge, Wifi } from "lucide-react";
import type { Aircraft } from "@/lib/data";
import { categoryName } from "@/lib/catalog";
import { PhotoSlider } from "./PhotoSlider";
import { SampleBadge, SafetyBadge } from "./Badges";

export function AircraftCard({ a, query = "" }: { a: Aircraft; query?: string }) {
  const href = `/jets/${a.slug}${query ? `?${query}` : ""}`;
  const wifi = a.amenities.some((x) => x === "Wi-Fi" || x === "Starlink");
  return (
    <article className="group">
      <Link href={href} className="block">
        <div className="relative overflow-hidden rounded-2xl ring-1 ring-platinum">
          <PhotoSlider photos={a.photos} alt={`${a.manufacturer} ${a.type}`} />
          <div className="absolute left-3 top-3 flex gap-1.5">
            {a.featured && <span className="pill bg-ink text-white">Featured</span>}
            {a.sample && <SampleBadge />}
          </div>
        </div>
        <div className="mt-3 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[16px] font-semibold leading-tight">{a.year ? `${a.year} ` : ""}{a.type}</h3>
            <SafetyBadge tier={a.safety_tier} />
          </div>
          <p className="muted text-[14px]">{categoryName(a.category)} · {a.manufacturer}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[13px] text-charcoal">
            <span className="inline-flex items-center gap-1"><Users size={14} /> {a.seats} seats</span>
            {a.range_nm ? <span className="inline-flex items-center gap-1"><Gauge size={14} /> {a.range_nm.toLocaleString()} nm</span> : null}
            {a.base_icao ? <span className="inline-flex items-center gap-1"><MapPin size={14} /> {a.base_icao}</span> : null}
            {wifi && <span className="inline-flex items-center gap-1"><Wifi size={14} /> Wi-Fi</span>}
          </div>
          <p className="pt-1 text-[14px] font-semibold underline decoration-silver underline-offset-4 group-hover:decoration-ink">Request a quote</p>
        </div>
      </Link>
    </article>
  );
}
