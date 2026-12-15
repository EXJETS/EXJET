import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal, CalendarDays } from "@/components/icons";
import { CabinSeat, JetProfile } from "@/components/icons";
import { BookingWidget } from "@/components/BookingWidget";
import { MobileSearch } from "@/components/MobileSearch";
import { FilterSheet, type FilterGroup } from "@/components/FilterSheet";
import { ListingCard, Flag } from "@/components/ListingCard";
import { BookingSteps } from "@/components/BookingSteps";
import { Runway, ShieldCheck } from "@/components/icons";
import { byDeparture, span, tailLabel, NEARBY_NM, type TailOption } from "@/lib/tails";
import { calendarLabel } from "@/lib/departure";
import { CLASS_SPECS, flightHoursAt, hoursLabel, tripEstimate, usd } from "@/lib/pricing";
import type { CategorySlug } from "@/lib/catalog";
import { Notice } from "@/components/Section";
import { CATEGORIES, AMENITIES, categoryName } from "@/lib/catalog";
import { listAircraft } from "@/lib/data";
import { parseTrip, tripQuery } from "@/lib/trip";
import { dateShort, TRIP_TYPES } from "@/lib/format";
import { RoutePair } from "@/components/Iata";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Search private jets",
  description: "Search private jets by route, date, passengers and category. Compare light, midsize, super midsize, heavy, ultra long range and VIP aircraft.",
  alternates: { canonical: "/search" },
};

type SP = Record<string, string | string[] | undefined>;

