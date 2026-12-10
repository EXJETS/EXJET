import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal, Plane, CalendarDays, Users } from "lucide-react";
import { SearchWidget } from "@/components/SearchWidget";
import { AircraftCard } from "@/components/AircraftCard";
import { Notice } from "@/components/Section";
import { CATEGORIES, AMENITIES, categoryName } from "@/lib/catalog";
import { listAircraft } from "@/lib/data";
import { parseTrip, tripQuery } from "@/lib/trip";
import { dateShort, TRIP_TYPES } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Search private jets",
  description: "Search private jets by route, date, passengers and category. Compare light, midsize, super midsize, heavy, ultra long range and VIP aircraft.",
  alternates: { canonical: "/search" },
};

type SP = Record<string, string | string[] | undefined>;

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = parseTrip(sp);
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const sort = one("sort");
  const amenity = AMENITIES.includes(one("amenity") as never) ? one("amenity") : "";
  const results = await listAircraft({ category: t.category || undefined, minSeats: t.pax, amenity: amenity || undefined, sort });
  const base = tripQuery(t);
  const link = (over: Record<string, string>) => {
    const p = new URLSearchParams(base);
    if (sort) p.set("sort", sort);
    if (amenity) p.set("amenity", amenity);
    for (const [k, v] of Object.entries(over)) (v ? p.set(k, v) : p.delete(k));
    return `/search?${p}`;
  };
  const hasTrip = t.legs.length > 0;
  const missingDate = hasTrip && t.legs.some((l) => !l.date);
  const bookAny = `/book?${tripQuery(t)}`;

  return (
    <>
      <div className="border-b border-platinum bg-mist/60">
        <div className="wrap py-6">
          {hasTrip ? (
            <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
              <span className="inline-flex items-center gap-2 font-semibold"><Plane size={16} /> {t.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}</span>
              <span className="inline-flex items-center gap-2 muted"><CalendarDays size={16} /> {t.legs.map((l) => l.date ? dateShort(l.date) : "Date needed").join(", ")}</span>
              <span className="inline-flex items-center gap-2 muted"><Users size={16} /> {t.pax} passengers · {TRIP_TYPES[t.trip]}</span>
            </div>
          ) : (
            <h1 className="mb-4 text-[28px] font-semibold tracking-tight">Search private jets</h1>
          )}
          <SearchWidget compact initial={{ trip: t.trip, pax: t.pax, category: t.category, legs: t.legs.map((l) => ({ ...l, time: l.time ?? "" })) }} />
        </div>
      </div>

      <div className="wrap py-6">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1">
          <span className="inline-flex shrink-0 items-center gap-1.5 pr-1 text-[13px] font-semibold text-charcoal"><SlidersHorizontal size={15} /> Filters</span>
          <Link href={link({ category: "" })} className={`chip shrink-0 ${!t.category ? "chip-on" : ""}`}>All categories</Link>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={link({ category: c.slug })} className={`chip shrink-0 ${t.category === c.slug ? "chip-on" : ""}`}>{c.name}</Link>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 pb-1">
          {["Wi-Fi", "Stand up cabin", "Full galley", "Enclosed lavatory", "Flat bed seats", "Pet friendly", "Flight attendant"].map((am) => (
            <Link key={am} href={link({ amenity: amenity === am ? "" : am })} className={`chip shrink-0 ${amenity === am ? "chip-on" : ""}`}>{am}</Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px]"><span className="font-semibold">{results.length} aircraft</span> <span className="muted">seat {t.pax} or more{t.category ? ` in ${categoryName(t.category)}` : ""}</span></p>
          <div className="flex items-center gap-2 text-[13px]">
            <span className="muted">Sort</span>
            {[["", "Recommended"], ["range", "Range"], ["seats", "Seats"], ["newest", "Newest"]].map(([v, l]) => (
              <Link key={v} href={link({ sort: v })} className={`chip ${sort === v ? "chip-on" : ""}`}>{l}</Link>
            ))}
          </div>
        </div>

        {missingDate && <div className="mt-4"><Notice tone="warn">Add a date to every leg above so operators can quote your trip.</Notice></div>}

        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((a) => <AircraftCard key={a.id} a={a} query={base} />)}
        </div>

        {results.length === 0 && (
          <div className="card mt-6 p-8 text-center">
            <p className="h3">No listed aircraft match yet</p>
            <p className="muted mt-2">Our desk sources from operators beyond the marketplace. Send the trip and we will quote it.</p>
            <Link href={bookAny} className="btn-primary mt-5">Request this trip</Link>
          </div>
        )}

        <div className="card mt-12 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
          <div>
            <p className="font-semibold">Not sure which jet fits?</p>
            <p className="muted text-[15px]">Request by category and we quote the best available aircraft from certificated operators.</p>
          </div>
          <Link href={bookAny} className="btn-primary">Request a quote by category</Link>
        </div>
      </div>
    </>
  );
}
