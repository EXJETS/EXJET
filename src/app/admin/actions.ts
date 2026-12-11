"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { q, one } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logEvent } from "@/lib/events";
import { sendEmail } from "@/lib/mail";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function setInquiryStatus(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id");
  const status = str(form, "status");
  if (!["new", "in_progress", "closed"].includes(status)) return;
  const row = await one<{ ref: string }>("update inquiries set status = $2 where id = $1 returning ref", [id, status]);
  if (row) await logEvent("inquiry.status", row.ref, admin.email, { status });
  revalidatePath("/admin/inquiries");
}

export async function reviewKyc(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id");
  const decision = str(form, "decision");
  const note = str(form, "note").slice(0, 500) || null;
  if (!["approved", "rejected"].includes(decision)) return;
  if (decision === "rejected" && !note) redirect("/admin/kyc?error=Add a note that tells the client what to fix.");
  const u = await one<{ email: string }>("update users set kyc_status = $2, kyc_note = $3 where id = $1 and kyc_status = 'submitted' returning email", [id, decision, note]);
  if (u) {
    await logEvent(`kyc.${decision}`, null, admin.email, { user: u.email });
    await sendEmail(u.email, decision === "approved" ? "Your EXJET identity check is approved" : "Your EXJET identity check needs another look",
      decision === "approved" ? "Your identity check is approved. You can now list an aircraft for sale." : `We could not approve your identity check yet.\n\n${note}\n\nYou can resubmit from your account.`);
  }
  revalidatePath("/admin/kyc");
  redirect("/admin/kyc");
}

export async function reviewListing(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id");
  const decision = str(form, "decision");
  if (!["live", "rejected", "sold"].includes(decision)) return;
  const l = await one<{ slug: string }>("update sale_listings set status = $2 where id = $1 returning slug", [id, decision]);
  if (l) await logEvent(`listing.${decision}`, l.slug, admin.email, {});
  revalidatePath("/admin/listings");
  revalidatePath("/jets-for-sale");
}

export async function toggleAircraft(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "id");
  const field = str(form, "field");
  if (field !== "active" && field !== "featured") return;
  const a = await one<{ slug: string; v: boolean }>(`update aircraft set ${field} = not ${field} where id = $1 returning slug, ${field} as v`, [id]);
  if (a) await logEvent(`aircraft.${field}`, a.slug, admin.email, { value: a.v });
  revalidatePath("/admin/aircraft");
}

export async function retryOutbox(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const m = await one<{ to_addr: string; subject: string; body: string; related: string | null }>("select to_addr, subject, body, related from outbox where id = $1 and status <> 'sent'", [id]);
  if (m) {
    await q("delete from outbox where id = $1", [id]);
    await sendEmail(m.to_addr, m.subject, m.body, m.related ?? undefined);
  }
  revalidatePath("/admin/outbox");
}
