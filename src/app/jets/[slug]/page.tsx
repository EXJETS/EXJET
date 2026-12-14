import type { Metadata } from "next";
import { calendarLabel } from "@/lib/departure";
import { CalendarClock } from "@/components/icons";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gauge, Timer, MapPin, Check, ShieldCheck, FileText, Ban, ChevronLeft, Building2 } from "@/components/icons";
import { CabinSeat } from "@/components/icons";
import { getAircraft, listAircraft } from "@/lib/data";
import { categoryName, getCategory } from "@/lib/catalog";
import { Photo } from "@/components/Photo";
import { PhotoSlider } from "@/components/PhotoSlider";
import { AircraftCard } from "@/components/AircraftCard";
import { SampleBadge, SafetyBadge } from "@/components/Badges";
import { parseTrip, tripQuery } from "@/lib/trip";
import { dateShort, TRIP_TYPES } from "@/lib/format";
import { RouteMap } from "@/components/RouteMap";
import { hoursLabel, rateLabel, tripEstimate, usd } from "@/lib/pricing";
import type { CategorySlug } from "@/lib/catalog";
import { BookingSteps } from "@/components/BookingSteps";
import { tailLabel } from "@/lib/tails";

export const dynamic = "force-dynamic";
type SP = Record<string, string | string[] | undefined>;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getAircraft((await params).slug);
  if (!a) return { title: "Aircraft not found" };
  return {
    title: `${a.year ?? ""} ${a.type} private jet charter`.trim(),
    description: `Charter a ${a.manufacturer} ${a.type}, ${categoryName(a.category).toLowerCase()} jet${a.seats_confirmed === false ? "" : ` seating ${a.seats}`}${a.base_city ? `, based in ${a.base_city}` : ""}. Request a quote on EXJET.`,
    alternates: { canonical: `/jets/${a.slug}` },
  };
}

