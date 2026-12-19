import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Check, ChevronDown } from "@/components/icons";
import { CabinSeat } from "@/components/icons";
import { BookingWidget } from "@/components/BookingWidget";
import { MobileSearch } from "@/components/MobileSearch";
import { FilterSheet, type FilterGroup } from "@/components/FilterSheet";
import { JetArt } from "@/components/JetArt";
import { dayLabel } from "@/components/mkt/ui";
import { BookingSteps } from "@/components/BookingSteps";
import { Runway, ShieldCheck } from "@/components/icons";
import { byDeparture, span, NEARBY_NM, type TailOption } from "@/lib/tails";
import { calendarLabel } from "@/lib/departure";
import { CLASS_SPECS, flightHoursAt, hoursLabel, tripEstimate, usd } from "@/lib/pricing";
import type { CategorySlug } from "@/lib/catalog";
import { Notice } from "@/components/Section";
import { CATEGORIES, AMENITIES, categoryName } from "@/lib/catalog";
import { listAircraft } from "@/lib/data";
import { parseTrip, tripQuery } from "@/lib/trip";
import { bagsText, parseBags } from "@/lib/bags";
import { TRIP_TYPES } from "@/lib/format";
import { RoutePair } from "@/components/Iata";
import { localArrival } from "@/lib/airports";
import { Departures, ResultsHead } from "@/components/x/Departures";
import { BROKER_SHORT, SINGLE_ENTITY } from "@/lib/legal";
import { fitClasses } from "@/lib/fit";
import { bagTotal } from "@/lib/bags";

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
    for (const [k, v] of Object.entries(over)) { if (v) p.set(k, v); else p.delete(k); }
    return `/search?${p}`;
  };
  const hasTrip = t.legs.length > 0;
  const maxNm = within === "at" ? 0 : within ? Number(within) : Infinity;
  // Only the classes that fit the travelers, bags and longest flight, as in Choose your aircraft.
  const fit = fitClasses(t.pax, bagTotal(parseBags(t.bags)), t.legs);
  const fitOk = (c: string) => !hasTrip || fit.tooBig || fit.classes.includes(c as CategorySlug);
  const options = byDeparture(results, t.legs[0]?.from, { recommend: !sort })
    .filter((o) => !hasTrip || o.proximity === "floating" || (o.proximity === "at" ? true : o.nm != null && o.nm <= maxNm))
    .filter((o) => t.category || fitOk(o.a.category));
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
  const FITS = CATEGORIES.filter((c) => CLASS_SPECS[c.slug as CategorySlug].maxSeats >= t.pax && fitOk(c.slug));
  const groups: FilterGroup[] = [
    ...MORE,
    { title: "Cabin", items: AMENITY_CHIPS.map((am) => ({ href: link({ amenity: amenity === am ? "" : am }), label: am, on: amenity === am })) },
    { title: "Sort by", items: SORTS.map(([v, l]) => ({ href: link({ sort: v }), label: l, on: sort === v })) },
  ];
  const widgetInitial = { trip: t.trip, pax: t.pax, bags: t.bags, legs: t.legs.map((l) => ({ ...l, time: l.time ?? "" })) };
  const bagLine = t.bags ? bagsText(parseBags(t.bags)) : "";
  const widgetExtra = t.category ? `category=${t.category}` : "";

  // Airline style date strip: the same trip a few days either side, every leg moved together.
  const first = t.legs[0]?.date;
  const shiftDays = (iso: string, n: number) => { const x = new Date(`${iso}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const today = new Date().toISOString().slice(0, 10);
  const strip = first ? [-3, -2, -1, 0, 1, 2, 3].map((n) => ({ n, date: shiftDays(first, n) })).filter((x) => x.date >= today) : [];
  const dateHref = (n: number) => {
    const p = new URLSearchParams(link({}).split("?")[1]);
    p.set("legs", JSON.stringify(t.legs.map((l) => ({ ...l, date: l.date ? shiftDays(l.date, n) : l.date }))));
    return `/search?${p}`;
  };
  const clearAll = link({ category: "", amenity: "", sort: "", audit: "", year: "", cal: "", within: "" });

  const cab = one("cab");
  return (
    <>
      {hasTrip ? (
        <>
          <ResultsHead t={t} cab={cab} />
          <Departures t={t} cab={cab} />
          <div className="x-wrap"><p className="x-note">{BROKER_SHORT} {SINGLE_ENTITY}</p></div>
        </>
      ) : (<>
      <div className="border-b border-line bg-white">
        <div className="wrap py-4 lg:py-6"><BookingSteps at={hasTrip ? 2 : 1} /></div>
      </div>

      {/* The trip, collapsed to one line as on an airline results page. Modify opens the search. */}
      <div className="border-b border-line bg-mist">
        <div className="wrap py-4 lg:py-5">
          <div className="lg:hidden"><MobileSearch initial={widgetInitial} extra={widgetExtra} /></div>
          {hasTrip ? (
            <details className="group hidden lg:block">
              <summary className="flex cursor-pointer list-none items-center gap-6 [&::-webkit-details-marker]:hidden">
                <span className="inline-flex flex-wrap items-center gap-3 text-[15px] font-medium text-ink">{t.legs.map((l, i) => <RoutePair key={i} from={l.from} to={l.to} />)}</span>
                <span className="h-5 w-px bg-rule" aria-hidden />
                <span className="inline-flex items-center gap-2 text-[15px] text-charcoal"><CalendarDays size={16} /> {t.legs.map((l) => l.date ? dayLabel(l.date) : "Date needed").join(", ")}</span>
                <span className="inline-flex items-center gap-2 text-[15px] text-charcoal"><CabinSeat size={16} /> {t.pax} {t.pax === 1 ? "passenger" : "passengers"}{bagLine ? ` · ${bagLine}` : ""} · {TRIP_TYPES[t.trip]}</span>
                <span className="btn-secondary btn-sm ml-auto group-open:hidden">Modify search</span>
                <span className="btn-ghost btn-sm ml-auto hidden group-open:inline-flex">Close</span>
              </summary>
              <div className="mt-5"><BookingWidget variant="bar" initial={widgetInitial} extra={widgetExtra} /></div>
            </details>
          ) : (
            <div className="hidden lg:block">
              <h1 className="text-[28px] leading-tight tracking-[-0.015em] text-ink">Browse the fleet</h1>
              <p className="mt-2 max-w-xl text-[15px] text-graphite">Pick a specific jet, or enter your trip to compare every class with an estimate.</p>
              <div className="mt-5"><BookingWidget variant="bar" initial={widgetInitial} extra={widgetExtra} /></div>
            </div>
          )}
        </div>
        {strip.length > 1 && (
          <nav aria-label="Change date" className="wrap pb-4">
            <ol className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              {strip.map(({ n, date }) => (
                <li key={date} className="shrink-0">
                  <Link href={dateHref(n)} aria-current={n === 0 ? "date" : undefined}
                    className={`flex h-14 min-w-[92px] flex-col items-center justify-center rounded-lg border px-3 text-center transition ${n === 0 ? "border-navy bg-white text-ink ring-1 ring-navy" : "border-line bg-white text-charcoal hover:border-silver"}`}>
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-graphite">{new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</span>
                    <span className="mt-1 text-[15px] font-medium num">{new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
      </>)}
      <div className="wrap py-6 lg:py-8">
        {hasTrip && <div className="x-jets"><h2>Or choose a specific jet</h2><p>Aircraft available from {t.legs[0].from}, each confirmed by its operator with your quote.</p></div>}
        {/* One row: class chips, one Filters sheet for everything else, and sort. */}
        <div className="flex items-center gap-2">
          <FilterSheet groups={groups} count={options.length} clearHref={clearAll} />
          <div className="no-scrollbar -mr-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pr-4 lg:mr-0 lg:pr-0">
            <Link href={link({ category: "" })} className={`chip shrink-0 ${!t.category ? "chip-on" : ""}`}>All</Link>
            {FITS.map((c) => <Link key={c.slug} href={link({ category: c.slug })} className={`chip shrink-0 ${t.category === c.slug ? "chip-on" : ""}`}>{c.short}</Link>)}
          </div>
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <span className="text-[13px] text-graphite">Sort by</span>
            <SortMenu items={SORTS.map(([v, l]) => ({ href: link({ sort: v }), label: l, on: sort === v }))} />
          </div>
        </div>

        <p className="mt-6"><span className="xres-count block">{options.length} {options.length === 1 ? "option" : "options"}</span> <span className="mt-2 block text-[14px] text-graphite">{tails} tails · {t.pax}+ seats{t.category ? ` · ${categoryName(t.category)}` : ""}</span></p>

        {missingDate && <div className="mt-4"><Notice tone="warn">Add a date to every leg so operators can quote your trip.</Notice></div>}

        {groupsByDistance.filter(([, , list]) => list.length > 0).map(([k, label, list]) => (
          <section key={k} className="mt-10" aria-label={label || "Aircraft"}>
            {label && <h2 className="xres-group">{label}<i aria-hidden /><span className="num">{list.length}</span></h2>}
            <ul className="xres-list">
              {list.map((o) => <li key={o.a.id} className="xres-card"><TailRow o={o} legs={t.legs} query={base} departure={t.legs[0]?.from} /></li>)}
            </ul>
          </section>
        ))}

        {results.some((a) => a.sample) && options.length > 0 && <p className="mt-4 text-[12px] text-graphite">Sample data on staging. Operator names are masked and every listing is confirmed by the operator with your quote.</p>}

        {options.length === 0 && (
          <div className="mt-6 rounded-xl border border-line p-8 text-center">
            <p className="text-[17px] font-medium">No listed aircraft match yet</p>
            <p className="mt-2 text-graphite">Our desk sources from operators beyond the marketplace. Send the trip and we will quote it.</p>
            <Link href={bookAny} className="btn-primary mt-6">Request this trip</Link>
          </div>
        )}

        <div className="mt-10 flex flex-col items-stretch justify-between gap-4 rounded-xl bg-mist p-6 lg:mt-12 lg:flex-row lg:items-center">
          <div>
            <p className="text-[17px] font-medium">Not sure which jet fits?</p>
            <p className="mt-1 text-[15px] text-graphite">Request by class and we quote the best available aircraft from certificated operators.</p>
          </div>
          <Link href={bookAny} className="btn-primary">Request by class</Link>
        </div>
      </div>
    </>
  );
}

// Sort as one small menu instead of a row of chips.
function SortMenu({ items }: { items: { href: string; label: string; on: boolean }[] }) {
  const cur = items.find((i) => i.on) ?? items[0];
  return (
    <details className="relative">
      <summary className="chip cursor-pointer list-none [&::-webkit-details-marker]:hidden">{cur.label}<ChevronDown size={14} /></summary>
      <ul className="absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-[0_8px_24px_rgba(0,0,0,.08)]">
        {items.map((i) => <li key={i.label}><Link href={i.href} className={`flex h-11 items-center justify-between px-4 text-[14px] hover:bg-mist ${i.on ? "font-medium text-ink" : "text-charcoal"}`}>{i.label}{i.on && <Check size={14} />}</Link></li>)}
      </ul>
    </details>
  );
}

// One result as a row, as on an airline results page: the aircraft, the schedule for the
// first flight, the facts that decide, and the price with Select on the right.
function TailRow({ o, legs, query, departure }: { o: TailOption; legs: { from: string; to: string; time?: string | null; date?: string | null }[]; query: string; departure?: string }) {
  const { a, nm } = o;
  const cat = a.category as CategorySlug;
  const est = legs.length ? tripEstimate(legs, cat) : null;
  const where = o.proximity === "floating" ? `Floating fleet, departs ${departure ?? "anywhere"}`
    : nm == null ? (a.base_icao ? `Based at ${a.base_icao}` : "Floating fleet")
    : o.proximity === "at" ? `Based at ${departure}` : `Based at ${a.base_icao}, ${nm.toLocaleString()} nm away`;
  const group = o.count > 1;
  const name = withMaker(a.manufacturer, o.proximity === "floating" ? o.fleetLabel ?? a.type : a.type);
  const audit = a.safety_audit ?? a.safety_tier;
  const seats = o.seatsToConfirm ? "Seats to confirm" : `${span(o.seats)} seats`;
  const year = group ? span(o.years) : a.year ? String(a.year) : null;
  const calendar = o.calendarHours != null || o.synced ? calendarLabel(o.calendarHours, o.synced) : null;
  const l0 = legs[0];
  const h0 = l0 ? flightHoursAt([l0], a.cruise_kts ?? CLASS_SPECS[cat]?.cruiseKts ?? 450) : null;
  const arrival = l0 && h0 && l0.time && l0.from && l0.to ? localArrival(l0.from, l0.to, l0.date ?? undefined, l0.time, h0) : undefined;
  const href = `/jets/${a.slug}${query ? `?${query}` : ""}`;
  return (
    <Link href={href} className="group grid grid-cols-[96px_1fr] gap-x-4 gap-y-3 p-4 transition hover:bg-mist/60 sm:grid-cols-[136px_1fr_auto] sm:items-center lg:grid-cols-[160px_minmax(0,1fr)_minmax(0,220px)_auto] lg:gap-x-6 lg:p-5">
      {/* Every row uses the type's own drawing, sized by class, so a list never mixes photos
          with drawings. Photos are on the aircraft page. */}
      <JetArt category={cat} type={a.type} className="aspect-[16/10] w-full rounded-lg" label={`${name} drawing`} />
      <div className="min-w-0">
        <p className="text-[12px] text-graphite">{CATEGORIES.find((c) => c.slug === cat)?.short ?? categoryName(cat)}{a.sample ? " · Sample" : ""}</p>
        <h3 className="xres-title mt-1 truncate text-ink">{group || o.proximity === "floating" || !a.year ? name : `${a.year} ${name}`}</h3>
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-graphite">
          <span className="inline-flex items-center gap-1"><CabinSeat size={14} /> {seats}</span>
          {year && <span>{group ? `Years ${year}` : `Built ${year}`}</span>}
          <span className="inline-flex items-center gap-1"><Runway size={14} /> {where}</span>
        </p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-[12px] text-graphite">
          {group && <span>{o.count} aircraft</span>}
          {audit && <span className="inline-flex items-center gap-1"><ShieldCheck size={13} /> {audit}</span>}
          {calendar && <span>{calendar}</span>}
          {a.operator_name && <span>{a.operator_name}</span>}
        </p>
      </div>
      {l0 ? (
        <div className="col-span-2 flex items-center gap-3 text-ink sm:col-span-1 sm:col-start-2 lg:col-start-auto">
          <div><p className="code-wide text-[14px]">{l0.from}</p><p className="mt-1 text-[12px] text-graphite num">{l0.time ? fmtTime(l0.time) : "Any time"}</p></div>
          <div className="flex flex-1 flex-col items-center"><span className="text-[12px] text-graphite num">{h0 ? hoursLabel(h0) : ""}</span><span className="mt-1 h-px w-full bg-rule" aria-hidden /><span className="mt-1 text-[11px] text-graphite">{legs.length > 1 ? `+${legs.length - 1} ${legs.length > 2 ? "flights" : "flight"}` : "Nonstop"}</span></div>
          <div className="text-right"><p className="code-wide text-[14px]">{l0.to}</p><p className="mt-1 text-[12px] text-graphite">{arrival ? `${fmtTime(arrival.hhmm)}${arrival.dayShift > 0 ? " +1" : ""}` : "Arrival"}</p></div>
        </div>
      ) : <span className="hidden lg:block" />}
      <div className="col-span-2 flex items-center justify-between gap-4 border-t border-line pt-3 sm:col-span-1 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:block sm:border-0 sm:pt-0 sm:text-right lg:col-start-4 lg:row-span-1">
        <div>
          <p className="xres-price text-ink num">{est?.total ? usd(est.total) : "Quote"}</p>
          <p className="text-[12px] text-graphite">{est?.total ? "Estimate, all legs" : "On request"}</p>
        </div>
        <span className="btn-primary btn-sm mt-0 sm:mt-3">Select</span>
      </div>
    </Link>
  );
}

/** "14:30" to "2:30 PM", local to the departure airport. */
function fmtTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
