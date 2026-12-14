// Accepted jets for a trip, in the Turo and Airbnb style: a photo card per
// quote with the all in price, and a detail page per jet. Tail numbers,
// ratings and supplier contacts never appear.
import Link from "next/link";
import { fitPhoto } from "@/lib/service-visuals";
import { Clock, Wifi, Luggage } from "@/components/icons";
import { CabinSeat, JetChauffeur } from "@/components/icons";
import { formatMoney } from "@/lib/mkt/money";
import type { OfferCard, Comparison } from "@/lib/mkt/offers";
import { StatusPill } from "@/components/Badges";
import { JET_PLACEHOLDER, makerPhoto } from "./ui";

export const TERM_LABEL: Record<string, string> = { cancellation: "Cancellation", payment: "Payment", catering: "Catering", wifi: "Wi-Fi", deicing: "De-icing", waiting: "Waiting time", other: "Other" };

export const jetName = (c: OfferCard) => `${c.aircraft.manufacturer} ${c.aircraft.model}`;

export function flightMinutes(c: OfferCard) {
  return c.legs.reduce((s, l) => s + Math.max(0, (Date.parse(l.arriveUtc) - Date.parse(l.departUtc)) / 60000), 0);
}
export const hm = (m: number) => (m ? `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m` : "");

export function quotePhotos(c: OfferCard) {
  const imgs = [...c.images].sort((a, b) => (a.kind === "exterior" ? -1 : b.kind === "exterior" ? 1 : 0));
  if (imgs.length) return imgs.map((i) => ({ ...i, placeholder: false }));
  const url = makerPhoto(c.aircraft.manufacturer, c.aircraft.model, c.aircraft.category);
  return [url
    ? { url, kind: "exterior", representative: true, placeholder: false, alt: `${jetName(c)}, representative photo` }
    : { url: JET_PLACEHOLDER, kind: "exterior", representative: true, placeholder: true, alt: `${jetName(c)}, photos on request` }];
}

export function FloorPlan({ seats }: { seats: number }) {
  // Representative layout: club seats in pairs, drawn to fit, never stretched.
  const rows = Math.ceil(Math.min(seats, 19) / 2);
  return (
    <figure className="m-0 space-y-2">
      <svg viewBox={`0 0 ${rows * 26 + 40} 64`} className="h-20 w-auto max-w-full" preserveAspectRatio="xMinYMid meet" role="img" aria-label={`Representative floor plan with ${seats} seats`}>
        <rect x="2" y="6" width={rows * 26 + 36} height="52" rx="26" className="fill-mist stroke-platinum" strokeWidth="2" />
        {Array.from({ length: rows }).map((_, i) => (
          <g key={i}>
            <rect x={24 + i * 26} y="14" width="18" height="14" rx="4" className="fill-white stroke-silver" />
            {i * 2 + 1 < seats && <rect x={24 + i * 26} y="36" width="18" height="14" rx="4" className="fill-white stroke-silver" />}
          </g>
        ))}
      </svg>
      <figcaption className="text-[12px] text-graphite">Representative floor plan, {seats} seats</figcaption>
    </figure>
  );
}

export function QuoteBadges({ card, cmp, overlay = false }: { card: OfferCard; cmp: Comparison; overlay?: boolean }) {
  return (
    <span className={`flex flex-wrap gap-1 ${overlay ? "[&>*]:bg-white/95 [&>*]:text-ink [&>*]:shadow-sm [&>*]:ring-0" : ""}`}>
      {card.expired && <StatusPill tone="bad">Expired</StatusPill>}
      {card.status === "accepted" && <StatusPill tone="ok">Selected</StatusPill>}
      {cmp.cheapest === card.versionId && <StatusPill tone="dark">Best price</StatusPill>}
      {cmp.earliest === card.versionId && <StatusPill tone="neutral">Earliest</StatusPill>}
    </span>
  );
}