export default async function JetPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const a = await getAircraft(slug);
  if (!a || !a.active) notFound();
  const t = parseTrip(sp);
  const cat = getCategory(a.category);
  const book = `/book?${tripQuery({ ...t, category: a.category })}&aircraft=${encodeURIComponent(a.slug)}`;
  const similar = (await listAircraft({ category: a.category })).filter((x) => x.id !== a.id).slice(0, 4);
  const photos = a.photos;
  const est = tripEstimate(t.legs, a.category as CategorySlug);
  const flightHours = a.cruise_kts && a.range_nm ? (a.range_nm / a.cruise_kts).toFixed(1) : null;

  const specs = [
    { icon: CabinSeat, label: "Passengers", value: a.seats_confirmed === false ? "To confirm" : `Up to ${a.seats}` },
    { icon: Gauge, label: "Range", value: a.range_nm ? `${a.range_nm.toLocaleString()} nm` : "On request" },
    { icon: Timer, label: "Cruise", value: a.cruise_kts ? `${a.cruise_kts} kts` : "On request" },
    { icon: MapPin, label: "Home base", value: a.base_icao ? `${a.base_icao}${a.base_city ? `, ${a.base_city}` : ""}` : "Floating" },
    ...(a.safety_audit ? [{ icon: ShieldCheck, label: "Safety audit, as listed", value: a.safety_audit }] : []),
    ...(a.calendar_age_hours != null || a.calendar_synced ? [{ icon: CalendarClock, label: "Operator calendar", value: calendarLabel(a.calendar_age_hours ?? null, !!a.calendar_synced) }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product",
    name: `${a.manufacturer} ${a.type} charter`, category: `${categoryName(a.category)} private jet`,
    brand: { "@type": "Brand", name: a.manufacturer }, description: a.description ?? undefined,
  };

  return (
    <div className="wrap pb-40 pt-4 lg:py-8">
      <Link href={`/search${t.legs.length ? `?${tripQuery(t)}` : ""}`} className="btn-ghost btn-sm -ml-2"><ChevronLeft size={16} /> {t.legs.length ? "Back to aircraft" : "Back to the fleet"}</Link>
      <div className="mt-3"><BookingSteps at={3} /></div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[21px] lg:text-[25px] font-display tracking-[0.01em]">{a.year ? `${a.year} ` : ""}{a.type.toLowerCase().startsWith(a.manufacturer.toLowerCase()) ? a.type : `${a.manufacturer} ${a.type}`}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-[15px]">
            <span className="inline-flex h-6 items-center bg-navy px-2 font-display text-[10px] tracking-[0.14em] text-white">{tailLabel(a)}</span>
            <span className="muted">{categoryName(a.category)} jet</span>
            <SafetyBadge tier={a.safety_tier} />
            {a.sample && <SampleBadge />}
          </div>
        </div>
      </div>

      {/* Gallery: slider on phones, mosaic on larger screens */}
      <div className="-mx-4 mt-4 overflow-hidden border-y border-platinum sm:-mx-6 lg:hidden"><PhotoSlider photos={photos} alt={a.type} category={a.category as CategorySlug} /></div>
      {photos.length >= 5 ? (
        <div className="mt-5 hidden h-[460px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden lg:grid">
          <div className="col-span-2 row-span-2"><Photo src={photos[0]} alt={`${a.type} exterior`} label="Exterior" ratio="h-full" className="h-full" /></div>
          {["Cabin", "Cabin seating", "Galley", "Floor plan"].map((l, i) => (
            <div key={l}><Photo src={photos[i + 1]} alt={`${a.type} ${l.toLowerCase()}`} label={l} ratio="h-full" className="h-full" /></div>
          ))}
        </div>
      ) : (
        <div className="mt-5 hidden h-[460px] grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-2 lg:grid">
          <Photo src={photos[0]} alt={`${a.manufacturer} ${a.type}`} label="Exterior" ratio="h-full" className="h-full" />
          <div className="flex flex-col justify-between bg-night p-6 text-white">
            <div>
              <p className="eyebrow-light">Photo set</p>
              <span className="mt-4 block h-px w-8 bg-silver" />
              <ul className="mt-6 divide-y divide-white/10 border-y border-white/10 text-[13px]">
                {["Exterior", "Cabin", "Cabin seating", "Galley", "Floor plan"].map((l, i) => (
                  <li key={l} className="flex items-center justify-between py-2.5"><span>{l}</span><span className="text-white/50">{i < photos.length ? "Shown" : "With quote"}</span></li>
                ))}
              </ul>
            </div>
            <p className="text-[12px] leading-relaxed text-white/60">The operator shares the full photo set of this tail with your quote.</p>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[1fr_380px] lg:gap-10">
        <div className="min-w-0 space-y-10">
          <section className="grid grid-cols-2 gap-4 border-b border-platinum pb-8 sm:grid-cols-4">
            {specs.map((s) => (
              <div key={s.label}>
                <s.icon size={16} />
                <p className="mt-2 text-[13px] muted">{s.label}</p>
                <p className="code font-medium">{s.value}</p>
              </div>
            ))}
          </section>

          <section>
            <h2 className="h3">About this aircraft</h2>
            <p className="muted mt-3 text-[16px] leading-relaxed">{a.description}</p>
            {cat && <p className="muted mt-3 text-[16px] leading-relaxed">{cat.name} jets suit {cat.bestFor.toLowerCase()}. {flightHours ? `Nonstop range is roughly ${flightHours} hours at cruise, before winds and reserves.` : ""}</p>}
          </section>

          <section>
            <h2 className="h3">Cabin and amenities</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {a.amenities.map((x) => <li key={x} className="flex items-center gap-3 text-[15px]"><Check size={16} /> {x}</li>)}
              {a.amenities.length === 0 && <li className="muted">Amenities confirmed with each quote.</li>}
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="h3 flex items-center gap-2"><Building2 size={16} /> Operator</h2>
            <p className="muted mt-2 text-[15px] leading-relaxed">
              Flown by an FAA Part 135 certificated operator{a.safety_tier && a.safety_tier !== "Not rated" ? ` with a ${a.safety_tier} third party safety rating` : ""}.
              The operator is named on your quote and contract and holds operational control of the flight. EXJET is the booking platform.
            </p>
          </section>

          <section>
            <h2 className="h3">Booking policies</h2>
            <ul className="mt-4 space-y-4 text-[15px]">
              <li className="flex gap-3"><FileText size={16} className="mt-1 shrink-0" /><span><b>Contract.</b> <span className="muted">You sign the operator's charter agreement, which names you as the client.</span></span></li>
              <li className="flex gap-3"><Ban size={16} className="mt-1 shrink-0" /><span><b>Cancellation.</b> <span className="muted">Follows the operator's contract and is shown on every quote before you accept.</span></span></li>
              <li className="flex gap-3"><ShieldCheck size={16} className="mt-1 shrink-0" /><span><b>Verification.</b> <span className="muted">Your email and phone must be confirmed with a code before a request is sent.</span></span></li>
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card overflow-hidden">
            {t.legs.length > 0 && <RouteMap legs={t.legs} className="h-40 w-full border-b border-platinum" />}
            <div className="p-5">
              <p className="code text-[22px] font-semibold">{est.total ? usd(est.total) : rateLabel(a.category as CategorySlug)}</p>
              <p className="muted text-[13px]">{est.total ? `Estimated total · ${hoursLabel(est.hours)} flight time, with 7.5% FET` : "Add your route to see an estimate."}</p>
              <div className="mt-4 divide-y divide-platinum rounded-lg border border-platinum text-[14px]">
                <div className="p-3"><p className="text-[11px] font-medium uppercase tracking-[0.06em] text-palladium">Trip</p><p className="code font-medium">{t.legs.length ? t.legs.map((l) => `${l.from} → ${l.to}`).join(", ") : "Add your route on the next step"}</p></div>
                <div className="grid grid-cols-2 divide-x divide-platinum">
                  <div className="p-3"><p className="text-[11px] font-medium uppercase tracking-[0.06em] text-palladium">Date</p><p className="font-medium">{t.legs[0]?.date ? dateShort(t.legs[0].date) : "Not set"}</p></div>
                  <div className="p-3"><p className="text-[11px] font-medium uppercase tracking-[0.06em] text-palladium">Passengers</p><p className="font-medium">{t.pax} · {TRIP_TYPES[t.trip]}</p></div>
                </div>
              </div>
              <Link href={book} className="btn-primary btn-lg mt-4 hidden w-full lg:inline-flex">Request this aircraft</Link>
              <p className="muted mt-3 text-center text-[12px]">Estimate only. No charge to request. Nothing is booked until you accept a quote and sign the operator&apos;s contract.</p>
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12 lg:mt-16">
          <h2 className="h2">Similar {categoryName(a.category).toLowerCase()} jets</h2>
          <div className="snap-row mt-5 lg:mt-6 lg:grid lg:grid-cols-4 lg:gap-4">
            {similar.map((x) => <div key={x.id} className="w-[80%] sm:w-[46%] lg:w-auto"><AircraftCard a={x} query={tripQuery(t)} /></div>)}
          </div>
        </section>
      )}

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-platinum bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div><p className="code font-semibold">{est.total ? usd(est.total) : rateLabel(a.category as CategorySlug)}</p><p className="muted text-[12px]">{est.total ? "Estimated total" : `${t.pax} passengers`}</p></div>
          <Link href={book} className="btn-primary">Request this aircraft</Link>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
