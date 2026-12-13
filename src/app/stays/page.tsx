import type { Metadata } from "next";
import Link from "next/link";
import { requireMarketplace, optionalActor } from "@/lib/mkt/web";
import { listings, myHospitality } from "@/lib/mkt/hospitality";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { ts } from "@/components/mkt/status";
import { Flash } from "@/app/ops/_ui/bits";
import { stayRequestAction, stayAcceptAction, stayDeclineAction } from "@/app/_mkt/traveler-actions";

export const metadata: Metadata = { title: "Hotels and experiences", robots: { index: false } };
export const dynamic = "force-dynamic";

const KINDS: Record<string, string> = { hotel: "Hotels", resort: "Resorts", villa: "Villas", f1_hospitality: "F1 hospitality", sports: "Sports", private_event: "Private events" };
const AVAIL: Record<string, string> = { confirmed_inventory: "Availability confirmed by partner", on_request: "On request", unavailable: "Not available" };

export default async function Stays({ searchParams }: { searchParams: Promise<{ kind?: string; market?: string; request?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const sp = await searchParams;
  const actor = await optionalActor();
  const [list, mine] = await Promise.all([listings({ kind: sp.kind || undefined, market: sp.market?.trim() || undefined }), actor ? myHospitality(actor) : Promise.resolve([])]);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="wrap max-w-4xl py-8 lg:py-12">
      <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Hotels and experiences</h1>
      <p className="muted mt-1 text-[15px]">Ask a verified partner for availability. Nothing is held until the partner quotes, you accept, and the partner confirms.</p>
      <div className="mt-4"><StagingNote>Staging. Every property and event partner here is fictional. No real partnership or ticket allocation is implied.</StagingNote></div>
      <div className="mt-4"><Flash sp={sp} /></div>
      {mine.length > 0 && (
        <section className="mt-6"><h2 className="h3 mb-2">Your requests</h2>
          <ul className="space-y-2">{mine.map((h) => (
            <li key={h.ref} id={h.ref} className={`card p-3 text-[14px] ${sp.request === h.ref ? "ring-2 ring-ink" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{h.name}</span><StatusPill tone={h.status === "confirmed" ? "ok" : h.status === "quoted" ? "warn" : "neutral"}>{h.status === "quoted" ? "Quote ready" : h.status.replace(/_/g, " ")}</StatusPill></div>
              <p className="text-[13px] text-graphite">{ts(h.start_date, 10)} to {ts(h.end_date, 10)} · {h.guests} guests · {h.ref}{h.supplier_confirmation ? ` · partner confirmation ${h.supplier_confirmation}` : ""}</p>
              {h.status === "quoted" && h.quote_minor && h.currency && (
                <div className="mt-2 rounded-lg bg-mist p-3">
                  <p>Partner price {formatMoney(h.quote_minor, h.currency)}{Number(h.tax_minor ?? 0) ? `, taxes ${formatMoney(h.tax_minor!, h.currency)}` : ""}{Number(h.fee_minor ?? 0) ? `, EXJET fee ${formatMoney(h.fee_minor!, h.currency)}` : ", no EXJET fee"}.</p>
                  <p className="text-[13px] text-graphite">Terms: {h.quote_terms}. Valid until {ts(h.quote_valid_until)} UTC. Payment is settled with the partner under these terms in this release.</p>
                  <div className="mt-2 flex gap-2">
                    <form action={stayAcceptAction}><input type="hidden" name="ref" value={h.ref} /><button className="btn-primary btn-sm">Accept quote</button></form>
                    <form action={stayDeclineAction}><input type="hidden" name="ref" value={h.ref} /><button className="btn-secondary btn-sm">Withdraw</button></form>
                  </div>
                </div>
              )}
            </li>))}</ul>
        </section>
      )}
      <form className="mt-8 flex flex-wrap gap-2" role="search">
        <select name="kind" defaultValue={sp.kind ?? ""} className="field h-10! w-auto" aria-label="Type"><option value="">All types</option>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input name="market" defaultValue={sp.market} className="field h-10! w-48" placeholder="City or market" aria-label="Market" />
        <button className="btn-secondary btn-sm">Filter</button>
      </form>
      <ul className="mt-4 space-y-4">
        {list.length === 0 && <li className="muted text-[14px]">No listings match.</li>}
        {list.map((l) => (
          <li key={l.ref} className="card p-4">
            <p className="eyebrow">{KINDS[l.kind] ?? l.kind} · {l.market}{l.fictional ? " · fictional" : ""}</p>
            <h2 className="mt-1 text-[19px] font-semibold">{l.name}</h2>
            <p className="text-[13px] text-graphite">{l.partner} · {AVAIL[l.availability] ?? l.availability}{l.fromPriceMinor ? ` · indicative from ${formatMoney(l.fromPriceMinor, l.currency)}` : ""}</p>
            <p className="mt-2 text-[14px]">{l.description}</p>
            {l.conditions && <p className="mt-1 text-[13px] text-graphite">Conditions: {l.conditions}</p>}
            {l.availability === "unavailable" ? null : actor ? (
              <form action={stayRequestAction} className="mt-3 grid gap-2 text-[13px] sm:grid-cols-5 sm:items-end"><input type="hidden" name="back" value="/stays" /><input type="hidden" name="listingRef" value={l.ref} />
                <label><span className="label">From</span><input type="date" name="startDate" min={today} className="field" required /></label>
                <label><span className="label">To</span><input type="date" name="endDate" min={today} className="field" /></label>
                <label><span className="label">Guests</span><input type="number" name="guests" min={1} max={l.capacity ?? 50} defaultValue={2} className="field" /></label>
                {l.categories?.length ? <label><span className="label">Category</span><select name="category" className="field">{l.categories.map((c) => <option key={c}>{c}</option>)}</select></label> : <span />}
                <button className="btn-secondary btn-sm">Ask for availability</button>
              </form>
            ) : <Link className="link mt-3 inline-block text-[14px]" href="/login?next=/stays">Sign in to ask</Link>}
          </li>
        ))}
      </ul>
    </div>
  );
}