export function QuoteFacts({ c, large = false }: { c: OfferCard; large?: boolean }) {
  const mins = flightMinutes(c);
  const wifi = c.aircraft.amenities.some((a) => /wi-?fi|internet/i.test(a));
  const facts: [typeof CabinSeat, string][] = [
    [CabinSeat, `${c.aircraft.seats} seats`],
    ...(mins ? [[Clock, hm(mins)] as [typeof CabinSeat, string]] : []),
    ...(c.aircraft.luggageCuft ? [[Luggage, `${c.aircraft.luggageCuft} cu ft`] as [typeof CabinSeat, string]] : []),
    ...(wifi ? [[Wifi, "Wi-Fi"] as [typeof CabinSeat, string]] : []),
    ...(c.includesChauffeur ? [[JetChauffeur, "Car included"] as [typeof CabinSeat, string]] : []),
  ];
  return (
    <ul className={`flex flex-wrap gap-x-3 gap-y-1 text-graphite ${large ? "text-[14px]" : "text-[13px]"}`}>
      {facts.map(([I, t]) => <li key={t} className="inline-flex items-center gap-1"><I size={large ? 15 : 13} aria-hidden />{t}</li>)}
    </ul>
  );
}

export const SORTS = [["price", "Best price"], ["time", "Earliest"], ["seats", "Most seats"], ["newest", "Newest jet"]] as const;
export type SortKey = (typeof SORTS)[number][0];

export function sortQuotes(cards: OfferCard[], sort: SortKey) {
  const live = (c: OfferCard) => (c.expired ? 1 : 0);
  return [...cards].sort((a, b) => live(a) - live(b) || (
    sort === "time" ? a.legs[0].departUtc.localeCompare(b.legs[0].departUtc)
      : sort === "seats" ? b.aircraft.seats - a.aircraft.seats
        : sort === "newest" ? (b.aircraft.year ?? 0) - (a.aircraft.year ?? 0)
          : a.totalMinor - b.totalMinor));
}

/** The list of accepted jets: a photo card per quote, each opening its own page. */
export function QuoteFeed({ cards, cmp, tripRef, sort }: { cards: OfferCard[]; cmp: Comparison; tripRef: string; sort: SortKey }) {
  const base = `/trips/${encodeURIComponent(tripRef)}`;
  const list = sortQuotes(cards, sort);
  return (
    <div>
      <nav aria-label="Sort quotes" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {SORTS.map(([k, l]) => <Link key={k} href={`${base}?sort=${k}#quotes`} scroll={false} aria-current={sort === k ? "true" : undefined} className={`chip shrink-0 ${sort === k ? "chip-on" : ""}`}>{l}</Link>)}
      </nav>
      {cmp.basis && <p className="mb-3 text-[13px] text-graphite">Quotes are in different currencies. Best price compares totals in USD at sandbox rates.</p>}
      <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => {
          const photo = quotePhotos(c)[0];
          return (
            <li key={c.versionId} className={c.expired ? "opacity-60" : ""}>
              <Link href={`${base}/quotes/${c.versionId}`} className="group block rounded-lg focus-visible:outline-offset-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-mist">
                  <img src={photo.url} alt={photo.alt} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" style={{ objectPosition: fitPhoto(photo.url, 4 / 3).position }} />
                  <div className="absolute left-3 top-3"><QuoteBadges card={c} cmp={cmp} overlay /></div>
                  {photo.representative && <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-charcoal backdrop-blur">{photo.placeholder ? "Photos on request" : "Representative photo"}</span>}
                  {c.images.length > 1 && <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white">{c.images.length} photos</span>}
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[17px] font-semibold tracking-[-0.01em]">{jetName(c)}</p>
                    <p className="truncate text-[14px] text-graphite">{c.aircraft.year ? `${c.aircraft.year} · ` : ""}{c.carrier.name}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[17px] font-semibold">{formatMoney(c.totalMinor, c.currency)}</p>
                    <p className="text-[12px] text-graphite">{c.taxStatus === "pending_review" ? "taxes in review" : "total, all in"}</p>
                  </div>
                </div>
                <div className="mt-2"><QuoteFacts c={c} /></div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
