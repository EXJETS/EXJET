import Link from "next/link";
import { q } from "@/lib/db";
import { isFinance } from "@/lib/mkt/core";
import { staffActor } from "@/lib/mkt/web";
import { bookingView, fbosForAirport } from "@/lib/mkt/bookings";
import { paymentsForBooking, balances } from "@/lib/mkt/expay";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { tripStatus, localDateTime } from "@/components/mkt/status";
import { Flash, H, T, Back, ts } from "../_ui/bits";
import { fboAction, confirmContractAction, simulateBankAction, completeAction, refundAction, refundSettleAction, cancelAction, scheduleChangeAction, payoutAction } from "../actions";

export default async function OpsBookings({ searchParams }: { searchParams: Promise<{ b?: string; ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops/bookings");
  const fin = isFinance(actor);
  const list = await q<{ ref: string; kind: string; trip_ref: string; email: string; booking_status: string; payment_status: string; signature_status: string; created_at: string }>(
    "select b.ref, b.kind, t.ref trip_ref, u.email, b.booking_status, b.payment_status, b.signature_status, b.created_at from bookings b join mkt_trips t on t.id = b.trip_id join users u on u.id = b.user_id order by b.created_at desc limit 100");
  const v = sp.b ? await bookingView(actor, sp.b).catch(() => null) : null;
  const here = v ? `/ops/bookings?b=${v.booking.ref}` : "/ops/bookings";
  const pays = v ? await paymentsForBooking(v.booking.id) : [];
  const ledger = v && fin ? await balances({ bookingId: v.booking.id }) : [];
  const fboChoices = v ? await Promise.all(v.legs.flatMap((l) => [
    { key: `${l.seq}:departure`, label: `Leg ${l.seq} departure ${l.from.code}`, airportId: l.from.id },
    { key: `${l.seq}:arrival`, label: `Leg ${l.seq} arrival ${l.to.code}`, airportId: l.to.id },
  ]).map(async (x) => ({ ...x, fbos: await fbosForAirport(x.airportId) }))) : [];
  const carrier = v?.contracts.find((c) => c.role === "air_carrier") ?? v?.contracts[0];
  const payouts = v ? await q<{ id: string; ref: string; status: string; currency: string; amount_minor: string; org: string }>(
    "select p.id, p.ref, p.status, p.currency, p.amount_minor, coalesce(o.trade_name, o.legal_name) org from payouts p join booking_contracts c on c.id = p.contract_id join organizations o on o.id = p.org_id where c.booking_id = $1", [v.booking.id]) : [];
  return (
    <div>
      <Flash sp={sp} />
      {v && (
        <section className="mb-8 space-y-2">
          <Link href="/ops/bookings" className="text-[13px] text-graphite">All bookings</Link>
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-[22px] font-semibold">{v.booking.ref}</h2><StatusPill tone={tripStatus(v.booking).tone}>{tripStatus(v.booking).label}</StatusPill></div>
          <p className="text-[13px] text-graphite">Booking {v.booking.booking_status.replace(/_/g, " ")} · signature {v.booking.signature_status.replace(/_/g, " ")} · payment {v.booking.payment_status}</p>
          <ul className="text-[14px]">{v.schedule.map((s) => { const l = v.legs.find((x) => x.seq === s.seq)!; return <li key={s.seq}>Leg {s.seq}: {l.from.code} {localDateTime(s.depart_local).date} {localDateTime(s.depart_local).time} → {l.to.code} {localDateTime(s.arrive_local).time}</li>; })}</ul>
          {v.checkout && <p className="text-[14px]">Checkout v{v.checkout.version}: subtotal {formatMoney(v.checkout.subtotal_minor, v.checkout.currency)}, fee {formatMoney(v.checkout.fee_minor, v.checkout.currency)}, tax {formatMoney(v.checkout.tax_minor, v.checkout.currency)}, total {formatMoney(v.checkout.total_minor, v.checkout.currency)}{v.checkout.fx ? `, paid as ${formatMoney(v.checkout.pay_total_minor, v.checkout.pay_currency)}` : ""}</p>}

          <H>Suppliers</H>
          <T head={["Role", "Supplier", "Legs", "Confirmation", ""]} rows={v.contracts.map((c) => [c.role.replace(/_/g, " "), c.org_name, c.leg_seqs.join(", "), c.confirmation_status,
            c.confirmation_status !== "confirmed" ? <form key={c.id} action={confirmContractAction}><Back path={here} /><input type="hidden" name="contractId" value={c.id} /><button className="btn-secondary btn-sm">Record confirmation</button></form> : null])} />
          <p className="text-[12px] text-graphite">A booking shows as confirmed only after payment clears and every supplier confirms.</p>

          <H>FBOs</H>
          <p className="text-[13px]">{v.fbos.length ? v.fbos.map((f) => `Leg ${f.leg_seq} ${f.side}: ${f.name} (${f.status})`).join(" · ") : "None set."}</p>
          {fboChoices.length > 0 && (
            <form action={fboAction} className="flex flex-wrap gap-2"><Back path={here} /><input type="hidden" name="bookingRef" value={v.booking.ref} />
              <select name="where" className="field h-9! w-auto max-w-full min-w-0 text-[13px]" aria-label="Leg and side">{fboChoices.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select>
              <select name="fboId" className="field h-9! w-auto max-w-full min-w-0 text-[13px]" aria-label="FBO">{fboChoices.flatMap((c) => c.fbos.map((f) => <option key={`${c.key}${f.id}`} value={f.id}>{c.label}: {f.name}</option>))}</select>
              <button className="btn-secondary btn-sm">Confirm FBO</button></form>
          )}

          <H>Payments</H>
          <T head={["Payment", "Method", "Amount", "Status", ""]} rows={pays.map((p) => [p.ref, p.method.replace(/_/g, " "), formatMoney(p.amount_minor, p.currency), p.status,
            fin && p.method === "bank_transfer" && ["requires_action", "pending", "cleared"].includes(p.status) ? (
              <form key={p.ref} action={simulateBankAction} className="flex gap-1"><Back path={here} /><input type="hidden" name="paymentRef" value={p.ref} />
                <select name="type" className="field h-8! w-auto max-w-full min-w-0 text-[12px]" aria-label="Sandbox bank event">{p.status === "cleared" ? <option value="payment.returned">Returned</option> : <>{p.status === "requires_action" && <option value="payment.pending">Transfer seen, not cleared</option>}<option value="payment.cleared">Funds cleared</option><option value="payment.failed">Failed</option></>}</select>
                <button className="btn-secondary btn-sm">Send sandbox event</button></form>) : null])} empty="No payment started." />
          {v.receipts.length > 0 && <p className="text-[12px] text-graphite">Traveler uploaded {v.receipts.length} receipt(s). A receipt is not proof that funds cleared.</p>}

          {fin && v.booking.payment_status !== "unpaid" && carrier && v.checkout && (
            <form action={refundAction} className="card grid gap-2 p-3 text-[12px] sm:grid-cols-6 sm:items-end"><Back path={here} />
              <input type="hidden" name="bookingRef" value={v.booking.ref} /><input type="hidden" name="currency" value={v.checkout.pay_currency} /><input type="hidden" name="contractId" value={carrier.id} /><input type="hidden" name="nonce" value={Date.now()} />
              <p className="font-medium sm:col-span-6">Refund in {v.checkout.pay_currency}: allocate across fee, tax and supplier</p>
              <label><span className="label">Fee</span><input name="fee" className="field" inputMode="decimal" defaultValue="0" /></label>
              <label><span className="label">Tax</span><input name="tax" className="field" inputMode="decimal" defaultValue="0" /></label>
              <label><span className="label">Supplier ({carrier.org_name})</span><input name="supplier" className="field" inputMode="decimal" defaultValue="0" /></label>
              <label className="sm:col-span-2"><span className="label">Reason</span><input name="reason" className="field" required /></label>
              <button className="btn-secondary btn-sm">Create refund</button>
            </form>
          )}
          <T head={["Refund", "Amount", "Status", ""]} rows={v.refunds.map((r) => [r.ref, formatMoney(r.amount_minor, r.currency), r.status,
            fin && r.status === "pending" ? <form key={r.ref} action={refundSettleAction}><Back path={here} /><input type="hidden" name="refundRef" value={r.ref} /><button className="btn-secondary btn-sm">Sandbox: settle</button></form> : null])} empty="No refunds." />

          <H>Payouts</H>
          <T head={["Payout", "Supplier", "Amount", "Status", ""]} rows={payouts.map((p) => [p.ref, p.org, formatMoney(p.amount_minor, p.currency), p.status,
            fin ? <form key={p.id} action={payoutAction}><Back path={here} /><input type="hidden" name="payoutId" value={p.id} /><input type="hidden" name="step" value={p.status === "pending_review" ? "approve" : p.status === "approved" ? "initiate" : "paid"} />
              {["pending_review", "approved", "initiated"].includes(p.status) && <button className="btn-secondary btn-sm">{p.status === "pending_review" ? "Approve" : p.status === "approved" ? "Initiate" : "Sandbox: mark paid"}</button>}</form> : null])}
            empty="No payouts queued." />
          {fin && payouts.length === 0 && v.booking.payment_status === "cleared" && <form action={payoutAction}><Back path={here} /><input type="hidden" name="step" value="queue" /><input type="hidden" name="bookingId" value={v.booking.id} /><button className="btn-secondary btn-sm">Queue supplier payouts</button></form>}

          {fin && ledger.length > 0 && (<><H>Ledger balances for this booking</H><T head={["Account", "Currency", "Balance (debit minus credit)"]} rows={ledger.map((l) => [l.account, l.currency, formatMoney(l.balance, l.currency)])} /></>)}

          <H>Operations</H>
          <div className="flex flex-wrap gap-2">
            {v.booking.booking_status === "confirmed" && <form action={completeAction}><Back path={here} /><input type="hidden" name="bookingRef" value={v.booking.ref} /><button className="btn-secondary btn-sm">Mark trip completed (earns points)</button></form>}
            {v.booking.booking_status !== "cancelled" && <form action={cancelAction} className="flex gap-1"><Back path={here} /><input type="hidden" name="bookingRef" value={v.booking.ref} /><input name="reason" className="field h-8! w-48 text-[12px]" placeholder="Reason" aria-label="Cancel reason" /><button className="btn-secondary btn-sm">Cancel booking</button></form>}
          </div>
          {v.booking.kind === "charter" && (
            <form action={scheduleChangeAction} className="card mt-2 grid gap-2 p-3 text-[12px] sm:grid-cols-6 sm:items-end"><Back path={here} /><input type="hidden" name="bookingRef" value={v.booking.ref} />
              <p className="font-medium sm:col-span-6">Record a schedule change from the operator</p>
              <label><span className="label">Leg</span><input name="seq" type="number" min={1} className="field" defaultValue={1} /></label>
              <label><span className="label">New departure (local)</span><input name="departLocal" type="datetime-local" className="field" required /></label>
              <label><span className="label">New arrival (local)</span><input name="arriveLocal" type="datetime-local" className="field" required /></label>
              <label className="sm:col-span-2"><span className="label">Note</span><input name="note" className="field" /></label>
              <label className="flex items-center gap-1"><input type="checkbox" name="material" /> Needs traveler acceptance</label>
              <button className="btn-secondary btn-sm">Record change</button>
            </form>
          )}
        </section>
      )}
      <H>Bookings</H>
      <T head={["Booking", "Kind", "Trip", "Traveler", "Status", "Created"]} rows={list.map((b) => [<Link key={b.ref} className="link" href={`/ops/bookings?b=${b.ref}`}>{b.ref}</Link>, b.kind, b.trip_ref, b.email, <StatusPill key="s" tone={tripStatus(b).tone}>{tripStatus(b).label}</StatusPill>, ts(b.created_at)])} empty="No bookings yet." />
    </div>
  );
}
