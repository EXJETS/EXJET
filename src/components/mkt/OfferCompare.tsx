// Traveler quote comparison. Phones get stacked cards that show the price,
// first departure and status without opening anything; desktops get an
// aligned table. Tail numbers, ratings and supplier contacts never appear.
import { formatMoney } from "@/lib/mkt/money";
import type { OfferCard, Comparison } from "@/lib/mkt/offers";
import { StatusPill } from "@/components/Badges";
import { localDateTime } from "./status";
import { PhotoCard, Rows, jetPhoto } from "./ui";
import { selectOfferAction } from "@/app/trips/[ref]/native-actions";

const TERM_LABEL: Record<string, string> = { cancellation: "Cancellation", payment: "Payment", catering: "Catering", wifi: "Wi-Fi", deicing: "De-icing", waiting: "Waiting time", other: "Other" };

function FloorPlan({ seats }: { seats: number }) {
  // Representative layout: club seats in pairs, drawn to fit, never stretched.
  const rows = Math.ceil(Math.min(seats, 19) / 2);
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${rows * 26 + 40} 64`} className="h-14 w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Representative floor plan with ${seats} seats`}>
        <rect x="2" y="6" width={rows * 26 + 36} height="52" rx="26" className="fill-mist stroke-platinum" strokeWidth="2" />
        {Array.from({ length: rows }).map((_, i) => (
          <g key={i}>
            <rect x={24 + i * 26} y="14" width="18" height="14" rx="4" className="fill-white stroke-silver" />
            {i * 2 + 1 < seats && <rect x={24 + i * 26} y="36" width="18" height="14" rx="4" className="fill-white stroke-silver" />}
          </g>
        ))}
      </svg>
      <figcaption className="text-[11px] text-graphite">Representative floor plan, {seats} seats</figcaption>
    </figure>
  );
}

function Photo({ card }: { card: OfferCard }) {
  const img = card.images.find((i) => i.kind === "exterior") ?? card.images[0];
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-mist">
      {img ? <img src={img.url} alt={img.alt} className="h-full w-full object-contain" loading="lazy" /> : <div className="grid h-full place-items-center text-[13px] text-graphite">{card.aircraft.manufacturer} {card.aircraft.model}</div>}
      {img?.representative !== false && <span className="absolute bottom-1.5 left-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-charcoal">Representative photo</span>}
    </div>
  );
}

function Badges({ card, cmp, overlay = false }: { card: OfferCard; cmp: Comparison; overlay?: boolean }) {
  return (
    <span className={`flex flex-wrap gap-1 ${overlay ? "[&>*]:bg-white/95 [&>*]:text-ink [&>*]:shadow-sm [&>*]:ring-0" : ""}`}>
      {card.expired && <StatusPill tone="bad">Expired</StatusPill>}
      {card.status === "accepted" && <StatusPill tone="ok">Selected</StatusPill>}
      {cmp.cheapest === card.versionId && <StatusPill tone="dark">Lowest total</StatusPill>}
      {cmp.earliest === card.versionId && <StatusPill tone="neutral">Earliest departure</StatusPill>}
    </span>
  );
}

function SelectButton({ card, tripRef, canSelect }: { card: OfferCard; tripRef: string; canSelect: boolean }) {
  if (card.expired) return <p className="text-[13px] text-bad">This quote expired at {new Date(card.validUntil).toUTCString().slice(5, 22)} UTC. Ask us for a new price.</p>;
  if (!canSelect) return null;
  return (
    <form action={selectOfferAction}>
      <input type="hidden" name="tripRef" value={tripRef} />
      <input type="hidden" name="versionId" value={card.versionId} />
      <button className="btn-primary h-12! w-full rounded-xl! text-[16px]!">Select and review</button>
    </form>
  );
}

