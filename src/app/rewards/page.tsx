import type { Metadata } from "next";
import { requireMarketplace, pageActor } from "@/lib/mkt/web";
import { membershipView } from "@/lib/mkt/membership";
import { SHOWN_SERVICE_KEYS } from "@/lib/site-services";
import { pointsBalance, pointsHistory, perkCatalog, myRedemptions } from "@/lib/mkt/loyalty";
import { myTrips } from "@/lib/mkt/requests";
import { q } from "@/lib/db";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { StagingNote } from "@/components/mkt/Fictional";
import { Flash } from "@/app/ops/_ui/bits";
import { AppPage, PageTitle, SectionHead, Panel, Disclosure, dayLabel } from "@/components/mkt/ui";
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
  // Membership is hidden on the site for now (Dec 14 2026); its section returns when it is shown again.
  const showMembership = SHOWN_SERVICE_KEYS.includes("membership");
  return (
    <AppPage>
      <PageTitle title="Rewards" sub={showMembership ? "Membership, points and partner perks." : "Points and partner perks."} />
      <div className="mt-3"><StagingNote>Sandbox payments. Demo points with no cash value. Fictional partners.</StagingNote></div>
      <div className="mt-3"><Flash sp={sp} /></div>

      <section id="points" className="mt-5 bg-ink p-5 text-white">
        <p className="text-[13px] font-medium text-silver">Points available</p>
        <p className="mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em]">{bal.available.toLocaleString("en-US")}</p>
        <p className="mt-2 text-[14px] text-silver">{bal.pending.toLocaleString("en-US")} pending until your trip is completed</p>
        {showMembership && <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[14px]">
          <span>{m ? (m.active ? "Active member" : m.status.replace(/_/g, " ")) : "Not a member yet"}</span>
          {m?.active && <span className="text-silver">until {dayLabel(m.ends_on)}</span>}
        </div>}
      </section>
      <p className="mt-2 text-[12px] text-graphite">No cash value, no cash out. Points from a refunded booking are reversed.</p>

      {showMembership && (<>
      <SectionHead id="membership" title="Membership" />
      <Panel>
        {m ? (
          <div className="text-[14px]">
            <div className="flex items-center justify-between gap-3"><p className="font-medium">{m.plan.name}</p><StatusPill tone={m.active ? "ok" : "warn"}>{m.active ? "Active" : m.status.replace(/_/g, " ")}</StatusPill></div>
            {m.active && <p className="mt-1 text-graphite">{m.use_scope.replace(/_/g, " ")} use. {m.renews ? "Renews with a new invoice." : "Does not renew automatically."}</p>}
            {m.active && <form action={autoRenewAction} className="mt-3"><input type="hidden" name="renews" value={m.renews ? "0" : "1"} /><button className="btn-secondary h-11! w-full rounded-lg!">{m.renews ? "Turn off renewal" : "Turn on renewal"}</button></form>}
          </div>
        ) : plan && (
          <form action={enrollAction} className="space-y-3 text-[14px]">
            <div className="flex items-baseline justify-between gap-3"><p className="font-medium">{plan.name}</p><p className="text-[20px] font-semibold">{formatMoney(plan.price_minor, plan.currency)}<span className="text-[13px] font-normal text-graphite"> /yr</span></p></div>
            <p className="text-graphite">One member, personal and business travel, plus the 4% fee on eligible bookings.</p>
            <div className="grid grid-cols-2 gap-2">
              <label><span className="label">Use</span><select name="useScope" className="field"><option value="personal_and_business">Both</option><option value="personal">Personal</option><option value="business">Business</option></select></label>
              <label><span className="label">Pay by</span><select name="method" className="field"><option value="bank_transfer">Bank transfer</option><option value="card">Card</option></select></label>
            </div>
            <button className="btn-primary h-12! w-full rounded-lg!">Start membership</button>
          </form>
        )}
        {openInv && (
          <div className="mt-4 rounded-lg bg-mist p-3 text-[14px]">
            <p className="font-medium">Invoice {formatMoney(openInv.amount_minor, openInv.currency)} · {openInv.status}</p>
            <p className="text-[13px] text-graphite">Membership starts when the payment clears.</p>
            {intents.map((i) => (
              <p key={i.ref} className="mt-1 text-[13px]">{i.method === "card" ? "Card" : "Bank transfer"} · {i.status}{i.method === "bank_transfer" && i.instructions.reference ? ` · reference ${i.instructions.reference}` : ""}</p>
            ))}
            {intents.every((i) => ["failed", "returned", "cancelled"].includes(i.status)) && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <form action={payInvoiceAction}><input type="hidden" name="invoiceId" value={openInv.id} /><input type="hidden" name="method" value="bank_transfer" /><button className="btn-secondary h-11! w-full rounded-lg!">Pay by bank transfer</button></form>
                <form action={payInvoiceAction}><input type="hidden" name="invoiceId" value={openInv.id} /><input type="hidden" name="method" value="card" /><button className="btn-secondary h-11! w-full rounded-lg!">Pay by card</button></form>
              </div>
            )}
          </div>
        )}
      </Panel>

      </>)}

      <SectionHead id="perks" title="Partner perks" />
      <ul className="space-y-3">{perks.map((p) => (
        <li key={p.code} className="rounded-lg bg-white p-4 ring-1 ring-platinum text-[14px]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><p className="font-medium">{p.title}</p><p className="text-[13px] text-graphite">{p.partner}{p.fictional ? ", fictional" : ""}{p.remaining !== null ? ` · ${p.remaining} left` : ""}{p.membersOnly ? " · members" : ""}</p></div>
            <p className="shrink-0 text-right font-semibold">{p.pointsCost ? `${p.pointsCost.toLocaleString("en-US")} pts` : "Free"}</p>
          </div>
          <p className="mt-2 text-charcoal">{p.description}</p>
          <form action={redeemAction} className="mt-3 grid grid-cols-[1fr_auto] items-end gap-2"><input type="hidden" name="code" value={p.code} /><input type="hidden" name="nonce" value={nonce} />
            <label><span className="label">For trip</span><select name="tripRef" className="field"><option value="">No trip</option>{trips.map((t) => <option key={t.ref} value={t.ref}>{t.ref}</option>)}</select></label>
            <button className="btn-secondary h-12! rounded-lg! px-4!">Request perk</button></form>
        </li>))}</ul>
      {reds.length > 0 && <><SectionHead title="Your perk requests" /><ul className="space-y-2 text-[14px]">{reds.map((r) => <li key={r.ref} className="flex justify-between gap-3 rounded-lg bg-mist px-4 py-3"><span className="min-w-0 truncate">{r.title}</span><span className="shrink-0 text-graphite">{r.status} · {r.points_spent} pts</span></li>)}</ul></>}
      {hist.length > 0 && (
        <div className="mt-9"><Disclosure title="Points history" sub={`${hist.length} entr${hist.length === 1 ? "y" : "ies"}`}>
          <ul className="space-y-2 text-[13px]">{hist.slice(0, 20).map((h, i) => <li key={i} className="flex justify-between gap-3"><span className="min-w-0">{dayLabel(h.created_at)} · {h.note}</span><span className="shrink-0 font-medium">{h.points > 0 ? "+" : ""}{h.points.toLocaleString("en-US")}</span></li>)}</ul>
        </Disclosure></div>
      )}
    </AppPage>
  );
}
