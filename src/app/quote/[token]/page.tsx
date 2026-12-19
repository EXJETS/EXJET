import { dateTime } from "@/lib/format";
import { ExjetWordmark } from "@/components/BrandMark";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { marketplaceEnabled } from "@/lib/mkt/core";
import { quoteLinkView } from "@/lib/mkt/rfq";
import { Notice } from "@/components/Section";
import { StagingNote } from "@/components/mkt/Fictional";
import { localDateTime } from "@/components/mkt/status";
import { submitQuoteAction } from "./actions";

export const metadata: Metadata = { title: "Submit a quote", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Secure quote link from an RFQ email. The operator quotes without creating an
// account. The traveler's identity is not shown, and EXJET reviews the quote
// before any traveler sees it.
export default async function QuotePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  if (!marketplaceEnabled()) notFound();
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  let v;
  try { v = await quoteLinkView(token); } catch (e) {
    const expired = e instanceof Error && /expired/i.test(e.message);
    return <><OperatorBar /><div className="wrap max-w-xl py-12"><Notice tone={expired ? "warn" : "bad"}>{expired ? e.message : "This quote link is not valid. Reply to the RFQ email instead."}</Notice></div></>;
  }
  const validDefault = new Date(Date.now() + 24 * 3600_000).toISOString().slice(0, 16);
  return (
    <>
    <OperatorBar />
    <div className="wrap max-w-3xl py-8">
      <p className="eyebrow">Request {v.rfqRef}</p>
      <h1 className="mt-1 text-[20px] font-semibold tracking-[-0.01em]">Quote for {v.orgName}</h1>
      <div className="mt-3"><StagingNote>This link is for testing with fictional partners. Nothing here is sent to a real operator or traveler.</StagingNote></div>
      {sp.ok && <div className="mt-4" role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
      {sp.err && <div className="mt-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}
      {v.quotes.length > 0 && <p className="mt-3 text-[14px] text-graphite">You have sent {v.quotes.length} quote{v.quotes.length > 1 ? "s" : ""} for this RFQ: {v.quotes.map((q) => q.ref).join(", ")}. A new quote adds another option.</p>}

      <section className="card mt-5 p-4">
        <h2 className="h3">Trip</h2>
        <ul className="mt-2 text-[14px]">
          {v.legs.map((l) => { const d = localDateTime(l.departLocal); return <li key={l.seq}>Leg {l.seq}: {l.from.code} {l.from.city} → {l.to.code} {l.to.city}, {d.date} {d.time} local, {l.passengers} passengers{l.luggage.carryOn ? `, ${l.luggage.carryOn} carry on` : ""}, {l.luggage.checked} checked bags</li>; })}
        </ul>
        {v.prefs.map((x) => <p key={x} className="mt-1 text-[14px]">{x}</p>)}
        <p className="mt-2 text-[12px] text-graphite">Link valid until {dateTime(v.expiresAt)}.</p>
      </section>

      <form action={submitQuoteAction} className="card mt-5 space-y-4 p-4">
        <input type="hidden" name="token" value={token} />
        <h2 className="h3">Your quote</h2>
        {v.fleet.length === 0 ? <Notice tone="warn">No aircraft on your account is approved for EXJET quotes yet. Reply to the RFQ email and our team will add it.</Notice> : (
          <label className="block text-[14px]"><span className="label">Aircraft</span>
            <select name="unit" className="field" required>{v.fleet.map((a) => <option key={a.unit_id} value={`${a.unit_id}|${a.model_id}`}>{a.manufacturer} {a.model}{a.year ? `, ${a.year}` : ""}{a.registration ? `, ${a.registration}` : ""}{a.seats ? `, ${a.seats} seats` : ""}</option>)}</select>
          </label>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-[14px]"><span className="label">Currency</span><select name="currency" className="field" defaultValue="USD">{["USD", "EUR", "GBP", "CHF"].map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="text-[14px]"><span className="label">Seats offered</span><input name="seats" type="number" min={1} className="field" required defaultValue={v.legs[0]?.passengers} /></label>
          <label className="text-[14px]"><span className="label">Quote valid until (UTC)</span><input name="validUntil" type="datetime-local" className="field" required defaultValue={validDefault} /></label>
        </div>
        {v.legs.map((l) => (
          <fieldset key={l.seq} className="grid gap-3 rounded-lg bg-mist p-3 sm:grid-cols-3">
            <legend className="px-1 text-[13px] font-medium">Leg {l.seq}: {l.from.code} → {l.to.code}</legend>
            <label className="text-[14px]"><span className="label">Net price</span><input name={`price_${l.seq}`} inputMode="decimal" className="field" required placeholder="25000.00" /></label>
            <label className="text-[14px]"><span className="label">Departs (local)</span><input name={`dep_${l.seq}`} type="datetime-local" className="field" required defaultValue={l.departLocal} /></label>
            <label className="text-[14px]"><span className="label">Arrives (local)</span><input name={`arr_${l.seq}`} type="datetime-local" className="field" required /></label>
          </fieldset>
        ))}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[14px]"><span className="label">Taxes and fees label</span><input name="taxLabel" className="field" placeholder="US federal excise tax" /></label>
          <label className="text-[14px]"><span className="label">Taxes and fees amount</span><input name="taxAmount" inputMode="decimal" className="field" placeholder="0.00" /></label>
        </div>
        <label className="block text-[14px]"><span className="label">Cancellation terms</span><textarea name="cancellation" className="field h-20 py-2" required minLength={3} /></label>
        <label className="block text-[14px]"><span className="label">Other conditions (catering, de-icing, waiting time)</span><textarea name="other" className="field h-16 py-2" /></label>
        <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="includesChauffeur" /> Price includes a chauffeur at one or both ends</label>
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="text-[15px] font-medium">Who approved this price?</legend>
          <p className="-mt-1 text-[13px] text-graphite sm:col-span-2">EXJET shows the quote to the traveler only after the aircraft owner or your dispatch has approved it.</p>
          <label className="text-[14px]"><span className="label">Approved by</span><input name="approvalName" className="field" placeholder="Full name" /></label>
          <label className="text-[14px]"><span className="label">Role</span><select name="approvalRole" className="field"><option value="">Not yet approved</option><option value="owner">Owner</option><option value="dispatch">Dispatch</option></select></label>
        </fieldset>
        <button className="btn-primary" disabled={v.fleet.length === 0}>Submit quote to EXJET</button>
        <p className="text-[12px] text-graphite">EXJET reviews every quote before a traveler sees it. Submitting does not book or hold the aircraft.</p>
      </form>
    </div>
    </>
  );
}

/** Plain partner header: the wordmark and what this screen is, no traveler navigation. */
function OperatorBar() {
  return (
    <header className="border-b border-white/10 bg-navy text-white">
      <div className="wrap flex h-16 max-w-3xl items-center justify-between">
        <ExjetWordmark height={14} />
        <span className="text-[13px] text-white/75">Operator quote</span>
      </div>
    </header>
  );
}
