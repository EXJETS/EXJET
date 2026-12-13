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
    <div className="mx-auto w-full max-w-md px-4 pb-44 pt-6 lg:pb-16">
      <p className="text-[13px] font-medium text-graphite">EXPAY sandbox · secure card step</p>
      <div className="mt-3 rounded-3xl bg-ink p-6 text-white">
        <p className="text-[14px] text-silver">{p.booking_ref ? "Trip payment" : "Membership payment"}</p>
        <p className="mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em]">{formatMoney(p.amount_minor, p.currency)}</p>
        <p className="mt-6 text-[13px] text-silver">Payment {p.ref}{p.booking_ref ? ` · booking ${p.booking_ref}` : ""}</p>
      </div>
      <p className="mt-4 rounded-2xl bg-mist p-4 text-[14px] text-charcoal">Test page. No card number is collected and no money moves. In production a regulated payment provider hosts this step.</p>
      {p.status === "requires_action" ? (
        <div className="mt-5 grid gap-2">
          <form action={cardOutcomeAction}><input type="hidden" name="ref" value={ref} /><input type="hidden" name="outcome" value="approve" /><button className="btn-primary h-12! w-full rounded-xl! text-[16px]!">Approve test payment</button></form>
          <form action={cardOutcomeAction}><input type="hidden" name="ref" value={ref} /><input type="hidden" name="outcome" value="decline" /><button className="btn-secondary h-12! w-full rounded-xl!">Decline</button></form>
        </div>
      ) : <p className="mt-5 text-[17px] font-medium">This payment is {p.status === "cleared" ? "approved" : p.status.replace(/_/g, " ")}.</p>}
      {p.trip_ref && <a href={`/trips/${p.trip_ref}/checkout?step=4`} className="btn-secondary mt-3 h-12! w-full rounded-xl!">Back to your trip</a>}
    </div>
  );
}
