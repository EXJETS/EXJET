"use server";
import { one } from "@/lib/db";
import { actionActor, run, str } from "@/lib/mkt/actions-util";
import { completeSandboxCard } from "@/lib/mkt/expay";

export async function cardOutcomeAction(f: FormData) {
  const ref = str(f, "ref");
  const actor = await actionActor(`/expay/sandbox/card/${ref}`);
  const t = await one<{ trip_ref: string | null }>("select t.ref trip_ref from payment_intents p left join bookings b on b.id = p.booking_id left join mkt_trips t on t.id = b.trip_id where p.provider_ref = $1", [ref]);
  const back = t?.trip_ref ? `/trips/${t.trip_ref}/checkout?step=4` : "/membership";
  await run(back, "Test card payment processed.", async () => {
    const { outcome } = await completeSandboxCard(actor, ref, str(f, "outcome") === "approve" ? "approve" : "decline");
    const r = (outcome as { result?: string }).result;
    return str(f, "outcome") === "approve" ? `Test card payment ${r === "applied" ? "cleared" : r}. Your booking is confirmed once the suppliers confirm.` : "Test card payment declined. You can try again.";
  });
}
