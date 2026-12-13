import type { Metadata } from "next";
import Link from "next/link";
import { requireMarketplace, optionalActor } from "@/lib/mkt/web";
import { listings, myHospitality } from "@/lib/mkt/hospitality";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { Flash } from "@/app/ops/_ui/bits";
import { AppPage, PageTitle, SectionHead, PhotoCard, kindIcon, dayLabel } from "@/components/mkt/ui";
import { stayRequestAction, stayAcceptAction, stayDeclineAction } from "@/app/_mkt/traveler-actions";

export const metadata: Metadata = { title: "Hotels and experiences", robots: { index: false } };
export const dynamic = "force-dynamic";

const KINDS: Record<string, string> = { hotel: "Hotels", resort: "Resorts", villa: "Villas", f1_hospitality: "F1 hospitality", sports: "Sports", private_event: "Private events" };
const AVAIL: Record<string, string> = { confirmed_inventory: "Available", on_request: "On request", unavailable: "Not available" };
const KIND_ONE: Record<string, string> = { hotel: "Hotel", resort: "Resort", villa: "Villa", f1_hospitality: "F1 hospitality", sports: "Sports", private_event: "Private event" };

export default async function Stays({ searchParams }: { searchParams: Promise<{ kind?: string; market?: string; request?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const sp = await searchParams;
  const actor = await optionalActor();
  const [list, mine] = await Promise.all([listings({ kind: sp.kind || undefined, market: sp.market?.trim() || undefined }), actor ? myHospitality(actor) : Promise.resolve([])]);
  const today = new Date().toISOString().slice(0, 10);
  const chip = (k: string, label: string) => {
    const on = (sp.kind ?? "") === k;
    return <Link key={k || "all"} href={k ? `/stays?kind=${k}` : "/stays"} className={`shrink-0 rounded-full px-4 py-2 text-[14px] font-medium ${on ? "bg-ink text-white" : "bg-mist text-charcoal"}`}>{label}</Link>;
  };
  return (
    <AppPage>
      <PageTitle title="Stays and experiences" sub="Ask a verified partner. Nothing is held until they quote and you accept." />
      <div className="mt-3"><StagingNote>Every property and event partner here is fictional. No real partnership or ticket allocation is implied.</StagingNote></div>
      <div className="mt-3"><Flash sp={sp} /></div>
      <nav aria-label="Type" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {chip("", "All")}{Object.entries(KINDS).map(([k, v]) => chip(k, v))}
      </nav>
      {mine.length > 0 && (
        <section>
          <SectionHead title="Your requests" />
          <ul className="space-y-3">{mine.map((h) => (
            <li key={h.ref} id={h.ref} className={`rounded-2xl bg-white p-4 ring-1 ${sp.request === h.ref ? "ring-2 ring-ink" : "ring-platinum"}`}>
              <div className="flex items-start justify-between gap-3"><span className="min-w-0 font-medium">{h.name}</span><StatusPill tone={h.status === "confirmed" ? "ok" : h.status === "quoted" ? "warn" : "neutral"}>{h.status === "quoted" ? "Quote ready" : h.status === "requested" ? "Requested" : h.status.replace(/_/g, " ")}</StatusPill></div>
              <p className="mt-0.5 text-[13px] text-graphite">{dayLabel(h.start_date)} to {dayLabel(h.end_date)} · {h.guests} guests{h.supplier_confirmation ? ` · confirmation ${h.supplier_confirmation}` : ""}</p>
              {h.status === "quoted" && h.quote_minor && h.currency && (
                <div className="mt-3 rounded-xl bg-mist p-3">
                  <p className="text-[22px] font-semibold tracking-tight">{formatMoney(Number(h.quote_minor) + Number(h.tax_minor ?? 0) + Number(h.fee_minor ?? 0), h.currency)}</p>
                  <p className="text-[13px] text-graphite">Partner price {formatMoney(h.quote_minor, h.currency)}{Number(h.tax_minor ?? 0) ? `, taxes ${formatMoney(h.tax_minor!, h.currency)}` : ""}{Number(h.fee_minor ?? 0) ? `, EXJET fee ${formatMoney(h.fee_minor!, h.currency)}` : ", no EXJET fee"}. {h.quote_terms}. Paid to the partner under these terms in this release.</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <form action={stayAcceptAction}><input type="hidden" name="ref" value={h.ref} /><button className="btn-primary h-11! w-full rounded-xl!">Accept quote</button></form>
                    <form action={stayDeclineAction}><input type="hidden" name="ref" value={h.ref} /><button className="btn-secondary h-11! w-full rounded-xl!">Withdraw</button></form>
                  </div>
                </div>
              )}
            </li>))}</ul>
        </section>
      )}
      <SectionHead title={sp.kind ? KINDS[sp.kind] ?? "Listings" : "Explore"} sub={`${list.length} place${list.length === 1 ? "" : "s"}`} />
      <form className="mb-5 flex gap-2" role="search">
        {sp.kind && <input type="hidden" name="kind" value={sp.kind} />}
        <input name="market" defaultValue={sp.market} className="field flex-1" placeholder="City or market" aria-label="Market" />
        <button className="btn-secondary h-12! rounded-xl! px-5!">Search</button>
      </form>
      <ul className="space-y-8">
        {list.length === 0 && <li className="text-[14px] text-graphite">No listings match.</li>}
        {list.map((l) => (
          <li key={l.ref}>
            <PhotoCard
              kind={kindIcon(l.kind)}
              title={l.name}
              sub={`${KIND_ONE[l.kind] ?? l.kind} · ${l.market} · ${l.partner}`}
              badge={<span className="rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-medium text-ink shadow-sm">{AVAIL[l.availability] ?? l.availability}</span>}
              price={l.fromPriceMinor ? formatMoney(l.fromPriceMinor, l.currency) : undefined}
              priceNote={l.fromPriceMinor ? "from, indicative" : undefined}
            >
              <p className="mt-2 line-clamp-2 text-[14px] text-charcoal">{l.description}</p>
              {l.availability === "unavailable" ? null : actor ? (
                <details className="group mt-3 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="btn-secondary h-11! w-full cursor-pointer list-none rounded-xl!">Check availability</summary>
                  <form action={stayRequestAction} className="mt-3 grid grid-cols-2 gap-2"><input type="hidden" name="back" value="/stays" /><input type="hidden" name="listingRef" value={l.ref} />
                    <label><span className="label">From</span><input type="date" name="startDate" min={today} className="field" required /></label>
                    <label><span className="label">To</span><input type="date" name="endDate" min={today} className="field" /></label>
                    <label><span className="label">Guests</span><input type="number" name="guests" min={1} max={l.capacity ?? 50} defaultValue={2} className="field" /></label>
                    {l.categories?.length ? <label><span className="label">Category</span><select name="category" className="field">{l.categories.map((c) => <option key={c}>{c}</option>)}</select></label> : <span />}
                    {l.conditions && <p className="col-span-2 text-[13px] text-graphite">{l.conditions}</p>}
                    <button className="btn-primary col-span-2 h-11! rounded-xl!">Ask for availability</button>
                  </form>
                </details>
              ) : <Link className="btn-secondary mt-3 h-11! w-full rounded-xl!" href="/login?next=/stays">Sign in to ask</Link>}
            </PhotoCard>
          </li>
        ))}
      </ul>
    </AppPage>
  );
}
