// Data import for the real EXJET database. Accepts CSV or JSON for aircraft
// and operators, validates every row, and inserts with sample = false.
import { z } from "zod";
import { isFloatingOperator } from "../config/floating-fleets";
import { q, one } from "./db";
import { CATEGORIES, SAFETY_TIERS } from "./catalog";

export type ImportKind = "aircraft" | "operators";

export const AIRCRAFT_COLUMNS = [
  "type", "manufacturer", "category", "year", "tail", "seats", "range_nm", "cruise_kts", "base_icao", "base_city",
  "amenities", "photos", "description", "operator_name", "featured",
] as const;
export const OPERATOR_COLUMNS = ["name", "certificate", "base_icao", "rfq_email", "safety_tier", "floating_fleet"] as const;

// Small RFC 4180 style parser: quoted fields, doubled quotes, commas and
// newlines inside quotes, CRLF line endings.
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
      continue;
    }
    if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  if (!rows.length) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return rows.slice(1).map((r) => Object.fromEntries(headers.map((h, j) => [h, (r[j] ?? "").trim()])));
}

export function parseInput(text: string): { rows: Record<string, unknown>[]; format: "csv" | "json" } {
  const t = text.trim();
  if (t.startsWith("[") || t.startsWith("{")) {
    const data = JSON.parse(t);
    const arr = Array.isArray(data) ? data : Array.isArray(data.rows) ? data.rows : [data];
    return { rows: arr as Record<string, unknown>[], format: "json" };
  }
  return { rows: parseCsv(t), format: "csv" };
}

const blankToUndef = (v: unknown) => (v === "" || v === null ? undefined : v);
const optInt = z.preprocess(blankToUndef, z.coerce.number().int().nonnegative().optional());
const optText = z.preprocess(blankToUndef, z.string().trim().optional());
const bool = z.preprocess((v) => {
  if (typeof v === "boolean") return v;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "true" || s === "yes" || s === "1" || s === "y";
}, z.boolean());
const list = z.preprocess((v) => {
  if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
  return String(v ?? "").split("|").map((s) => s.trim()).filter(Boolean);
}, z.array(z.string()));

const categorySlugs = CATEGORIES.map((c) => c.slug) as [string, ...string[]];

export const aircraftRow = z.object({
  type: z.string().trim().min(1, "type is required"),
  manufacturer: z.string().trim().min(1, "manufacturer is required"),
  category: z.preprocess((v) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, "-"), z.enum(categorySlugs, { message: `category must be one of ${categorySlugs.join(", ")}` })),
  year: z.preprocess(blankToUndef, z.coerce.number().int().min(1960).max(2035).optional()),
  tail: optText,
  seats: z.coerce.number().int().min(1, "seats is required").max(400),
  range_nm: optInt,
  cruise_kts: optInt,
  base_icao: z.preprocess((v) => blankToUndef(typeof v === "string" ? v.trim().toUpperCase() : v), z.string().regex(/^[A-Z0-9]{3,4}$/, "base_icao must be 3 or 4 letters").optional()),
  base_city: optText,
  amenities: list,
  photos: list.refine((ps) => ps.every((p) => p.startsWith("https://") || p.startsWith("/")), "photos must be https URLs or site paths"),
  description: optText,
  operator_name: optText,
  featured: bool,
});

export const operatorRow = z.object({
  name: z.string().trim().min(1, "name is required"),
  certificate: optText,
  base_icao: z.preprocess((v) => blankToUndef(typeof v === "string" ? v.trim().toUpperCase() : v), z.string().regex(/^[A-Z0-9]{3,4}$/, "base_icao must be 3 or 4 letters").optional()),
  rfq_email: z.preprocess(blankToUndef, z.email("rfq_email must be an email address").optional()),
  safety_tier: z.preprocess(blankToUndef, z.enum(SAFETY_TIERS).optional()),
  floating_fleet: bool,
});

export type RowError = { row: number; message: string };

export function validate(kind: ImportKind, rows: Record<string, unknown>[]) {
  const schema = kind === "aircraft" ? aircraftRow : operatorRow;
  const ok: unknown[] = [];
  const errors: RowError[] = [];
  rows.forEach((r, i) => {
    const res = schema.safeParse(r);
    if (res.success) ok.push(res.data);
    else errors.push({ row: i + 2, message: res.error.issues.map((x) => `${x.path.join(".") || "row"}: ${x.message}`).join("; ") });
  });
  return { ok, errors };
}

function slugify(s: string) {
  return s.toLowerCase().replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function operatorId(name: string | undefined): Promise<string | null> {
  if (!name) return null;
  const found = await one<{ id: string }>("select id from operators where lower(name) = lower($1) and not sample limit 1", [name]);
  if (found) return found.id;
  const made = await one<{ id: string }>("insert into operators (name, sample) values ($1, false) returning id", [name]);
  return made?.id ?? null;
}

export async function insertRows(kind: ImportKind, rows: unknown[]) {
  let inserted = 0;
  if (kind === "operators") {
    for (const r of rows as z.infer<typeof operatorRow>[]) {
      const existing = await one<{ id: string }>("select id from operators where lower(name) = lower($1) and not sample limit 1", [r.name]);
      if (existing) {
        await q("update operators set certificate = coalesce($2, certificate), base_icao = coalesce($3, base_icao), rfq_email = coalesce($4, rfq_email), safety_tier = coalesce($5, safety_tier), floating_fleet = $6 where id = $1",
          [existing.id, r.certificate ?? null, r.base_icao ?? null, r.rfq_email ?? null, r.safety_tier ?? null, r.floating_fleet || isFloatingOperator(r.name)]);
      } else {
        await q("insert into operators (name, certificate, base_icao, rfq_email, safety_tier, floating_fleet, sample) values ($1,$2,$3,$4,$5,$6,false)",
          [r.name, r.certificate ?? null, r.base_icao ?? null, r.rfq_email ?? null, r.safety_tier ?? null, r.floating_fleet || isFloatingOperator(r.name)]);
      }
      inserted++;
    }
    return inserted;
  }
  for (const r of rows as z.infer<typeof aircraftRow>[]) {
    const opId = await operatorId(r.operator_name);
    const base = `${slugify(r.type)}-${(r.base_icao ?? r.tail ?? "jet").toLowerCase()}`;
    let slug = base;
    for (let n = 2; await one("select 1 from aircraft where slug = $1", [slug]); n++) slug = `${base}-${n}`;
    await q(
      `insert into aircraft (slug, type, manufacturer, category, year, tail, seats, range_nm, cruise_kts, base_icao, base_city, amenities, photos, description, operator_id, featured, sample)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,false)`,
      [slug, r.type, r.manufacturer, r.category, r.year ?? null, r.tail ?? null, r.seats, r.range_nm ?? null, r.cruise_kts ?? null,
        r.base_icao ?? null, r.base_city ?? null, JSON.stringify(r.amenities), JSON.stringify(r.photos), r.description ?? null, opId, r.featured],
    );
    inserted++;
  }
  return inserted;
}

export async function removeSampleData() {
  const a = await q<{ id: string }>("delete from aircraft where sample returning id");
  const s = await q<{ id: string }>("delete from sale_listings where sample returning id");
  const o = await q<{ id: string }>("delete from operators where sample returning id");
  return { aircraft: a.length, listings: s.length, operators: o.length };
}