export function OfferCompare({ cards, cmp, tripRef, canSelect }: { cards: OfferCard[]; cmp: Comparison; tripRef: string; canSelect: boolean }) {
  const termKeys = [...new Set(cards.flatMap((c) => Object.keys(c.terms)))];
  return (
    <div>
      {cmp.basis && <p className="mb-3 text-[13px] text-graphite">Quotes are in different currencies. Lowest total is compared in USD at {cmp.basis.rates.map((r) => `${(r.ratePpm / 1e6).toFixed(4)} USD per ${r.from}`).join(", ")} (sandbox rates).</p>}
      {/* Phone: one big photo card per quote, price first */}
      <ul className="space-y-8 lg:hidden">
        {cards.map((c) => {
          const first = c.legs[0];
          const dep = first ? localDateTime(first.departLocal, first.departAbbr) : null;
          const img = c.images.find((i) => i.kind === "exterior") ?? c.images[0];
          return (
            <li key={c.versionId} className={c.expired ? "opacity-60" : ""}>
              <PhotoCard
                photo={img?.url ?? jetPhoto(c.aircraft.model, c.aircraft.category)} alt={img?.alt ?? `${c.aircraft.manufacturer} ${c.aircraft.model}`} representative={img?.representative !== false}
                badge={<Badges card={c} cmp={cmp} overlay />}
                title={`${c.aircraft.manufacturer} ${c.aircraft.model}`}
                sub={`${c.aircraft.seats} seats${c.aircraft.year ? ` · ${c.aircraft.year}` : ""} · ${c.carrier.name}`}
                price={formatMoney(c.totalMinor, c.currency)} priceNote={c.taxStatus === "pending_review" ? "taxes under review" : "total, all in"}
              >
                <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
                  {dep && <span className="rounded-full bg-mist px-3 py-1.5">Departs {dep.date}, {dep.time}</span>}
                  {c.includesChauffeur && <span className="rounded-full bg-mist px-3 py-1.5 font-medium text-charcoal">Chauffeur included</span>}
                  {c.via && <span className="rounded-full bg-mist px-3 py-1.5">Via {c.via.name}</span>}
                </div>
                <details className="group mt-3 text-[14px] [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex h-11 cursor-pointer list-none items-center justify-between border-b border-platinum font-medium">Price, schedule and terms <span aria-hidden className="text-[20px] text-palladium transition group-open:rotate-45">+</span></summary>
                  <div className="space-y-3 pt-3">
                    <Rows rows={[
                      { label: "Charter price", value: formatMoney(c.subtotalMinor, c.currency) },
                      { label: "EXJET fee (4%)", value: formatMoney(c.feeMinor, c.currency) },
                      ...c.taxLines.map((t) => ({ label: t.label, value: formatMoney(t.minor, c.currency), muted: true })),
                    ]} total={{ label: "Total", value: formatMoney(c.totalMinor, c.currency) }} />
                    <ul className="space-y-1 text-graphite">{c.legs.map((l) => { const d = localDateTime(l.departLocal, l.departAbbr); const a = localDateTime(l.arriveLocal, l.arriveAbbr); return <li key={l.seq}><span className="font-medium text-ink">{l.from} to {l.to}</span> · {d.date}, {d.time} to {a.time}</li>; })}</ul>
                    <FloorPlan seats={c.floorPlan.seats} />
                    {Object.entries(c.terms).map(([k, v]) => <p key={k}><span className="font-medium">{TERM_LABEL[k] ?? k}:</span> {v}</p>)}
                    <p className="text-[13px] text-graphite">Quote valid until {new Date(c.validUntil).toUTCString().slice(5, 22)} UTC.</p>
                  </div>
                </details>
                <div className="mt-4"><SelectButton card={c} tripRef={tripRef} canSelect={canSelect} /></div>
              </PhotoCard>
            </li>
          );
        })}
      </ul>
      {/* Desktop: aligned columns */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full table-fixed border-separate border-spacing-0 text-[14px]">
          <caption className="sr-only">Quote comparison</caption>
          <thead>
            <tr>
              <th scope="col" className="w-44 p-3 text-left align-bottom text-[12px] font-medium uppercase tracking-wide text-graphite">Quote</th>
              {cards.map((c) => (
                <th key={c.versionId} scope="col" className="p-3 text-left align-top font-normal">
                  <Photo card={c} />
                  <p className="mt-2 font-semibold">{c.aircraft.manufacturer} {c.aircraft.model}</p>
                  <div className="mt-1"><Badges card={c} cmp={cmp} /></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="Total payable" cells={cards.map((c) => <span key={c.versionId} className="text-[20px] font-semibold">{formatMoney(c.totalMinor, c.currency)}</span>)} />
            <Row label="Charter price" cells={cards.map((c) => formatMoney(c.subtotalMinor, c.currency))} />
            <Row label="EXJET fee (4%)" cells={cards.map((c) => formatMoney(c.feeMinor, c.currency))} />
            <Row label="Taxes" cells={cards.map((c) => c.taxStatus === "pending_review" ? "Under review" : c.taxLines.length ? c.taxLines.map((t) => `${t.label} ${formatMoney(t.minor, c.currency)}`).join(", ") : "None listed")} />
            {cards[0]?.legs.map((_, i) => (
              <Row key={i} label={`Leg ${i + 1}`} cells={cards.map((c) => { const l = c.legs[i]; if (!l) return "-"; const d = localDateTime(l.departLocal, l.departAbbr); const a = localDateTime(l.arriveLocal, l.arriveAbbr); return `${l.from} ${d.date} ${d.time} → ${l.to} ${a.time}`; })} />
            ))}
            <Row label="Seats and bags" cells={cards.map((c) => `${c.aircraft.seats} seats${c.aircraft.luggageCuft ? `, ${c.aircraft.luggageCuft} cu ft` : ""}`)} />
            <Row label="Floor plan" cells={cards.map((c) => <FloorPlan key={c.versionId} seats={c.floorPlan.seats} />)} />
            <Row label="Amenities" cells={cards.map((c) => c.aircraft.amenities.length ? c.aircraft.amenities.join(", ") : "Ask us")} />
            <Row label="Operating carrier" cells={cards.map((c) => `${c.carrier.name}${c.carrier.authority ? ` (${c.carrier.authority})` : ""}${c.via ? `, via ${c.via.name} (broker)` : ""}`)} />
            <Row label="Chauffeur" cells={cards.map((c) => c.includesChauffeur ? "Included" : "Add after selecting")} />
            {termKeys.map((k) => <Row key={k} label={TERM_LABEL[k] ?? k} highlight={cmp.differingTerms.includes(k)} cells={cards.map((c) => c.terms[k] ?? "-")} />)}
            <Row label="Valid until" cells={cards.map((c) => `${new Date(c.validUntil).toUTCString().slice(5, 22)} UTC`)} />
            <Row label="" cells={cards.map((c) => <SelectButton key={c.versionId} card={c} tripRef={tripRef} canSelect={canSelect} />)} />
          </tbody>
        </table>
        {cmp.differingTerms.length > 0 && <p className="mt-2 text-[12px] text-graphite">Highlighted rows have terms that differ between quotes.</p>}
      </div>
    </div>
  );
}

function Row({ label, cells, highlight }: { label: string; cells: React.ReactNode[]; highlight?: boolean }) {
  return (
    <tr className={highlight ? "bg-[#fbf1dc]/40" : ""}>
      <th scope="row" className="border-t border-platinum p-3 text-left align-top text-[13px] font-medium text-graphite">{label}</th>
      {cells.map((c, i) => <td key={i} className="border-t border-platinum p-3 align-top">{c}</td>)}
    </tr>
  );
}
