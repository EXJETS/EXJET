"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { q, one } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { onQuoteAccepted, onClientMessage } from "@/lib/automation";
import { logEvent } from "@/lib/events";

async function ownRfq(ref: string) {
  const user = await currentUser();
  if (!user) redirect(`/login?next=/trips/${encodeURIComponent(ref)}`);
  const rfq = await one<{ id: string; status: string }>("select id, status from rfqs where ref = $1 and user_id = $2", [ref, user.id]);
  if (!rfq) redirect("/trips");
  return { user, rfq };
}

export async function acceptQuote(fd: FormData) {
  const ref = String(fd.get("ref"));
  const { user, rfq } = await ownRfq(ref);
  if (fd.get("agree") !== "on") redirect(`/trips/${ref}?err=agree`);
  const quote = await one<{ id: string; valid_until: string | null }>("select id, valid_until from quotes where id = $1 and rfq_id = $2 and status = 'offered'", [String(fd.get("quote")), rfq.id]);
  if (!quote || !["quoted", "sourcing", "submitted"].includes(rfq.status)) redirect(`/trips/${ref}?err=quote`);
  if (quote.valid_until && new Date(quote.valid_until) < new Date()) {
    await q("update quotes set status = 'expired' where id = $1", [quote.id]);
    redirect(`/trips/${ref}?err=expired`);
  }
  await onQuoteAccepted(rfq.id, quote.id, user);
  revalidatePath(`/trips/${ref}`);
  redirect(`/trips/${ref}?accepted=1`);
}

export async function sendMessage(fd: FormData) {
  const ref = String(fd.get("ref"));
  const body = String(fd.get("body") ?? "").trim().slice(0, 4000);
  const { user, rfq } = await ownRfq(ref);
  if (!body) redirect(`/trips/${ref}#messages`);
  await q("insert into messages (rfq_id, sender, body) values ($1,'client',$2)", [rfq.id, body]);
  await onClientMessage(rfq.id, user, body);
  revalidatePath(`/trips/${ref}`);
  redirect(`/trips/${ref}#messages`);
}

export async function cancelRequest(fd: FormData) {
  const ref = String(fd.get("ref"));
  const { user, rfq } = await ownRfq(ref);
  if (!["submitted", "sourcing", "quoted"].includes(rfq.status)) redirect(`/trips/${ref}?err=cancel`);
  await q("update rfqs set status = 'cancelled', updated_at = now() where id = $1", [rfq.id]);
  await q("update quotes set status = 'declined' where rfq_id = $1 and status = 'offered'", [rfq.id]);
  await q("insert into messages (rfq_id, sender, body) values ($1,'system','You withdrew this request before booking. Nothing was charged.')", [rfq.id]);
  await logEvent("rfq.withdrawn", ref, user.email, {});
  redirect(`/trips/${ref}`);
}
