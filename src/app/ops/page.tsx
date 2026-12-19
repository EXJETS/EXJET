import { ts } from "@/components/mkt/status";
import Link from "next/link";
import { q, one } from "@/lib/db";
import { isFinance } from "@/lib/mkt/core";
import { staffActor } from "@/lib/mkt/web";
import { metrics, exceptions } from "@/lib/mkt/expay";
import { formatMoney } from "@/lib/mkt/money";
import { Flash, H, T, Back } from "./_ui/bits";
import { resolveFlagAction } from "./actions";

export default async function OpsHome({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops");
  const counts = (await one<Record<string, number>>(`select
    (select count(*)::int from mkt_requests where status = 'submitted') need_shortlist,
    (select count(*)::int from inbound_emails where status = 'unmatched') unmatched,
    (select count(*)::int from offer_versions where status = 'submitted') unpublished,
    (select count(*)::int from bookings where booking_status = 'awaiting_supplier_confirmation') awaiting_confirm,
    (select count(*)::int from payment_exceptions where status = 'open') exceptions,
    (select count(*)::int from ops_flags where status = 'open') flags`))!;
  const m = await metrics(actor);
  const flags = await q<{ id: string; kind: string; detail: string; created_at: string; booking_ref: string | null }>(
    "select f.id, f.kind, f.detail, f.created_at, b.ref booking_ref from ops_flags f left join bookings b on b.id = f.booking_id where f.status = 'open' order by f.created_at desc limit 50");
  const ex = await exceptions(actor);
  const tiles: [string, number, string][] = [
    ["Requests to shortlist", counts.need_shortlist, "/ops/requests"], ["Unmatched quote emails", counts.unmatched, "/ops/inbound"],
    ["Quotes to review", counts.unpublished, "/ops/requests"], ["Paid, awaiting supplier", counts.awaiting_confirm, "/ops/bookings"],
    ["Payment exceptions", counts.exceptions, "/ops/finance"], ["Change flags", counts.flags, "#flags"],
  ];
  return (
    <div>
      <Flash sp={sp} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map(([l, n, h]) => <li key={l}><Link href={h} className="card block p-4 hover:ring-1 hover:ring-ink"><p className="text-[26px] font-semibold">{n}</p><p className="text-[13px] text-graphite">{l}</p></Link></li>)}
      </ul>
      <H>Reporting (sandbox)</H>
      <p className="mb-2 text-[13px] text-graphite">{m.note} Supplier payouts and internal EXPAY transfers are not revenue.</p>
      <T head={["Currency", "GMV", "Bookings", "Fee revenue", "Membership", "Ground margin", "Payment costs", "Rewards costs", "Included car cost", "Supplier payables", "Tax payable"]}
        rows={m.byCurrency.map((r) => [r.currency, formatMoney(r.gmv, r.currency), r.bookings, formatMoney(r.feeRevenue, r.currency), formatMoney(r.membershipRevenue, r.currency), formatMoney(r.groundMargin, r.currency), formatMoney(r.paymentCosts, r.currency), formatMoney(r.rewardsCosts, r.currency), formatMoney(r.includedGroundCost, r.currency), formatMoney(r.supplierPayables, r.currency), formatMoney(r.taxPayable, r.currency)])}
        empty="No cleared sandbox payments yet." />
      <H id="flags">Change and disruption flags</H>
      <T head={["When", "Kind", "Booking", "Detail", ""]} rows={flags.map((f) => [ts(f.created_at), f.kind.replace(/_/g, " "), f.booking_ref ?? "-", f.detail,
        <form key={f.id} action={resolveFlagAction}><Back path="/ops" /><input type="hidden" name="id" value={f.id} /><button className="btn-secondary btn-sm">Resolve</button></form>])} empty="No open flags." />
      {isFinance(actor) || ex.length ? (<><H>Payment exceptions</H><T head={["When", "Kind", "Ref", "Detail"]} rows={ex.slice(0, 10).map((e) => [ts(e.created_at), e.kind.replace(/_/g, " "), e.ref ?? "-", e.detail])} empty="No open exceptions." /></>) : null}
    </div>
  );
}
