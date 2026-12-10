"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { q, one } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { onQuoteAdded, onDeskMessage } from "@/lib/automation";
import { logEvent } from "@/lib/events";
import { RFQ_STATUS } from "@/lib/format";
import { CATEGORIES, SAFETY_TIERS } from "@/lib/catalog";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (ref: string, p: Record<string, string>) => redirect(`/admin/rfqs/${encodeURIComponent(ref)}?${new URLSearchParams(p)}`);

async function rfqId(ref: string) {
  const r = await one<{ id: string }>("select id from rfqs where ref = $1", [ref]);
  if (!r) redirect("/admin/rfqs");
  return r.id;
}

export async function addQuote(form: FormData) {
  const admin = await requireAdmin();
  const ref = str(form, "ref");
  const id = await rfqId(ref);
  const type = str(form, "aircraft_type");
  const price = Number(str(form, "price"));
  const taxes = Number(str(form, "taxes") || 0);
  if (!type || !Number.isFinite(price) || price <= 0 || !Number.isFinite(taxes) || taxes < 0) back(ref, { error: "Add the aircraft type and a price above zero." });
  const category = CATEGORIES.some((c) => c.slug === str(form, "category")) ? str(form, "category") : null;
  const tier = (SAFETY_TIERS as readonly string[]).includes(str(form, "safety_tier")) ? str(form, "safety_tier") : null;
  const year = Number(str(form, "year")) || null;
  const seats = Number(str(form, "seats")) || null;
  const validRaw = str(form, "valid_until");
  // datetime-local has no zone; the desk works in Central time.
  const validUntil = validRaw ? new Date(`${validRaw}:00-06:00`).toISOString() : null;
  const row = await one<{ id: string }>(
    `insert into quotes (rfq_id, aircraft_type, category, year, seats, operator_name, safety_tier, price_cents, taxes_cents, valid_until)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
    [id, type, category, year, seats, str(form, "operator_name") || null, tier, Math.round(price * 100), Math.round(taxes * 100), validUntil]);
  if (row) await onQuoteAdded(id, row.id, admin.email);
  revalidatePath(`/admin/rfqs/${ref}`);
  back(ref, { ok: "Quote added. The client sees it on their trip page." });
}

export async function setStatus(form: FormData) {
  const admin = await requireAdmin();
  const ref = str(form, "ref");
  const status = str(form, "status");
  const id = await rfqId(ref);
  if (!(status in RFQ_STATUS)) back(ref, { error: "Unknown status." });
  await q("update rfqs set status = $2, updated_at = now() where id = $1", [id, status]);
  await q("insert into messages (rfq_id, sender, body) values ($1,'system',$2)", [id, `Status updated: ${RFQ_STATUS[status].label}.`]);
  await logEvent("rfq.status", ref, admin.email, { status });
  revalidatePath(`/admin/rfqs/${ref}`);
  back(ref, { ok: "Status updated." });
}

export async function sendDeskMessage(form: FormData) {
  const admin = await requireAdmin();
  const ref = str(form, "ref");
  const body = str(form, "body").slice(0, 4000);
  const id = await rfqId(ref);
  if (!body) back(ref, { error: "Write a message first." });
  await q("insert into messages (rfq_id, sender, body) values ($1,'exjet',$2)", [id, body]);
  await onDeskMessage(id, admin.email, body);
  revalidatePath(`/admin/rfqs/${ref}`);
  back(ref, { ok: "Message sent." });
}
