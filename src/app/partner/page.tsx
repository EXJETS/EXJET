import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { q } from "@/lib/db";
import { requireMarketplace, pageActor } from "@/lib/mkt/web";
import { supplierRequests, legsForTrip } from "@/lib/mkt/requests";
import { supplierOffers } from "@/lib/mkt/offers";
import { supplierBookings, fbosForAirport } from "@/lib/mkt/bookings";
import { partnerHospitality } from "@/lib/mkt/hospitality";
import { supplierPayouts } from "@/lib/mkt/expay";
import { formatMoney } from "@/lib/mkt/money";
import { StagingNote } from "@/components/mkt/Fictional";
import { ts, localDateTime } from "@/components/mkt/status";
import { Flash, H, T, Back } from "@/app/ops/_ui/bits";
import { partnerConfirmAction, partnerFboAction, partnerPickupAction, partnerHospQuoteAction, partnerHospConfirmAction, partnerHospDeclineAction, partnerEmptyLegAction } from "./actions";

export const metadata: Metadata = { title: "Partner portal", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Optional partner login. Partners see only their own organization's RFQs,
// bookings, rides, hospitality requests and payouts. Quoting does not need a
// login: the secure link in each RFQ email works without an account.
export default async function Partner({ searchParams }: { searchParams: Promise<{ org?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const sp = await searchParams;
  const actor = await pageActor("/partner");
  if (!actor.orgs.length) notFound();
  const orgs = await q<{ id: string; name: string; kind: string }>("select id, coalesce(trade_name, legal_name) name, kind from organizations where id = any($1::uuid[]) order by 2", [actor.orgs.map((o) => o.orgId)]);
  const org = orgs.find((o) => o.id === sp.org) ?? orgs[0];
  if (!org) notFound();
  const here = `/partner?org=${org.id}`;
  const [reqs, offers, bookings, hosp, payouts, rides, els] = await Promise.all([
    supplierRequests(actor, org.id), supplierOffers(actor, org.id), supplierBookings(actor, org.id), partnerHospitality(actor, org.id), supplierPayouts(actor, org.id),
    q<{ ref: string; mode: string; pickup: { exactPickup?: string; pickupStatus?: string; name?: string; address?: string }; pickup_local: string; pickup_tz: string; passengers: number; luggage: number; status: string; vehicle: string }>(
      "select r.ref, r.mode, r.pickup, r.pickup_local, r.pickup_tz, r.passengers, r.luggage, r.status, v.name vehicle from chauffeur_rides r join vehicle_classes v on v.id = r.vehicle_class_id join bookings b on b.id = r.booking_id where r.org_id = $1 and b.signature_status <> 'unsigned' order by r.pickup_local", [org.id]),
    q<{ ref: string; leg_ref: string; passengers: number; status: string }>("select r.ref, e.ref leg_ref, r.passengers, r.status from empty_leg_requests r join empty_legs e on e.id = r.empty_leg_id where e.org_id = $1 order by r.created_at desc", [org.id]),
  ]);
  const carrierBookings = await Promise.all(bookings.filter((b) => b.role === "air_carrier" && b.booking_status !== "cancelled").map(async (b) => {
    const legs = (await legsForTrip(b.trip_id)).filter((l) => b.leg_seqs.map(Number).includes(l.seq));
    const sides = await Promise.all(legs.flatMap((l) => [{ l, side: "departure", a: l.from }, { l, side: "arrival", a: l.to }]).map(async (x) => ({ key: `${x.l.seq}:${x.side}`, label: `Leg ${x.l.seq} ${x.side} ${x.a.code}`, fbos: await fbosForAirport(x.a.id) })));
    return { b, legs, sides };
  }));
  const validDefault = new Date(Date.now() + 48 * 3600_000).toISOString().slice(0, 16);
  return (
    <div className="max-w-5xl">
      <p className="eyebrow">Partner portal</p>
      <h1 className="mt-1 text-[20px] font-semibold tracking-[-0.01em]">{org.name}</h1>
      {orgs.length > 1 && <nav aria-label="Organizations" className="mt-2 flex flex-wrap gap-2 text-[13px]">{orgs.map((o) => <Link key={o.id} href={`/partner?org=${o.id}`} className={`chip ${o.id === org.id ? "bg-ink text-white" : ""}`}>{o.name}</Link>)}</nav>}
      <div className="mt-3"><StagingNote /></div>
      <div className="mt-4"><Flash sp={sp} /></div>

      <H>RFQs for you</H>
      <p className="mb-2 text-[13px] text-graphite">Reply to the RFQ email or use the secure quote link in it. You do not need this portal to quote. Traveler names and contact details are shared only after payment clears.</p>
      <T head={["Request", "Route", "Requested", "Status", "Received"]} rows={reqs.map((r) => [r.ref, r.legs.map((l) => `${l.from.code}→${l.to.code} ${localDateTime(l.departLocal).date}`).join(", "), r.prefs.map((x) => x.replace(/\. Quote this type.*$/, "")).join(" · ") || "Any suitable aircraft", r.dispatch_status, ts(r.sent_at)])} empty="No RFQs yet." />
      <div className="mt-3"><T head={["Your quote", "Request", "Version", "Status", "Valid until"]} rows={offers.map((o) => [o.ref, o.request_ref, `v${o.version}`, o.status, ts(o.valid_until)])} empty="No quotes yet." /></div>

      <H>Bookings</H>
      {carrierBookings.length === 0 && bookings.length === 0 && <p className="muted text-[14px]">No signed bookings yet.</p>}
      <ul className="space-y-3">{carrierBookings.map(({ b, legs, sides }) => (
        <li key={b.contract_id} className="card p-3 text-[13px]">
          <p className="font-medium">{b.booking_ref} · {legs.map((l) => `${l.from.code}→${l.to.code}`).join(", ")} · payment {b.payment_status} · your confirmation {b.confirmation_status}</p>
          <p className="text-graphite">Your price {formatMoney(b.amount_minor, b.currency)} (net to you). Payout {b.payout_status ?? "not queued"}.</p>
          {sides.length > 0 && b.confirmation_status !== "confirmed" && (
            <form action={partnerFboAction} className="mt-2 flex flex-wrap gap-2"><Back path={here} /><input type="hidden" name="bookingRef" value={b.booking_ref} />
              <select name="where" className="field h-8! w-auto text-[12px]" aria-label="Leg and side">{sides.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
              <select name="fboId" className="field h-8! w-auto text-[12px]" aria-label="FBO">{sides.flatMap((s) => s.fbos.map((f) => <option key={`${s.key}${f.id}`} value={f.id}>{s.label}: {f.name}</option>))}</select>
              <button className="btn-secondary btn-sm">Confirm FBO</button></form>
          )}
          {b.confirmation_status !== "confirmed" && <form action={partnerConfirmAction} className="mt-2"><Back path={here} /><input type="hidden" name="contractId" value={b.contract_id} /><button className="btn-secondary btn-sm">Confirm we will operate this trip</button></form>}
        </li>))}</ul>

      {rides.length > 0 && (<><H>Chauffeur rides</H>
        <T head={["Ride", "Type", "Pickup (local)", "Vehicle", "Passengers", "Exact pickup", ""]} rows={rides.map((r) => [r.ref, r.mode.replace(/_/g, " "), `${r.pickup_local.replace("T", " ")} ${r.pickup_tz}`, r.vehicle, `${r.passengers} / ${r.luggage} bags`, r.pickup?.exactPickup ?? "",
          r.pickup?.pickupStatus !== "confirmed" ? <form key={r.ref} action={partnerPickupAction} className="flex gap-1"><Back path={here} /><input type="hidden" name="rideRef" value={r.ref} /><input name="exactPickup" className="field h-8! w-48 text-[12px]" placeholder="Terminal door or FBO lobby" aria-label="Exact pickup" /><button className="btn-secondary btn-sm">Share</button></form> : "Shared"])} /></>)}

      {hosp.length > 0 && (<><H>Hotel and event requests</H>
        <ul className="space-y-3">{hosp.map((h) => (
          <li key={h.ref} className="card p-3 text-[13px]">
            <p className="font-medium">{h.ref} · {h.name} · {ts(h.start_date, 10)} to {ts(h.end_date, 10)} · {h.guests} guests · {h.status}</p>
            {h.notes && <p className="text-graphite">Traveler notes: {h.notes}</p>}
            {["requested", "quoted"].includes(h.status) && (
              <form action={partnerHospQuoteAction} className="mt-2 grid gap-2 sm:grid-cols-6 sm:items-end"><Back path={here} /><input type="hidden" name="ref" value={h.ref} />
                <label><span className="label">Currency</span><input name="currency" defaultValue={h.currency ?? "USD"} className="field" /></label>
                <label><span className="label">Price</span><input name="amount" inputMode="decimal" className="field" required /></label>
                <label><span className="label">Taxes</span><input name="tax" inputMode="decimal" className="field" /></label>
                <label className="sm:col-span-2"><span className="label">Cancellation and payment terms</span><input name="terms" className="field" required minLength={10} /></label>
                <label><span className="label">Valid until (UTC)</span><input type="datetime-local" name="validUntil" defaultValue={validDefault} className="field" /></label>
                <button className="btn-secondary btn-sm sm:col-span-6 sm:justify-self-start">Send quote</button>
              </form>)}
            {h.status === "accepted" && (
              <form action={partnerHospConfirmAction} className="mt-2 flex flex-wrap gap-2"><Back path={here} /><input type="hidden" name="ref" value={h.ref} /><input name="confirmation" className="field h-8! w-48 text-[12px]" placeholder="Your confirmation number" aria-label="Confirmation number" required /><button className="btn-secondary btn-sm">Confirm booking</button></form>)}
            {["requested", "quoted", "accepted"].includes(h.status) && (
              <form action={partnerHospDeclineAction} className="mt-2 flex gap-2"><Back path={here} /><input type="hidden" name="ref" value={h.ref} /><input name="reason" className="field h-8! w-48 text-[12px]" placeholder="Reason" aria-label="Decline reason" /><button className="btn-secondary btn-sm">Decline</button></form>)}
          </li>))}</ul></>)}

      {els.length > 0 && (<><H>Empty leg requests</H>
        <T head={["Request", "Listing", "Passengers", "Status", ""]} rows={els.map((r) => [r.ref, r.leg_ref, r.passengers, r.status,
          r.status === "requested" ? <div key={r.ref} className="flex gap-1">{["confirm", "decline"].map((a) => <form key={a} action={partnerEmptyLegAction}><Back path={here} /><input type="hidden" name="ref" value={r.ref} /><input type="hidden" name="answer" value={a} /><button className="btn-secondary btn-sm">{a === "confirm" ? "Confirm" : "Decline"}</button></form>)}</div> : null])} /></>)}

      <H>Payouts</H>
      <T head={["Payout", "Booking", "Amount", "Status", "Updated"]} rows={payouts.map((p) => [p.ref, p.booking_ref, formatMoney(p.amount_minor, p.currency), p.status.replace(/_/g, " "), ts(p.updated_at)])} empty="No payouts yet. Payouts are sent in your invoice currency after the trip is confirmed and funds have cleared." />
    </div>
  );
}