const withMaker = (maker: string, type: string) => (type.toLowerCase().startsWith(maker.toLowerCase()) ? type : `${maker} ${type}`);

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = parseTrip(sp);
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const sort = one("sort");
  const amenity = AMENITIES.includes(one("amenity") as never) ? one("amenity") : "";
  const audit = ["wingman", "any"].includes(one("audit")) ? one("audit") : "";
  const year = ["2015", "2005"].includes(one("year")) ? one("year") : "";
  const cal = ["synced", "24h"].includes(one("cal")) ? one("cal") : "";
  const within = ["at", "30", "60"].includes(one("within")) ? one("within") : "";
  const results = await listAircraft({ category: t.category || undefined, minSeats: t.pax, amenity: amenity || undefined, sort, audit: audit || undefined, minYear: year ? Number(year) : undefined, calendar: cal || undefined });
  const base = tripQuery(t);
  const link = (over: Record<string, string>) => {
    const p = new URLSearchParams(base);
    if (sort) p.set("sort", sort);
    if (amenity) p.set("amenity", amenity);
    for (const [k, v] of [["audit", audit], ["year", year], ["cal", cal], ["within", within]]) if (v) p.set(k, v);
    for (const [k, v] of Object.entries(over)) (v ? p.set(k, v) : p.delete(k));
    return `/search?${p}`;
  };
  const hasTrip = t.legs.length > 0;
  const maxNm = within === "at" ? 0 : within ? Number(within) : Infinity;
  const options = byDeparture(results, t.legs[0]?.from, { recommend: !sort })
    .filter((o) => !hasTrip || o.proximity === "floating" || (o.proximity === "at" ? true : o.nm != null && o.nm <= maxNm));
  const tails = options.reduce((n, o) => n + o.count, 0);
  const groupsByDistance: [string, string, TailOption[]][] = hasTrip ? [
    ["at", `Based at ${t.legs[0].from}`, options.filter((o) => o.proximity === "at")],
    ["nearby", `Nearby airports, within ${NEARBY_NM} nm`, options.filter((o) => o.proximity === "nearby")],
    ["floating", "Floating fleets, available from any departure", options.filter((o) => o.proximity === "floating")],
    ["near", "Within 300 nm of your departure", options.filter((o) => o.proximity === "near")],
    ["far", "Positioning from further away", options.filter((o) => o.proximity === "far" || o.proximity === "unknown")],
  ] : [["all", "", options]];
  const missingDate = hasTrip && t.legs.some((l) => !l.date);
  const bookAny = `/book?${tripQuery(t)}`;
  const AMENITY_CHIPS = ["Wi-Fi", "Stand up cabin", "Full galley", "Enclosed lavatory", "Flat bed seats", "Pet friendly", "Flight attendant"];
  const SORTS: [string, string][] = [["", "Recommended"], ["calendar", "Calendar updated"], ["newest", "Newest"], ["seats", "Seats"]];
  const toggle = (k: string, cur: string, v: string) => link({ [k]: cur === v ? "" : v });
  const MORE: FilterGroup[] = [
    { title: "Year", items: [["2015", "2015 or newer"], ["2005", "2005 or newer"]].map(([v, l]) => ({ href: toggle("year", year, v), label: l, on: year === v })) },
    { title: "Safety audit, as listed", items: [["wingman", "Wingman"], ["any", "Wingman or Registered"]].map(([v, l]) => ({ href: toggle("audit", audit, v), label: l, on: audit === v })) },
    { title: "Operator calendar", items: [["synced", "Synced"], ["24h", "Updated in 24 h"]].map(([v, l]) => ({ href: toggle("cal", cal, v), label: l, on: cal === v })) },
    ...(hasTrip ? [{ title: "Distance", items: [["at", `At ${t.legs[0].from}`], ["30", "Within 30 nm"], ["60", "Within 60 nm"]].map(([v, l]) => ({ href: toggle("within", within, v), label: l, on: within === v })) }] : []),
  ];
  const FITS = CATEGORIES.filter((c) => CLASS_SPECS[c.slug as CategorySlug].maxSeats >= t.pax);
  const groups: FilterGroup[] = [
    { title: "Category", items: [{ href: link({ category: "" }), label: "All", on: !t.category }, ...FITS.map((c) => ({ href: link({ category: c.slug }), label: c.short, on: t.category === c.slug }))] },
    ...MORE,
    { title: "Cabin", items: AMENITY_CHIPS.map((am) => ({ href: link({ amenity: amenity === am ? "" : am }), label: am, on: amenity === am })) },
    { title: "Sort by", items: SORTS.map(([v, l]) => ({ href: link({ sort: v }), label: l, on: sort === v })) },
  ];
  const widgetInitial = { trip: t.trip, pax: t.pax, legs: t.legs.map((l) => ({ ...l, time: l.time ?? "" })) };
  const widgetExtra = t.category ? `category=${t.category}` : "";

  return (
    <>
      <div className="border-b border-line">
        <div className="wrap py-5 lg:py-10">
          <div className="mb-4 lg:mb-5"><BookingSteps at={hasTrip ? 2 : 1} /></div>
          <h1 className="text-[22px] tracking-[-0.015em] text-navy lg:mt-2 lg:text-[32px]">{hasTrip ? `Aircraft from ${t.legs[0].from}` : "Browse the fleet"}</h1>
          {hasTrip ? (
            <div className="mt-3 hidden flex-wrap items-center gap-x-5 gap-y-2 text-[14px] lg:flex">
              <span className="inline-flex flex-wrap items-center gap-2 font-medium"><JetProfile size={16} />{t.legs.map((l, i) => <RoutePair key={i} from={l.from} to={l.to} />)}</span>
              <span className="muted inline-flex items-center gap-2"><CalendarDays size={16} /> {t.legs.map((l) => l.date ? dateShort(l.date) : "Date needed").join(", ")}</span>
              <span className="muted inline-flex items-center gap-2"><CabinSeat size={16} /> {t.pax} passengers · {TRIP_TYPES[t.trip]}</span>
            </div>
          ) : <p className="muted mt-2 hidden max-w-xl text-[15px] lg:block">Pick a specific jet, or enter your trip to compare every class with an estimate.</p>}
          <div className="mt-4 lg:hidden"><MobileSearch initial={widgetInitial} extra={widgetExtra} /></div>
          <div className="mt-6 hidden lg:block"><BookingWidget variant="bar" initial={widgetInitial} extra={widgetExtra} /></div>
        </div>
      </div>

      <div className="wrap py-4 lg:py-6">
        {/* Phones: category chips plus one Filters sheet */}
        <div className="flex items-center gap-2 lg:hidden">
          <FilterSheet groups={groups} count={options.length} clearHref={link({ category: "", amenity: "", sort: "", audit: "", year: "", cal: "", within: "" })} />
          <div className="no-scrollbar -mr-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pr-4">
            {groups[0].items.map((it) => <Link key={it.label} href={it.href} className={`chip shrink-0 ${it.on ? "chip-on" : ""}`}>{it.label}</Link>)}
          </div>
        </div>

        <div className="no-scrollbar -mx-4 hidden items-center gap-2 overflow-x-auto px-4 pb-1 lg:flex">
          <span className="inline-flex shrink-0 items-center gap-1.5 pr-1 text-[13px] font-semibold text-charcoal"><SlidersHorizontal size={16} /> Filters</span>
          <Link href={link({ category: "" })} className={`chip shrink-0 ${!t.category ? "chip-on" : ""}`}>All categories</Link>
          {FITS.map((c) => (
            <Link key={c.slug} href={link({ category: c.slug })} className={`chip shrink-0 ${t.category === c.slug ? "chip-on" : ""}`}>{c.name}</Link>
          ))}
        </div>
        <div className="mt-2 hidden flex-wrap items-center gap-x-2 gap-y-2 pb-1 lg:flex">
          {MORE.map((g, gi) => (
            <span key={g.title} className={`inline-flex shrink-0 items-center gap-2 ${gi ? "border-l border-line pl-3" : ""}`}>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-graphite">{g.title.replace(", as listed", "")}</span>
              {g.items.map((it) => <Link key={it.label} href={it.href} className={`chip shrink-0 ${it.on ? "chip-on" : ""}`}>{it.label}</Link>)}
            </span>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 mt-2 hidden items-center gap-2 overflow-x-auto px-4 pb-1 lg:flex">
          {AMENITY_CHIPS.map((am) => (
            <Link key={am} href={link({ amenity: amenity === am ? "" : am })} className={`chip shrink-0 ${amenity === am ? "chip-on" : ""}`}>{am}</Link>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 lg:mt-6">
          <p className="text-[15px]"><span className="font-semibold">{options.length} options</span> <span className="muted">· {tails} tails · seat {t.pax} or more{t.category ? ` in ${categoryName(t.category)}` : ""}</span></p>
          <div className="hidden items-center gap-2 text-[13px] lg:flex">
            <span className="muted">Sort</span>
            {SORTS.map(([v, l]) => (
              <Link key={v} href={link({ sort: v })} className={`chip ${sort === v ? "chip-on" : ""}`}>{l}</Link>
            ))}
          </div>
        </div>

        {missingDate && <div className="mt-4"><Notice tone="warn">Add a date to every leg above so operators can quote your trip.</Notice></div>}

        {groupsByDistance.filter(([, , list]) => list.length > 0).map(([k, label, list]) => (
          <section key={k} className="mt-6 lg:mt-8" aria-label={label || "Aircraft"}>
            {label && <h2 className="eyebrow mb-3 flex items-center gap-3">{label}<span className="h-px flex-1 bg-platinum" aria-hidden /><span className="text-graphite">{list.length}</span></h2>}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((o) => <TailCard key={o.a.id} o={o} legs={t.legs} query={base} departure={t.legs[0]?.from} />)}
            </div>
          </section>
        ))}

        {results.some((a) => a.sample) && options.length > 0 && <p className="muted mt-3 text-[12.5px]">Sample data on staging. Operator names are masked and every listing is confirmed by the operator with your quote.</p>}

        {options.length === 0 && (
          <div className="card mt-6 p-8 text-center">
            <p className="text-[16px] font-semibold">No listed aircraft match yet</p>
            <p className="muted mt-2">Our desk sources from operators beyond the marketplace. Send the trip and we will quote it.</p>
            <Link href={bookAny} className="btn-primary mt-5">Request this trip</Link>
          </div>
        )}

        <div className="card mt-10 flex flex-col items-stretch justify-between gap-4 p-5 lg:mt-12 lg:flex-row lg:items-center lg:p-6">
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

function TailCard({ o, legs, query, departure }: { o: TailOption; legs: { from: string; to: string; time?: string | null }[]; query: string; departure?: string }) {
  const { a, nm } = o;
  const cat = a.category as CategorySlug;
  const hours = legs.length && a.cruise_kts ? flightHoursAt(legs, a.cruise_kts) : null;
  const est = legs.length ? tripEstimate(legs, cat) : null;
  const where = o.proximity === "floating" ? `Floating fleet, departs ${departure ?? "anywhere"}`
    : nm == null ? (a.base_icao ? `Based ${a.base_icao}` : "Floating fleet")
    : o.proximity === "at" ? `At ${departure}` : `${a.base_icao} · ${nm.toLocaleString()} nm`;
  const group = o.count > 1;
  const name = withMaker(a.manufacturer, o.proximity === "floating" ? o.fleetLabel ?? a.type : a.type);
  const audit = a.safety_audit ?? a.safety_tier;
  const seats = o.seatsToConfirm ? "Seats to confirm" : `${span(o.seats)} seats`;
  const year = group ? span(o.years) : a.year ? String(a.year) : "Year to confirm";
  const calendar = o.calendarHours != null || o.synced ? calendarLabel(o.calendarHours, o.synced) : hours ? hoursLabel(hours) : "Calendar not shared";
  // Airline style schedule line for the first flight: departure, block time, arrival.
  const l0 = legs[0];
  const h0 = l0 ? flightHoursAt([l0], a.cruise_kts ?? CLASS_SPECS[cat]?.cruiseKts ?? 450) : null;
  const schedule = l0 ? (
    <div className="mb-4 flex items-center gap-3 border-b border-line pb-4 text-navy">
      <div><p className="code-wide text-[14px]">{l0.from}</p><p className="mt-1 text-[11.5px] text-graphite num">{l0.time ? `Departs ${l0.time}` : "Time open"}</p></div>
      <div className="flex flex-1 flex-col items-center"><span className="text-[11px] text-graphite num">{h0 ? hoursLabel(h0) : ""}</span><span className="mt-1 h-px w-full bg-navy/30" aria-hidden /><span className="mt-1 text-[9.5px] uppercase tracking-[0.18em] text-palladium">Nonstop</span></div>
      <div className="text-right"><p className="code-wide text-[14px]">{l0.to}</p><p className="mt-1 text-[11.5px] text-graphite">{legs.length > 1 ? `+${legs.length - 1} more ${legs.length > 2 ? "flights" : "flight"}` : "Arrival"}</p></div>
    </div>
  ) : null;
  return (
    <ListingCard
      top={schedule}
      href={`/jets/${a.slug}${query ? `?${query}` : ""}`}
      photo={a.photos[0]} category={cat} alt={`${a.manufacturer} ${a.type}`}
      flags={<><Flag tone="navy">{group ? `${o.count} tails` : o.fleetType ? "Fleet type" : tailLabel(a)}</Flag>{a.sample && <Flag>Sample</Flag>}</>}
      strip={<><span className="inline-flex items-center gap-1.5"><Runway size={13} /> {where}</span>{audit && <span className="inline-flex items-center gap-1 text-white/75"><ShieldCheck size={13} /> {audit}</span>}</>}
      eyebrow={categoryName(a.category)}
      title={group || o.proximity === "floating" || !a.year ? name : `${a.year} ${name}`}
      facts={[["Seats", seats.replace(/ seats$/, "")], ["Year", year ?? "To confirm"], [o.calendarHours != null || o.synced ? "Calendar" : "Flight time", calendar]]}
      figureLabel={est?.total ? "Estimate" : "Price"}
      figure={est?.total ? usd(est.total) : "Quote on request"}
      aside={a.operator_name ?? undefined}
    />
  );
}
