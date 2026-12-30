"use server";

import { z } from "zod";
import { one } from "@/lib/db";
import { getService, inboxAddress, type Inbox, APPROVED_TYPES, categoryForType } from "@/lib/catalog";
import { refCode, sha256 } from "@/lib/security";
import { headers } from "next/headers";
import { currentUser, verificationState } from "@/lib/session";
import { onInquiryCreated, onListingSubmitted } from "@/lib/automation";

export type FormState = { ok: boolean; ref?: string; error?: string; slug?: string };

const contactSchema = z.object({
  name: z.string().trim().min(2, "Add your full name.").max(120),
  email: z.string().trim().toLowerCase().email("Add a valid email address.").max(200),
  phone: z.string().trim().max(40).optional().default(""),
  company: z.string().trim().max(160).optional().default(""),
});

// Topics that are not one of the three charter services. General questions go to the charter desk;
// aircraft sales requests (including "Request details" on a listing) go to the sales desk, which is
// shown again from Dec 23 2026. Operator and partner inquiries go to the charter desk.
// Concierge requests (hotels, rental cars, chauffeur, Dec 23 2026) go to the charter desk, the
// one desk that holds the client's trip, until EXJET names a concierge inbox.
const EXTRA_TOPICS: Record<string, Inbox> = { bundle: "charter", hotel: "charter", "car-rental": "charter", chauffeur: "charter", membership: "charter", "empty-legs": "charter", management: "sales", "dry-lease": "sales", fractional: "sales", general: "charter", "jet-for-sale": "sales", "sales-acquisition": "sales", "sell-aircraft": "sales", partnership: "charter" };
const NEEDS_MESSAGE = new Set(["general", "partnership", "jet-for-sale"]);

export async function submitInquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (String(fd.get("website") ?? "")) return { ok: true, ref: "EXI-000000" }; // honeypot
  const parsed = contactSchema.safeParse({
    name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") ?? "", company: fd.get("company") ?? "",
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };

  const service = String(fd.get("service") ?? "general");
  const svc = getService(service);
  const route = svc?.inbox ?? EXTRA_TOPICS[service];
  if (!route) return { ok: false, error: "Choose a topic." };

  const details: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (k.startsWith("d_") && typeof v === "string" && v.trim()) details[k.slice(2)] = v.trim().slice(0, 2000);
  }
  if (NEEDS_MESSAGE.has(service) && !details.message) return { ok: false, error: "Add a short message." };
  if (service === "bundle" && !details.trip && !(details.from && details.to && details.depart)) return { ok: false, error: "Add the flight: from, to and the date." };

  // Public form: at most 5 requests an hour per email address and per network address,
  // so it cannot be used to flood the desk or a third party's inbox with acknowledgements.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ipHash = ip ? sha256(`inq:${ip}`).slice(0, 24) : "";
  const recent = await one<{ n: number }>(
    `select count(*)::int as n from inquiries where created_at > now() - interval '1 hour'
       and (lower(email) = $1 or ($2 <> '' and details->>'_ip' = $2))`,
    [parsed.data.email, ipHash]);
  if ((recent?.n ?? 0) >= 5) return { ok: false, error: "We have your recent requests. Our desk will reply shortly; please try again in an hour." };
  if (ipHash) details._ip = ipHash;

  const user = await currentUser();
  const ref = refCode("EXI");
  const row = await one<{ id: string }>(
    `insert into inquiries (ref, service, user_id, name, email, phone, company, details, inbox)
     values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9) returning id`,
    [ref, service, user?.id ?? null, parsed.data.name, parsed.data.email, parsed.data.phone || null, parsed.data.company || null,
      JSON.stringify(details), inboxAddress(route)],
  );
  if (!row) return { ok: false, error: "We could not save your request. Please try again." };
  await onInquiryCreated(row.id);
  return { ok: true, ref };
}

const docSchema = z.object({
  kind: z.enum(["ownership", "mandate", "maintenance"]),
  file: z.string().min(1).max(260),
  size: z.number().int().nonnegative(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
});

const listingSchema = z.object({
  type: z.string().refine((t) => APPROVED_TYPES.some((a) => a.type === t), "Choose an approved aircraft type."),
  year: z.coerce.number().int().min(1990, "Year must be 1990 or later.").max(new Date().getFullYear() + 1),
  serial: z.string().trim().min(1, "Add the serial number.").max(40),
  totalTime: z.coerce.number().int().min(0).max(100000),
  landings: z.coerce.number().int().min(0).max(100000),
  engineProgram: z.string().trim().max(80).optional().default(""),
  location: z.string().trim().max(80).optional().default(""),
  price: z.string().trim().max(20).optional().default(""),
  sellerRole: z.enum(["Owner", "Authorized broker with mandate", "Officer of owning entity"]),
  description: z.string().trim().max(3000).optional().default(""),
});

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function submitListing(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { ok: false, error: "Sign in to list an aircraft." };
  if (!verificationState(user).canList) return { ok: false, error: "Finish email, phone and identity verification before you list an aircraft." };
  if (fd.get("authority") !== "on") return { ok: false, error: "Confirm that you are authorized to list this aircraft." };

  const parsed = listingSchema.safeParse(Object.fromEntries(fd.entries()));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };

  let docs: z.infer<typeof docSchema>[] = [];
  try { docs = z.array(docSchema).max(30).parse(JSON.parse(String(fd.get("documents") ?? "[]"))); } catch {
    return { ok: false, error: "We could not read the document details. Choose the files again." };
  }
  for (const kind of ["ownership", "mandate", "maintenance"] as const) {
    if (!docs.some((d) => d.kind === kind)) {
      return { ok: false, error: kind === "ownership" ? "Add proof of ownership." : kind === "mandate" ? "Add the signed sales mandate." : "Add maintenance records." };
    }
  }

  const d = parsed.data;
  const priceDollars = Number(d.price.replace(/[^0-9]/g, ""));
  const priceCents = priceDollars > 0 ? priceDollars * 100 : null;
  const slug = `${d.year}-${slugify(d.type)}-${refCode("L").slice(2).toLowerCase()}`;
  const row = await one<{ id: string }>(
    `insert into sale_listings (slug, type, category, year, serial, total_time_hours, landings, engine_program, location,
       price_cents, price_on_request, description, submitted_by, seller_role, documents, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,'pending') returning id`,
    [slug, d.type, categoryForType(d.type) ?? "midsize", d.year, d.serial, d.totalTime, d.landings, d.engineProgram || null,
      d.location || null, priceCents, priceCents === null, d.description || null, user.id, d.sellerRole, JSON.stringify(docs)],
  );
  if (!row) return { ok: false, error: "We could not save the listing. Please try again." };
  await onListingSubmitted(row.id, user);
  return { ok: true, slug, ref: slug };
}
