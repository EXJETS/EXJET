"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { q, one } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logEvent } from "@/lib/events";
import { refCode } from "@/lib/security";
import { CATEGORIES } from "@/lib/catalog";
import { findAirport } from "@/lib/airports";

const Icao = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,4}$/, "Use a 3 or 4 letter airport code.");
const OneWayIn = z.object({
  from: Icao, from_city: z.string().trim().max(60), to: Icao, to_city: z.string().trim().max(60),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date."),
  window: z.coerce.number().int().min(1).max(14),
  maker: z.string().trim().min(2, "Add the manufacturer.").max(40),
  type: z.string().trim().min(2, "Add the aircraft type.").max(60),
  category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]]),
  seats: z.coerce.number().int().min(1).max(19),
  price: z.string().trim().max(14),
  operator: z.string().trim().max(120),
  photo: z.string().trim().max(120),
});

const PATHS = ["/admin/one-ways", "/empty-legs", "/", "/private-jet-charter"];

export async function createOneWay(f: FormData) {
  const admin = await requireAdmin();
  const p = OneWayIn.safeParse(Object.fromEntries(f));
  if (!p.success) redirect(`/admin/one-ways?err=${encodeURIComponent(p.error.issues[0]?.message ?? "Check the flight details.")}`);
  const d = p.data;
  if (d.from === d.to) redirect(`/admin/one-ways?err=${encodeURIComponent("Departure and arrival must be different.")}`);
  const priceUsd = d.price ? Number(d.price.replace(/[$,\s]/g, "")) : null;
  if (priceUsd !== null && (!Number.isFinite(priceUsd) || priceUsd <= 0)) redirect(`/admin/one-ways?err=${encodeURIComponent("Enter the price in dollars, or leave it empty for On request.")}`);
  const photo = /^\/images\/[a-z0-9-]+\.(webp|jpg|png)$/.test(d.photo) ? d.photo : null;
  const ref = refCode("OW");
  await q(`insert into one_ways (ref, from_icao, from_city, to_icao, to_city, depart_date, window_days, maker, type, category, seats, price_cents, operator_name, photo, created_by)
    values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
    [ref, d.from, d.from_city || findAirport(d.from)?.city || d.from, d.to, d.to_city || findAirport(d.to)?.city || d.to, d.date, d.window, d.maker, d.type, d.category, d.seats,
      priceUsd === null ? null : Math.round(priceUsd * 100), d.operator || null, photo, admin.email]);
  await logEvent("one_way.created", ref, admin.email, { from: d.from, to: d.to, date: d.date });
  PATHS.forEach((x) => revalidatePath(x));
  redirect(`/admin/one-ways?ok=${ref}`);
}

export async function setOneWayStatus(f: FormData) {
  const admin = await requireAdmin();
  const status = String(f.get("status"));
  if (!["live", "hidden", "booked"].includes(status)) return;
  const row = await one<{ ref: string }>("update one_ways set status = $2, updated_at = now() where id = $1 returning ref", [String(f.get("id")), status]);
  if (row) await logEvent(`one_way.${status}`, row.ref, admin.email, {});
  PATHS.forEach((x) => revalidatePath(x));
}

export async function deleteOneWay(f: FormData) {
  const admin = await requireAdmin();
  const row = await one<{ ref: string }>("delete from one_ways where id = $1 returning ref", [String(f.get("id"))]);
  if (row) await logEvent("one_way.deleted", row.ref, admin.email, {});
  PATHS.forEach((x) => revalidatePath(x));
}
