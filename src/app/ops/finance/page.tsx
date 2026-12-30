import { isFinance } from "@/lib/mkt/core";
import { staffActor } from "@/lib/mkt/web";
import { payoutsQueue, reconciliation, exceptions, metrics } from "@/lib/mkt/expay";
import { formatMoney } from "@/lib/mkt/money";
import { Notice } from "@/components/Section";
import { Flash, H, T, Back } from "../_ui/bits";
import { payoutAction, statementAction, resolveExceptionAction } from "../actions";

export default async function OpsFinance({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops/finance");
  if (!isFinance(actor)) return <Notice tone="warn">Finance and reconciliation are limited to finance staff.</Notice>;
  const [queue, rec, exc, m] = await Promise.all([payoutsQueue(actor), reconciliation(actor), exceptions(actor), metrics(actor)]);
  const here = "/ops/finance";
  const next: Record<string, [string, string]> = { pending_review: ["approve", "Approve"], approved: ["initiate", "Initiate"], initiated: ["paid", "Sandbox: mark paid"] };
  return (
    <div>
      <Flash sp={sp} />
      <H>Reported separately, per currency</H>
      <p className="mb-2 text-[13px] text-graphite">{m.note} Internal EXPAY transfers and supplier payouts are never counted as revenue.</p>
      <T head={["Currency", "GMV", "Fee revenue", "Membership", "Payment costs", "Rewards costs", "Included cars", "Supplier payables", "Tax payable", "Cash cleared"]}
        rows={m.byCurrency.map((r) => [r.currency, formatMoney(r.gmv, r.currency), formatMoney(r.feeRevenue, r.currency), formatMoney(r.membershipRevenue, r.currency), formatMoney(r.paymentCosts, r.currency), formatMoney(r.rewardsCosts, r.currency), formatMoney(r.includedGroundCost, r.currency), formatMoney(r.supplierPayables, r.currency), formatMoney(r.taxPayable, r.currency), formatMoney(r.cash, r.currency)])}
        empty="No sandbox money has moved yet." />

      <H>Supplier payouts</H>
      <p className="mb-2 text-[13px] text-graphite">Payouts need cleared funds, a confirmed booking, and a payout account that was verified independently and approved. Changed bank details are held until verified again.</p>
      <T head={["Payout", "Supplier", "Booking", "Amount", "Status", "Account", ""]} rows={queue.map((p) => [p.ref, p.org_name, p.booking_ref, formatMoney(p.amount_minor, p.currency), p.status.replace(/_/g, " "), p.has_account ? "Verified" : "Not verified",
        next[p.status] ? <form key={p.id} action={payoutAction}><Back path={here} /><input type="hidden" name="payoutId" value={p.id} /><input type="hidden" name="step" value={next[p.status][0]} /><button className="btn-secondary btn-sm">{next[p.status][1]}</button></form> : null])} empty="No payouts queued." />

      <H>Reconciliation</H>
      <form action={statementAction} className="card grid gap-2 p-3 text-[13px]"><Back path={here} />
        <label><span className="label">Sandbox bank statement, one line per payment: providerRef,currency,amount</span><textarea name="csv" rows={3} className="field font-mono text-[12px]" placeholder="sbx_pi_123,USD,52000.00" /></label>
        <div className="flex items-end gap-2"><label><span className="label">Statement date</span><input type="date" name="date" className="field" /></label><button className="btn-secondary btn-sm">Import statement</button></div>
      </form>
      <p className="mt-3 text-[13px]">Ledger: {rec.unbalanced.length === 0 ? "every transaction balances per currency." : `${rec.unbalanced.length} unbalanced transactions. Investigate before paying out.`}</p>
      <T head={["Cleared payment not on a statement", "Amount"]} rows={rec.unmatchedCleared.map((p) => [p.ref, formatMoney(p.amount_minor, p.currency)])} empty="Every cleared payment is matched to a statement line." />
      <div className="mt-3"><T head={["Statement line", "Amount", "Match", "Note"]} rows={rec.lines.map((l) => [l.provider_ref, formatMoney(l.amount_minor, l.currency), l.match_status, l.note ?? ""])} empty="No statements imported." /></div>

      <H>Payment exceptions</H>
      <T head={["Kind", "Reference", "Detail", ""]} rows={exc.map((e) => [e.kind.replace(/_/g, " "), e.ref ?? "", e.detail,
        <form key={e.id} action={resolveExceptionAction}><Back path={here} /><input type="hidden" name="id" value={e.id} /><button className="btn-secondary btn-sm">Resolve</button></form>])} empty="No open exceptions." />
    </div>
  );
}
