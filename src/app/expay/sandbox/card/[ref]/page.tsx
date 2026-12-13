import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { isStaff } from "@/lib/mkt/core";
import { pageActor } from "@/lib/mkt/web";
import { formatMoney } from "@/lib/mkt/money";
import { cardOutcomeAction } from "./actions";

export const metadata: Metadata = { title: "EXPAY sandbox card", robots: { index: false } };
export const dynamic = "force-dynamic";

// Stand-in for the provider-hosted card page. It takes no card details: in
// production a regulated provider hosts this step and EXJET never sees the card.
export default async function SandboxCard({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const actor = await pageActor(`/expay/sandbox/card/${ref}`);
  const p = await one<{ ref: string; status: string; currency: string; amount_minor: string; method: string; user_id: string | null; booking_ref: string | null; trip_ref: string | null }>(
    `select p.ref, p.status, p.currency, p.amount_minor, p.method, coalesce(b.user_id, mm.user_id) user_id, b.ref booking_ref, t.ref trip_ref
       from payment_intents p left join bookings b on b.id = p.booking_id left join mkt_trips t on t.id = b.trip_id
       left join membership_invoices mi on mi.id = p.membership_invoice_id left join memberships mm on mm.id = mi.membership_id
      where p.provider_ref = $1`, [ref]);
  if (!p || p.method !== "card" || (p.user_id !== actor.userId && !isStaff(actor))) notFound();
  return (
    <div className="wrap max-w-md py-10">
      <div className="card p-6">
        <p className="eyebrow">EXPAY sandbox</p>
        <h1 className="mt-2 text-[24px] font-semibold tracking-tight">{formatMoney(p.amount_minor, p.currency)}</h1>
        <p className="muted mt-1 text-[14px]">Payment {p.ref}{p.booking_ref ? ` for booking ${p.booking_ref}` : " for membership"}</p>
        <p className="mt-4 rounded-lg bg-mist p-3 text-[13px] text-charcoal">This is a test page. No card number is collected here and no money moves. In production a regulated payment provider hosts this step.</p>
        {p.status === "requires_action" ? (
          <div className="mt-5 grid grid-cols-2 gap-2">
            <form action={cardOutcomeAction}><input type="hidden" name="ref" value={ref} /><input type="hidden" name="outcome" value="approve" /><button className="btn-primary w-full">Approve test payment</button></form>
            <form action={cardOutcomeAction}><input type="hidden" name="ref" value={ref} /><input type="hidden" name="outcome" value="decline" /><button className="btn-secondary w-full">Decline</button></form>
          </div>
        ) : <p className="mt-5 font-medium">This payment is {p.status}.</p>}
        {p.trip_ref && <a href={`/trips/${p.trip_ref}#pay`} className="link mt-4 inline-block text-[14px]">Back to your trip</a>}
      </div>
    </div>
  );
}
