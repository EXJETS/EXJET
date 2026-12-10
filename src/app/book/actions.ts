"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { q, one } from "@/lib/db";
import { currentUser, verificationState } from "@/lib/session";
import { refCode } from "@/lib/security";
import { onRfqCreated } from "@/lib/automation";
import { CATEGORIES, APPROVED_TYPES } from "@/lib/catalog";

const Leg = z.object({
  from: z.string().regex(/^[A-Z0-9]{3,4}$/, "Use a 3 or 4 letter airport code"),
  to: z.string().regex(/^[A-Z0-9]{3,4}$/, "Use a 3 or 4 letter airport code"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  time: z.string().regex(/^(\d{2}:\d{2})?$/).optional().default(""),
});

const Rfq = z.object({
  trip: z.enum(["one_way", "round_trip", "multi_leg"]),
  legs: z.array(Leg).min(1).max(8),
  pax: z.number().int().min(1).max(50),
  category: z.string().refine((c) => c === "" || CATEGORIES.some((x) => x.slug === c), "Unknown category"),
  aircraft: z.string().max(120).optional().default(""),
  bags: z.record(z.string().max(40), z.number().int().min(0).max(40)),
  pets: z.boolean(),
  notes: z.string().max(2000).optional().default(""),
  types: z.array(z.string().refine((t) => APPROVED_TYPES.some((x) => x.type === t), "Unknown aircraft type")).max(12).optional().default([]),
  addons: z.array(z.enum(["catering", "car_departure", "car_arrival", "flight_attendant", "wifi"])).max(5).optional().default([]),
});

export type BookResult = { ok: false; error: string; next?: string } | { ok: true };

export async function submitRfq(input: unknown): Promise<BookResult> {
  const user = await currentUser();
  if (!user) return { ok: false, error: "Sign in to send your request.", next: "/login?next=%2Fbook%3Fresume%3D1" };
  const v = verificationState(user);
  if (!v.canRequest) return { ok: false, error: "Finish verifying your account to send requests.", next: `${v.nextStep}${v.nextStep?.includes("?") ? "&" : "?"}next=%2Fbook%3Fresume%3D1` };

  const parsed = Rfq.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the trip details." };
  const d = parsed.data;
  const today = new Date(Date.now() - 36 * 3600_000).toISOString().slice(0, 10);
  if (d.legs.some((l) => l.date < today)) return { ok: false, error: "Dates must be today or later." };
  if (d.legs.some((l) => l.from === l.to)) return { ok: false, error: "Departure and destination must be different." };
  for (let i = 1; i < d.legs.length; i++) if (d.legs[i].date < d.legs[i - 1].date) return { ok: false, error: "Each leg must be on or after the one before it." };

  let aircraftId: string | null = null;
  let category = d.category || null;
  if (d.aircraft) {
    const a = await one<{ id: string; category: string; seats: number }>("select id, category, seats from aircraft where slug = $1 and active", [d.aircraft]);
    if (a) { aircraftId = a.id; category = a.category; if (d.pax > a.seats) return { ok: false, error: `This aircraft seats up to ${a.seats}. Lower the passenger count or pick a larger jet.` }; }
  }

  // Simple abuse guard: at most 10 requests per user per hour.
  const recent = await one<{ n: number }>("select count(*)::int as n from rfqs where user_id = $1 and created_at > now() - interval '1 hour'", [user.id]);
  if ((recent?.n ?? 0) >= 10) return { ok: false, error: "You have sent several requests in the last hour. Our desk will be in touch shortly." };

  const ref = refCode("EXJ");
  const bags = Object.fromEntries(Object.entries(d.bags).filter(([, n]) => n > 0));
  const [row] = await q<{ id: string }>(
    `insert into rfqs (ref, user_id, trip_type, legs, passengers, category, aircraft_id, bags, pets, notes, inbox, types, addons)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'charter',$11,$12) returning id`,
    [ref, user.id, d.trip, JSON.stringify(d.legs), d.pax, category, aircraftId, JSON.stringify(bags), d.pets, d.notes || null, JSON.stringify(d.types), JSON.stringify([...new Set(d.addons)])]);
  await onRfqCreated(row.id, user);
  redirect(`/trips/${ref}?new=1`);
}
