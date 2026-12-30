import Link from "next/link";
import { q, one } from "@/lib/db";
import { staffActor } from "@/lib/mkt/web";
import { legsForTrip, requestPrefLines, type RequestPrefs } from "@/lib/mkt/requests";
import { shortlistFor } from "@/lib/mkt/rfq";
import { opsOffersForRequest } from "@/lib/mkt/offers";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { localDateTime, ts } from "@/components/mkt/status";
import { Flash, H, T, Back } from "../_ui/bits";
import { shortlistAction, sendRfqsAction, approvalAction, publishAction } from "../actions";

export default async function OpsRequests({ searchParams }: { searchParams: Promise<{ r?: string; ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops/requests");
  const list = await q<{ id: string; ref: string; trip_ref: string; status: string; created_at: string; email: string; route: string; dispatched: number; offers: number }>(
    `select r.id, r.ref, t.ref trip_ref, r.status, r.submitted_at created_at, u.email,
       (select string_agg(coalesce(fa.icao, fa.iata) || '-' || coalesce(ta.icao, ta.iata), ' ' order by l.seq) from mkt_legs l join mkt_airports fa on fa.id = l.from_airport_id join mkt_airports ta on ta.id = l.to_airport_id where l.trip_id = t.id) route,
       (select count(*)::int from request_dispatches d where d.request_id = r.id) dispatched,
       (select count(*)::int from offers o where o.request_id = r.id) offers
     from mkt_requests r join mkt_trips t on t.id = r.trip_id join users u on u.id = t.user_id order by r.submitted_at desc limit 100`);
  const sel = sp.r ? await one<{ id: string; ref: string; status: string; trip_id: string; trip_ref: string; notes: string | null } & RequestPrefs>(
    "select r.id, r.ref, r.status, r.trip_id, t.ref trip_ref, r.category_pref, t.notes, to_jsonb(r)->'aircraft_pref' aircraft_pref, to_jsonb(r)->'addons' addons, to_jsonb(r)->'bags' bags from mkt_requests r join mkt_trips t on t.id = r.trip_id where r.ref = $1", [sp.r]) : null;
  const here = sel ? `/ops/requests?r=${sel.ref}` : "/ops/requests";
  const legs = sel ? await legsForTrip(sel.trip_id) : [];
  const shortlist = sel ? await shortlistFor(actor, sel.id) : [];
  const dispatches = sel ? await q<{ rfq_ref: string; org: string; status: string; sent_at: string }>(
    "select d.rfq_ref, coalesce(o.trade_name, o.legal_name) org, d.status, d.sent_at from request_dispatches d join organizations o on o.id = d.org_id where d.request_id = $1 order by d.sent_at", [sel.id]) : [];
  const offers = sel ? await opsOffersForRequest(actor, sel.id) : [];
  const anyApproved = shortlist.some((s) => s.status === "approved" && !s.dispatched);
  return (
    <div>
      <Flash sp={sp} />
      {sel && (
        <section className="mb-8">
          <Link href="/ops/requests" className="text-[13px] text-graphite">All requests</Link>
          <h2 className="mt-1 text-[22px] font-semibold">{sel.ref} <span className="text-[14px] font-normal text-graphite">trip {sel.trip_ref} · {sel.status.replace(/_/g, " ")}</span></h2>
          <ul className="mt-2 text-[14px]">{legs.map((l) => <li key={l.seq}>Leg {l.seq}: {l.from.code} → {l.to.code}, {localDateTime(l.departLocal).date} {localDateTime(l.departLocal).time} local, {l.passengers} pax, {l.luggage.carryOn ? `${l.luggage.carryOn} carry on, ` : ""}{l.luggage.checked} checked{l.chauffeurPickup || l.chauffeurDropoff ? ", car requested" : ""}</li>)}</ul>
          {requestPrefLines(sel).map((x) => <p key={x} className="text-[14px]">{x}</p>)}
          {sel.notes && <p className="text-[14px]">Notes: {sel.notes}</p>}

          <H>Operator shortlist</H>
          <p className="mb-2 text-[13px] text-graphite">Suggested from operating area, category, suitable eligible fleet and capacity. Only operators approved for RFQs appear. A match does not mean an aircraft is available. Review before anything is sent; there is no mass send.</p>
          <form action={shortlistAction} className="space-y-2">
            <Back path={here} /><input type="hidden" name="requestId" value={sel.id} />
            <T head={["Approve", "Operator", "Score", "Why", "Status"]} rows={shortlist.map((s) => [
              <span key={s.org_id}><input type="hidden" name="candidate" value={s.org_id} /><input type="checkbox" name="approve" value={s.org_id} defaultChecked={s.status === "approved"} disabled={s.dispatched} aria-label={`Approve ${s.name}`} /></span>,
              s.name, s.score, s.reasons.join("; "), s.dispatched ? `RFQ ${s.rfq_ref}` : s.status])} empty="No eligible operators matched. Approve operators in the operator database first." />
            {shortlist.length > 0 && <button className="btn-secondary btn-sm">Save shortlist review</button>}
          </form>
          <form action={sendRfqsAction} className="mt-3"><Back path={here} /><input type="hidden" name="requestId" value={sel.id} />
            <button className="btn-primary btn-sm" disabled={!anyApproved}>Send individual RFQs to approved operators</button>
            <span className="ml-2 text-[12px] text-graphite">Staging: recorded in the email sink only.</span>
          </form>
          {dispatches.length > 0 && (<><H>RFQs sent</H><T head={["RFQ", "Operator", "Status", "Sent"]} rows={dispatches.map((d) => [d.rfq_ref, d.org, d.status, ts(d.sent_at)])} /></>)}

          <H>Quotes</H>
          <T head={["Offer", "From", "Carrier", "Version", "Price", "Valid until", "Approval", "Status", ""]} rows={offers.map((o) => {
            const approved = o.approval_status === "approved";
            const expired = new Date(o.valid_until) <= new Date();
            return [o.ref, `${o.org_name} (${o.source.replace(/_/g, " ")})`, o.carrier_name, `v${o.version}`, formatMoney(o.subtotal_minor, o.currency),
              <span key="v" className={expired ? "text-bad" : ""}>{ts(o.valid_until)}{expired ? " expired" : ""}</span>,
              approved ? `${o.approved_by_name} (${o.approved_role})` : (
                <form key="a" action={approvalAction} className="flex gap-1"><Back path={here} /><input type="hidden" name="versionId" value={o.id} />
                  <input name="name" className="field h-8! w-28 text-[12px]" placeholder="Name" required aria-label="Approver name" />
                  <select name="role" className="field h-8! w-24 text-[12px]" aria-label="Approver role"><option value="owner">Owner</option><option value="dispatch">Dispatch</option></select>
                  <button className="btn-secondary btn-sm">Record</button></form>),
              <StatusPill key="s" tone={o.status === "published" ? "ok" : o.status === "accepted" ? "dark" : o.status === "submitted" ? "warn" : "neutral"}>{o.status}</StatusPill>,
              o.status === "submitted" ? <form key="p" action={publishAction}><Back path={here} /><input type="hidden" name="versionId" value={o.id} /><button className="btn-primary btn-sm" disabled={expired}>Publish</button></form> : null];
          })} empty="No quotes yet." />
          <p className="mt-2 text-[12px] text-graphite">Publishing checks owner or dispatch approval, expiry, eligibility and that the operator is approved. Revisions create a new version; accepted versions are never edited.</p>
        </section>
      )}
      <H>Charter requests</H>
      <T head={["Request", "Trip", "Route", "Traveler", "Submitted", "RFQs", "Quotes", "Status"]} rows={list.map((r) => [
        <Link key={r.ref} href={`/ops/requests?r=${r.ref}`} className="link">{r.ref}</Link>, r.trip_ref, r.route, r.email, ts(r.created_at), r.dispatched, r.offers, r.status.replace(/_/g, " ")])} empty="No requests yet." />
    </div>
  );
}
