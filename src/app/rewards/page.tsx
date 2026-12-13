import type { Metadata } from "next";
import { requireMarketplace, pageActor } from "@/lib/mkt/web";
import { membershipView } from "@/lib/mkt/membership";
import { pointsBalance, pointsHistory, perkCatalog, myRedemptions } from "@/lib/mkt/loyalty";
import { myTrips } from "@/lib/mkt/requests";
import { q } from "@/lib/db";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { ts } from "@/components/mkt/status";
import { Flash } from "@/app/ops/_ui/bits";
import { enrollAction, payInvoiceAction, autoRenewAction, redeemAction } from "@/app/_mkt/traveler-actions";

export const metadata: Metadata = { title: "Membership and rewards", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Rewards({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  requireMarketplace();
  const sp = await searchParams;
  const actor = await pageActor("/rewards");
  const [mv, bal, hist, perks, reds, trips] = await Promise.all([membershipView(actor), pointsBalance(actor.userId), pointsHistory(actor.userId), perkCatalog(actor), myRedemptions(actor), myTrips(actor)]);
  const m = mv.membership;
  const plan = mv.plans.find((p) => p.code === "individual_annual") ?? mv.plans[0];
  const openInv = mv.invoices.find((i) => i.status !== "paid");
  const intents = openInv ? await q<{ ref: string; method: string; status: string; instructions: Record<string, string> }>("select ref, method, status, instructions from payment_intents where membership_invoice_id = $1 order by created_at desc", [openInv.id]) : [];
  const nonce = Date.now();
  return (
    <div className="wrap max-w-3xl py-8 lg:py-12">
      <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Membership and rewards</h1>
      <div className="mt-4"><StagingNote>Staging. Membership payments run on the EXPAY sandbox, points are demo points with no cash value, and perks come from fictional partners.</StagingNote></div>
      <div className="mt-4"><Flash sp={sp} /></div>

      <section id="membership" className="card mt-6 p-4 lg:p-6">
        <h2 className="h3">Membership</h2>
        {m ? (
          <div className="mt-2 text-[14px]">
            <p><StatusPill tone={m.active ? "ok" : "warn"}>{m.active ? "Active member" : m.status.replace(/_/g, " ")}</StatusPill> <span className="ml-2">{m.plan.name} · {m.ref}</span></p>
            {m.active && <p className="mt-1">Valid until {ts(m.ends_on, 10)}. Use: {m.use_scope.replace(/_/g, " ")}. {m.renews ? "Renews automatically with a new invoice." : "Does not renew automatically."}</p>}
            {m.active && <form action={autoRenewAction} className="mt-2"><input type="hidden" name="renews" value={m.renews ? "0" : "1"} /><button className="btn-secondary btn-sm">{m.renews ? "Turn off renewal" : "Turn on renewal"}</button></form>}
          </div>
        ) : plan && (
          <form action={enrollAction} className="mt-3 space-y-3 text-[14px]">
            <p>{plan.name}: {formatMoney(plan.price_minor, plan.currency)} a year for one member, plus the disclosed 4% marketplace and payment fee on eligible bookings. The membership covers personal and business travel.</p>
            <label className="block"><span className="label">Use</span><select name="useScope" className="field"><option value="personal_and_business">Personal and business</option><option value="personal">Personal</option><option value="business">Business</option></select></label>
            <label className="block"><span className="label">Pay by</span><select name="method" className="field"><option value="bank_transfer">Bank transfer</option><option value="card">Card</option></select></label>
            <button className="btn-primary">Start membership</button>
          </form>
        )}
        {openInv && (
          <div className="mt-4 rounded-lg bg-mist p-3 text-[14px]">
            <p>Invoice {openInv.ref}: {formatMoney(openInv.amount_minor, openInv.currency)}, {openInv.status}. Your membership starts when the payment clears.</p>
            {intents.map((i) => (
              <div key={i.ref} className="mt-2 text-[13px]">
                <p>{i.ref} · {i.method.replace(/_/g, " ")} · {i.status}</p>
                {i.method === "bank_transfer" && i.instructions.reference && <p className="text-graphite">Sandbox transfer reference {i.instructions.reference}. {i.instructions.note ?? ""}</p>}
              </div>
            ))}
            {intents.every((i) => ["failed", "returned", "cancelled"].includes(i.status)) && (
              <div className="mt-2 flex gap-2">
                <form action={payInvoiceAction}><input type="hidden" name="invoiceId" value={openInv.id} /><input type="hidden" name="method" value="bank_transfer" /><button className="btn-secondary btn-sm">Pay by bank transfer</button></form>
                <form action={payInvoiceAction}><input type="hidden" name="invoiceId" value={openInv.id} /><input type="hidden" name="method" value="card" /><button className="btn-secondary btn-sm">Pay by card</button></form>
              </div>
            )}
          </div>
        )}
      </section>

      <section id="points" className="card mt-6 p-4 lg:p-6">
        <h2 className="h3">Points</h2>
        <div className="mt-2 grid grid-cols-2 gap-3"><div><p className="text-[28px] font-semibold">{bal.available.toLocaleString("en-US")}</p><p className="text-[13px] text-graphite">available</p></div><div><p className="text-[28px] font-semibold">{bal.pending.toLocaleString("en-US")}</p><p className="text-[13px] text-graphite">pending until the trip is completed</p></div></div>
        <p className="mt-2 text-[12px] text-graphite">Points have no cash value and cannot be cashed out. Points from a refunded booking are reversed.</p>
        {hist.length > 0 && <ul className="mt-3 space-y-1 text-[13px]">{hist.slice(0, 12).map((h, i) => <li key={i}>{ts(h.created_at, 10)} · {h.kind} · {h.points > 0 ? "+" : ""}{h.points.toLocaleString("en-US")} · {h.note}</li>)}</ul>}
      </section>

      <section id="perks" className="mt-6">
        <h2 className="h3 mb-2">Partner perks</h2>
        <ul className="space-y-3">{perks.map((p) => (
          <li key={p.code} className="card p-4 text-[14px]">
            <p className="font-medium">{p.title}{p.fictional ? <span className="ml-2 text-[12px] text-graphite">fictional partner</span> : null}</p>
            <p className="text-[13px] text-graphite">{p.partner} · {p.pointsCost ? `${p.pointsCost.toLocaleString("en-US")} points` : "No points needed"}{p.remaining !== null ? ` · ${p.remaining} left` : ""}{p.membersOnly ? " · members only" : ""}</p>
            <p className="mt-1">{p.description}</p>
            {p.conditions && <p className="mt-1 text-[13px] text-graphite">Conditions: {p.conditions}</p>}
            <form action={redeemAction} className="mt-2 flex flex-wrap items-end gap-2"><input type="hidden" name="code" value={p.code} /><input type="hidden" name="nonce" value={nonce} />
              <label className="text-[13px]"><span className="label">For trip</span><select name="tripRef" className="field h-9! w-auto"><option value="">No trip</option>{trips.map((t) => <option key={t.ref} value={t.ref}>{t.ref}</option>)}</select></label>
              <button className="btn-secondary btn-sm">Request perk</button></form>
          </li>))}</ul>
        {reds.length > 0 && <><h3 className="mt-5 font-medium">Your perk requests</h3><ul className="mt-1 space-y-1 text-[13px]">{reds.map((r) => <li key={r.ref}>{r.ref} · {r.title} · {r.status} · {r.points_spent} points</li>)}</ul></>}
      </section>
    </div>
  );
}
