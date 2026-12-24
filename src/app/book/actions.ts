"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { q, one } from "@/lib/db";
import { currentUser, verificationState } from "@/lib/session";
import { refCode } from "@/lib/security";
import { onRfqCreated } from "@/lib/automation";
import { CATEGORIES, APPROVED_TYPES, deskFor } from "@/lib/catalog";
import { ADDONS_BY_SERVICE, classesFor } from "@/lib/services";
import { MktError, actorFor, marketplaceEnabled } from "@/lib/mkt/core";
import { airportByCode } from "@/lib/mkt/airports";
import { createCharterRequest } from "@/lib/mkt/requests";
import { tailLabel } from "@/lib/tails";
import { showSamples, type Aircraft } from "@/lib/data";
import { BUNDLE_PARTS } from "@/lib/concierge";
import { inboxAddress } from "@/lib/catalog";
import { findAirport } from "@/lib/airports";

const Leg = z.object({
  from: z.string().regex(/^[A-Z0-9]{3,4}$/, "Use a 3 or 4 letter airport code"),
  to: z.string().regex(/^[A-Z0-9]{3,4}$/, "Use a 3 or 4 letter airport code"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  time: z.string().regex(/^(\d{2}:\d{2})?$/).optional().default(""),
});

const Cargo = z.object({
  weightLb: z.number().int().min(1, "Add the total weight of the shipment.").max(600000),
  pieces: z.number().int().min(1).max(10000),
  length: z.number().min(0).max(2000),
  width: z.number().min(0).max(1000),
  height: z.number().min(0).max(1000),
  commodity: z.string().trim().min(2, "Say what the cargo is.").max(300),
  dg: z.boolean(),
  temp: z.boolean(),
});

const Rfq = z.object({
  service: z.enum(["jet", "airliner", "cargo"]).optional().default("jet"),
  trip: z.enum(["one_way", "round_trip", "multi_leg"]),
  legs: z.array(Leg).min(1).max(8),
  pax: z.number().int().min(0).max(500),
  category: z.string().max(40),
  aircraft: z.string().max(120).optional().default(""),
  bags: z.record(z.string().max(40), z.number().int().min(0).max(40)),
  pets: z.boolean(),
  notes: z.string().max(2000).optional().default(""),
  types: z.array(z.string().max(40)).max(12).optional().default([]),
  addons: z.array(z.string().max(40)).max(8).optional().default([]),
  bundle: z.array(z.enum(["hotel", "car", "chauffeur"])).max(3).optional().default([]),
  cargo: Cargo.optional(),
}).superRefine((d, ctx) => {
  const svc = d.service;
  const okClass = d.category === "" || (svc === "jet" ? CATEGORIES.some((x) => x.slug === d.category) : classesFor(svc).some((x) => x.slug === d.category));
  if (!okClass) ctx.addIssue({ code: "custom", message: "Unknown aircraft class", path: ["category"] });
  const allowed = new Set(ADDONS_BY_SERVICE[svc].map((a) => a.id));
  if (d.addons.some((a) => !allowed.has(a))) ctx.addIssue({ code: "custom", message: "Unknown add on", path: ["addons"] });
  if (svc === "cargo") {
    if (!d.cargo) ctx.addIssue({ code: "custom", message: "Add the shipment details.", path: ["cargo"] });
  } else {
    if (d.pax < 1) ctx.addIssue({ code: "custom", message: "Add at least one passenger.", path: ["pax"] });
    if (svc === "jet" && d.pax > 50) ctx.addIssue({ code: "custom", message: "For more than 50 passengers, email charter@exjet.com and the desk plans the trip.", path: ["pax"] });
  }
  const okTypes = svc === "jet"
    ? d.types.every((t) => APPROVED_TYPES.some((x) => x.type === t))
    : d.types.every((t) => classesFor(svc).find((x) => x.slug === d.category)?.types.includes(t));
  if (!okTypes) ctx.addIssue({ code: "custom", message: "Unknown aircraft type", path: ["types"] });
  if (svc !== "jet" && (d.aircraft || d.pets)) ctx.addIssue({ code: "custom", message: "Pick an airliner or freighter class instead of a jet.", path: ["aircraft"] });
});

export type BookResult = { ok: false; error: string; next?: string } | { ok: true };

export async function submitRfq(input: unknown): Promise<BookResult> {
  const user = await currentUser();
  if (!user) return { ok: false, error: "Sign in to send your request.", next: "/login?next=%2Fbook%3Fresume%3D1" };
  const v = verificationState(user);
  if (v.email && v.phone && v.approval === "pending") return { ok: false, error: "Your account is under review by EXJET. Your trip is saved, and you can send it once you are approved.", next: "/account/status" };
  if (v.email && v.phone && v.approval === "declined") return { ok: false, error: "This account was not approved for requests. Message the EXJET desk if you think this is a mistake.", next: "/account/status" };
  if (!v.canRequest) return { ok: false, error: "Confirm the codes sent to your email and phone to send requests.", next: `${v.nextStep}${v.nextStep?.includes("?") ? "&" : "?"}next=%2Fbook%3Fresume%3D1` };

  // The form always carries a blank cargo block. Only a cargo request is checked against it;
  // before this, every jet and airliner request failed on "Add the total weight of the shipment."
  const raw = input && typeof input === "object" && (input as { service?: string }).service !== "cargo" ? { ...(input as object), cargo: undefined } : input;
  const parsed = Rfq.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the trip details." };
  const d = parsed.data;
  const today = new Date(Date.now() - 36 * 3600_000).toISOString().slice(0, 10);
  if (d.legs.some((l) => l.date < today)) return { ok: false, error: "Dates must be today or later." };
  if (d.legs.some((l) => l.from === l.to)) return { ok: false, error: "Departure and destination must be different." };
  for (let i = 1; i < d.legs.length; i++) if (d.legs[i].date < d.legs[i - 1].date) return { ok: false, error: "Each leg must be on or after the one before it." };
  if (d.trip === "one_way" && d.legs.length !== 1) return { ok: false, error: "A one way trip has one leg." };
  if (d.trip === "round_trip" && (d.legs.length !== 2 || d.legs[1].from !== d.legs[0].to || d.legs[1].to !== d.legs[0].from)) return { ok: false, error: "A round trip returns from your destination to your departure airport." };
  if (d.trip === "multi_leg" && d.legs.length < 2) return { ok: false, error: "A multi leg trip has at least two legs." };

  let aircraftId: string | null = null;
  let category = d.category || null;
  if (d.aircraft && d.service === "jet") {
    const a = await one<{ id: string; category: string; seats: number; seats_confirmed: boolean }>("select id, category, seats, coalesce((to_jsonb(aircraft)->>'seats_confirmed')::boolean, true) as seats_confirmed from aircraft where slug = $1 and active" + (showSamples() ? "" : " and not sample"), [d.aircraft]);
    if (a) { aircraftId = a.id; category = a.category; if (a.seats_confirmed !== false && d.pax > a.seats) return { ok: false, error: `This aircraft seats up to ${a.seats}. Lower the passenger count or pick a larger jet.` }; }
  }

  // Simple abuse guard: at most 10 requests per user per hour.
  const recent = await one<{ n: number | string }>(`select (select count(*) from rfqs where user_id = $1 and created_at > now() - interval '1 hour')${marketplaceEnabled() ? " + (select count(*) from mkt_trips where user_id = $1 and created_at > now() - interval '1 hour')" : ""} as n`, [user.id]);
  if (Number(recent?.n ?? 0) >= 10) return { ok: false, error: "You have sent several requests in the last hour. Our desk will be in touch shortly." };

  // Native EXJET intake (staging): when every airport is in the EXJET airport
  // database, the request goes to EXJET operations for an operator shortlist.
  if (marketplaceEnabled() && d.service === "jet") {
    const native = await nativeRequest(user, d);
    if ("error" in native) return { ok: false, error: native.error };
    if (native.tripRef) { await addBundle(user, d, native.tripRef); redirect(`/trips/${native.tripRef}?new=1`); }
  }

  const ref = refCode("EXJ");
  const bundleLine = d.service === "jet" && d.bundle.length ? `Trip bundle: ${[...new Set(d.bundle)].map((b) => BUNDLE_PARTS.find((x) => x.id === b)!.label).join(", ")}` : "";
  if (bundleLine) d.notes = d.notes ? `${d.notes}\n${bundleLine}` : bundleLine;
  const bags = Object.fromEntries(Object.entries(d.bags).filter(([, n]) => n > 0));
  const [row] = await q<{ id: string }>(
    `insert into rfqs (ref, user_id, trip_type, legs, passengers, category, aircraft_id, bags, pets, notes, inbox, types, addons, service, cargo)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$15,$11,$12,$13,$14) returning id`,
    [ref, user.id, d.trip, JSON.stringify(d.legs), d.service === "cargo" ? 0 : d.pax, category, aircraftId, JSON.stringify(d.service === "cargo" ? {} : bags), d.pets, d.notes || null,
      JSON.stringify(d.types), JSON.stringify([...new Set(d.addons)]), d.service, d.service === "cargo" && d.cargo ? JSON.stringify(d.cargo) : null, deskFor(d.service).inbox]);
  await addBundle(user, d, ref);
  await onRfqCreated(row.id, user);
  redirect(`/trips/${ref}?new=1`);
}

// One linked request per bundle part, on the trip, so Around this trip lists it and the desk
// sees it in the inquiries list. The flight request's own email already names the bundle.
async function addBundle(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>, d: Parsed, tripRef: string) {
  if (d.service !== "jet") return;
  const first = d.legs[0], last = d.legs.at(-1)!;
  const back = d.legs.length > 1 && last.to === first.from;
  const a = findAirport(first.to);
  const base = { trip: tripRef, near: a ? `${a.city} (${first.to})` : first.to, in: first.date, ...(back ? { out: last.date } : {}), pax: String(d.pax), source: "Trip bundle, booking" };
  const name = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;
  for (const id of [...new Set(d.bundle)]) {
    const part = BUNDLE_PARTS.find((x) => x.id === id)!;
    await q(`insert into inquiries (ref, service, user_id, name, email, phone, company, details, inbox) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9)`,
      [refCode("EXI"), part.topic, user.id, name, user.email, user.phone ?? null, user.company_name ?? null, JSON.stringify(base), inboxAddress("charter")]);
  }
}

type Parsed = z.infer<typeof Rfq>;

async function nativeRequest(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>, d: Parsed): Promise<{ tripRef: string | null } | { error: string }> {
  const legs = [];
  for (const l of d.legs) {
    const from = await airportByCode(l.from);
    const to = await airportByCode(l.to);
    if (!from || !to) return { tripRef: null }; // not in the native airport data yet: use the existing desk flow
    const carryOn = d.bags["Carry on"] ?? 0;
    const checked = Object.entries(d.bags).filter(([k]) => k !== "Carry on").reduce((a, [, n]) => a + n, 0);
    const oversize = Object.entries(d.bags).filter(([k, n]) => n > 0 && ["Golf bags", "Ski gear", "Skis", "Oversize"].includes(k)).map(([k, n]) => `${n} ${k === "Oversize" ? (n === 1 ? "oversize item" : "oversize items") : k === "Golf bags" && n === 1 ? "golf bag" : k === "Skis" ? "ski gear" : k.toLowerCase()}`).join(", ");
    legs.push({
      fromAirportId: from.id, toAirportId: to.id, departLocal: `${l.date}T${l.time || "09:00"}`, passengers: d.pax,
      luggage: { checked, carryOn, ...(oversize ? { oversize } : {}) },
      chauffeurPickup: d.addons.includes("car_departure"), chauffeurDropoff: d.addons.includes("car_arrival"),
    });
  }
  try {
    const actor = await actorFor(user);
    let aircraftPref: { slug: string; label: string; category?: string; registration?: string; sample: boolean } | undefined;
    if (d.aircraft) {
      const a = await one<Pick<Aircraft, "slug" | "type" | "manufacturer" | "year" | "category" | "tail" | "sample">>(
        "select slug, type, manufacturer, year, category, tail, sample from aircraft where slug = $1 and active", [d.aircraft]);
      if (a) aircraftPref = { slug: a.slug, label: [a.year, a.manufacturer, a.type].filter(Boolean).join(" "), category: a.category, registration: tailLabel(a), sample: !!a.sample };
    }
    const res = await createCharterRequest(actor, {
      tripType: d.trip, legs, categoryPref: (aircraftPref?.category ?? d.category) || undefined,
      aircraftPref, addons: d.addons, bags: Object.fromEntries(Object.entries(d.bags).filter(([, n]) => n > 0)),
      notes: [d.notes, d.pets ? "Travelling with pets." : "", d.types.length ? `Preferred types: ${d.types.join(", ")}.` : ""].filter(Boolean).join(" ").slice(0, 2000) || undefined,
    });
    return { tripRef: res.tripRef };
  } catch (e) {
    // Only our own validation messages reach the browser; anything else stays in the server log.
    if (e instanceof MktError) return { error: e.message };
    console.error("book.request", e);
    return { error: "We could not send your request. Check the trip details and try again." };
  }
}
