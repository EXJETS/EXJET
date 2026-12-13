// Reference data import: CSV (or JSON) validation, dry-run preview,
// deduplication, rejected rows, review and safe reimport with provenance and
// change history. Importing the same file twice changes nothing the second
// time. Imports never approve a supplier for live RFQs and never infer charter
// authority: that is a separate, recorded staff decision.
import { z } from "zod";
import { q, one, tx } from "../db";
import { parseCsv } from "../importer";
import { sha256 } from "../security";
import { norm } from "./airports";
import { toMinor } from "./money";
import type { Actor } from "./core";

export type ImportKind = "airports" | "fbos" | "operators" | "aircraft" | "vehicles";
export const IMPORT_KINDS: ImportKind[] = ["airports", "fbos", "operators", "aircraft", "vehicles"];

type Outcome = "insert" | "update" | "unchanged" | "duplicate_in_file" | "rejected";
export type RowResult = { row: number; outcome: Outcome; key?: string; errors: string[]; changes?: Record<string, [unknown, unknown]>; entityId?: string | null; data?: Record<string, unknown> };

const blank = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : v);
const text = z.preprocess(blank, z.string().trim().optional());
const req = (label: string) => z.preprocess(blank, z.string({ message: `${label} is required` }).trim().min(1, `${label} is required`));
const list = z.preprocess((v) => (Array.isArray(v) ? v : String(v ?? "").split("|")).map((s) => String(s).trim()).filter(Boolean), z.array(z.string()));
const code = (len: number[], label: string) =>
  z.preprocess((v) => blank(typeof v === "string" ? v.trim().toUpperCase() : v), z.string().refine((s) => len.includes(s.length) && /^[A-Z0-9]+$/.test(s), `${label} must be ${len.join(" or ")} letters or digits`).optional());
const country = z.preprocess((v) => String(v ?? "").trim().toUpperCase(), z.string().regex(/^[A-Z]{2}$/, "country must be a 2 letter ISO code"));
const verification = z.preprocess((v) => blank(String(v ?? "").trim().toLowerCase()), z.enum(["unverified", "verified", "stale"]).optional());

const schemas = {
  airports: z.object({
    icao: code([4], "icao"), iata: code([3], "iata"), local_code: code([3, 4, 5], "local_code"),
    name: req("name"), city: req("city"), region: text, country,
    lat: z.coerce.number().min(-90).max(90), lon: z.coerce.number().min(-180).max(180),
    tz: z.string().trim().refine((t) => { try { new Intl.DateTimeFormat("en-US", { timeZone: t }); return true; } catch { return false; } }, "tz must be an IANA time zone"),
    aliases: list, source_id: text,
  }).refine((r) => r.icao || r.iata || r.local_code, "one of icao, iata or local_code is required"),
  fbos: z.object({
    airport: req("airport"), name: req("name"), address: text, hours: text, phone: text,
    email: z.preprocess(blank, z.email("email must be valid").optional()), services: list, pickup_instructions: text, source_id: text,
  }),
  operators: z.object({
    legal_name: req("legal_name"), trade_name: text,
    kind: z.preprocess((v) => String(v ?? "operator").trim().toLowerCase() || "operator", z.enum(["operator", "broker"])),
    jurisdiction_country: country, jurisdiction_region: text, registration_number: text,
    authority: text, certificate_number: text, certificate_country: z.preprocess((v) => blank(String(v ?? "").trim().toUpperCase()), z.string().regex(/^[A-Z]{2}$/).optional()),
    scope: list, bases: list, areas_served: list,
    quoting_name: text, quoting_email: z.preprocess(blank, z.email("quoting_email must be valid").optional()),
    verification_status: verification, source_id: text,
  }).refine((r) => !(r.certificate_number && !r.authority), "authority is required when certificate_number is given")
    .refine((r) => !(r.kind === "broker" && r.certificate_number && r.scope.includes("on_demand_passenger")), "a broker row cannot carry carrier authority; import the carrier as an operator"),
  aircraft: z.object({
    manufacturer: req("manufacturer"), model: req("model"), category: req("category"),
    serial_number: req("serial_number (tail number alone is not used for matching)"),
    registration: text, registration_country: text,
    year: z.preprocess(blank, z.coerce.number().int().min(1960).max(2035).optional()),
    seats: z.coerce.number().int().min(1).max(400), luggage_cuft: z.preprocess(blank, z.coerce.number().int().min(0).optional()),
    amenities: list, operator_legal_name: text, source_id: text,
  }),
  vehicles: z.object({
    partner_legal_name: req("partner_legal_name"), class: z.preprocess((v) => String(v ?? "").trim().toLowerCase(), z.enum(["sedan", "suv", "van", "sprinter"])),
    name: req("name"), passengers: z.coerce.number().int().min(1).max(30), luggage: z.coerce.number().int().min(0).max(30),
    currency: z.preprocess((v) => String(v ?? "").trim().toUpperCase(), z.string().regex(/^[A-Z]{3}$/)),
    transfer: z.string().trim(), hourly: z.string().trim(), min_hours: z.coerce.number().int().min(1).max(12).default(2), inclusions: list,
  }),
} as const;

type Rows = { [K in ImportKind]: z.infer<(typeof schemas)[K]> };

// ------------------------------------------------------------------ keys
function keyFor(kind: ImportKind, r: Record<string, unknown>): string {
  const s = (v: unknown) => norm(String(v ?? ""));
  switch (kind) {
    case "airports": return r.icao ? `icao:${r.icao}` : r.iata ? `iata:${r.iata}:${r.country}` : `local:${r.local_code}:${r.country}`;
    case "fbos": return `fbo:${String(r.airport).toUpperCase()}:${s(r.name)}`;
    case "operators": return r.certificate_number ? `cert:${r.certificate_country ?? r.jurisdiction_country}:${s(r.authority)}:${String(r.certificate_number).toUpperCase()}` : `name:${r.kind}:${s(r.legal_name)}:${r.jurisdiction_country}`;
    case "aircraft": return `ac:${s(r.manufacturer)}:${s(r.model)}:${String(r.serial_number).toUpperCase()}`;
    case "vehicles": return `veh:${s(r.partner_legal_name)}:${r.class}:${s(r.name)}`;
  }
}

// ------------------------------------------------------------------ find / compare
type Existing = { id: string; data: Record<string, unknown> } | null;

async function findExisting(kind: ImportKind, r: Record<string, unknown>): Promise<Existing> {
  if (kind === "airports") {
    const a = await one<Record<string, unknown>>(
      r.icao ? "select * from mkt_airports where icao = $1" : r.iata ? "select * from mkt_airports where iata = $1 and country = $2" : "select * from mkt_airports where local_code = $1 and country = $2",
      r.icao ? [r.icao] : [r.iata ?? r.local_code, r.country],
    );
    return a ? { id: String(a.id), data: a } : null;
  }
  if (kind === "fbos") {
    const ap = await airportIdByCode(String(r.airport));
    if (!ap) return null;
    const f = await one<Record<string, unknown>>("select * from fbos where airport_id = $1 and lower(name) = lower($2)", [ap, r.name]);
    return f ? { id: String(f.id), data: f } : null;
  }
  if (kind === "operators") {
    if (r.certificate_number) {
      const c = await one<{ org_id: string }>("select org_id from operator_certificates where country = $1 and lower(authority) = lower($2) and upper(certificate_number) = upper($3)",
        [r.certificate_country ?? r.jurisdiction_country, r.authority, r.certificate_number]);
      if (c) { const o = await one<Record<string, unknown>>("select * from organizations where id = $1", [c.org_id]); if (o) return { id: String(o.id), data: o }; }
    }
    const o = await one<Record<string, unknown>>("select * from organizations where kind = $1 and lower(legal_name) = lower($2) and coalesce(jurisdiction_country,'') = $3", [r.kind, r.legal_name, r.jurisdiction_country]);
    return o ? { id: String(o.id), data: o } : null;
  }
  if (kind === "aircraft") {
    const a = await one<Record<string, unknown>>(
      `select u.* from aircraft_units u join aircraft_models m on m.id = u.model_id
       where lower(m.manufacturer) = lower($1) and lower(m.model) = lower($2) and upper(u.serial_number) = upper($3)`, [r.manufacturer, r.model, r.serial_number]);
    return a ? { id: String(a.id), data: a } : null;
  }
  const v = await one<Record<string, unknown>>(
    `select v.* from vehicle_classes v join organizations o on o.id = v.org_id where o.kind = 'chauffeur' and lower(o.legal_name) = lower($1) and v.class = $2 and lower(v.name) = lower($3)`,
    [r.partner_legal_name, r.class, r.name]);
  return v ? { id: String(v.id), data: v } : null;
}

async function airportIdByCode(c: string) {
  const u = c.trim().toUpperCase();
  return (await one<{ id: string }>("select id from mkt_airports where icao = $1 or iata = $1 order by (icao = $1) desc limit 1", [u]))?.id ?? null;
}

// The columns of the target table that an import row maps to.
function columnsFor(kind: ImportKind, r: Record<string, unknown>): Record<string, unknown> {
  switch (kind) {
    case "airports": return { icao: r.icao ?? null, iata: r.iata ?? null, local_code: r.local_code ?? null, name: r.name, city: r.city, region: r.region ?? null, country: r.country, lat: r.lat, lon: r.lon, tz: r.tz, aliases: r.aliases };
    case "fbos": return { name: r.name, address: r.address ?? null, hours: r.hours ?? null, phone: r.phone ?? null, email: r.email ?? null, services: r.services, pickup_instructions: r.pickup_instructions ?? null };
    case "operators": return { legal_name: r.legal_name, trade_name: r.trade_name ?? null, jurisdiction_country: r.jurisdiction_country, jurisdiction_region: r.jurisdiction_region ?? null, registration_number: r.registration_number ?? null, areas_served: r.areas_served, verification_status: r.verification_status ?? "unverified" };
    case "aircraft": return { current_registration: r.registration ?? null, year: r.year ?? null, seats: r.seats, luggage_cuft: r.luggage_cuft ?? null, amenities: r.amenities };
    case "vehicles": return { passengers: r.passengers, luggage: r.luggage, currency: r.currency, transfer_minor: toMinor(String(r.transfer), String(r.currency)), hourly_minor: toMinor(String(r.hourly), String(r.currency)), min_hours: r.min_hours, inclusions: r.inclusions };
  }
}

function same(a: unknown, b: unknown) {
  const n = (v: unknown) => (v === undefined ? null : typeof v === "object" && v !== null ? JSON.stringify(v) : typeof v === "number" ? v : v === null ? null : String(v));
  if (typeof a === "number" || typeof b === "number") return Number(a) === Number(b) || (a == null && b == null);
  return n(a) === n(b);
}

function diff(existing: Record<string, unknown>, cols: Record<string, unknown>) {
  const changes: Record<string, [unknown, unknown]> = {};
  for (const [k, v] of Object.entries(cols)) if (!same(existing[k], v)) changes[k] = [existing[k] ?? null, v];
  return changes;
}

// ------------------------------------------------------------------ preview
export async function previewImport(kind: ImportKind, input: string): Promise<RowResult[]> {
  const t = input.trim();
  const raw: Record<string, unknown>[] = t.startsWith("[") ? JSON.parse(t) : parseCsv(t);
  const seen = new Map<string, number>();
  const out: RowResult[] = [];
  for (const [i, r] of raw.entries()) {
    const row = i + 2;
    const p = schemas[kind].safeParse(r);
    if (!p.success) { out.push({ row, outcome: "rejected", errors: p.error.issues.map((x) => `${x.path.join(".") || "row"}: ${x.message}`), data: r }); continue; }
    const data = p.data as Record<string, unknown>;
    const errors = await crossCheck(kind, data);
    if (errors.length) { out.push({ row, outcome: "rejected", errors, data }); continue; }
    const key = keyFor(kind, data);
    if (seen.has(key)) { out.push({ row, outcome: "duplicate_in_file", key, errors: [`same record as row ${seen.get(key)}`], data }); continue; }
    seen.set(key, row);
    const ex = await findExisting(kind, data);
    if (!ex) { out.push({ row, outcome: "insert", key, errors: [], data }); continue; }
    const changes = diff(ex.data, columnsFor(kind, data));
    out.push({ row, outcome: Object.keys(changes).length ? "update" : "unchanged", key, errors: [], changes, entityId: ex.id, data });
  }
  return out;
}

async function crossCheck(kind: ImportKind, r: Record<string, unknown>) {
  const errs: string[] = [];
  if (kind === "fbos" && !(await airportIdByCode(String(r.airport)))) errs.push(`airport ${r.airport} is not in the airport table; import it first`);
  if (kind === "aircraft" && r.operator_legal_name) {
    const o = await one("select 1 from organizations where kind = 'operator' and lower(legal_name) = lower($1)", [r.operator_legal_name]);
    if (!o) errs.push(`operator ${r.operator_legal_name} not found; import operators first`);
  }
  if (kind === "vehicles") {
    const o = await one("select 1 from organizations where kind = 'chauffeur' and lower(legal_name) = lower($1)", [r.partner_legal_name]);
    if (!o) errs.push(`chauffeur partner ${r.partner_legal_name} not found`);
    try { toMinor(String(r.transfer), String(r.currency)); toMinor(String(r.hourly), String(r.currency)); } catch (e) { errs.push(String((e as Error).message)); }
  }
  if (kind === "operators") for (const b of (r.bases as string[]) ?? []) if (!(await airportIdByCode(b))) errs.push(`base ${b} is not in the airport table`);
  return errs;
}

// ------------------------------------------------------------------ apply
export async function runImport(opts: { kind: ImportKind; input: string; dryRun: boolean; source: string; fileName?: string; actor?: Actor | null }) {
  const results = await previewImport(opts.kind, opts.input);
  const counts = results.reduce<Record<string, number>>((acc, r) => { acc[r.outcome] = (acc[r.outcome] ?? 0) + 1; return acc; }, {});
  return tx(async () => {
    const batch = await one<{ id: string }>(
      "insert into import_batches (kind, file_name, sha256, source, dry_run, status, counts, created_by) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id",
      [opts.kind, opts.fileName ?? null, sha256(opts.input), opts.source, opts.dryRun, opts.dryRun ? "previewed" : "applied", JSON.stringify(counts), opts.actor?.userId ?? null],
    );
    const batchId = batch!.id;
    for (const r of results) {
      if (!opts.dryRun && (r.outcome === "insert" || r.outcome === "update")) r.entityId = await write(opts.kind, r, batchId, opts.source, opts.actor ?? null);
      await q("insert into import_rows (batch_id, row_no, outcome, entity_id, dedupe_key, errors, data) values ($1,$2,$3,$4,$5,$6,$7)",
        [batchId, r.row, r.outcome, r.entityId ?? null, r.key ?? null, JSON.stringify(r.errors), JSON.stringify({ ...r.data, _changes: r.changes ?? undefined })]);
    }
    return { batchId, counts, results };
  });
}

async function history(entity: string, id: string, changes: Record<string, [unknown, unknown]>, source: string, batchId: string, actor: Actor | null) {
  for (const [field, [o, n]] of Object.entries(changes))
    await q("insert into change_history (entity, entity_id, field, old_value, new_value, source, batch_id, actor_user_id) values ($1,$2,$3,$4,$5,$6,$7,$8)",
      [entity, id, field, JSON.stringify(o ?? null), JSON.stringify(n ?? null), source, batchId, actor?.userId ?? null]);
}

async function write(kind: ImportKind, r: RowResult, batchId: string, source: string, actor: Actor | null): Promise<string> {
  const d = r.data as Rows[ImportKind] & Record<string, unknown>;
  const cols = columnsFor(kind, d);
  const prov = { source, source_id: (d.source_id as string) ?? null };
  const table = { airports: "mkt_airports", fbos: "fbos", operators: "organizations", aircraft: "aircraft_units", vehicles: "vehicle_classes" }[kind];
  if (r.outcome === "update" && r.entityId) {
    const keys = Object.keys(r.changes ?? {});
    if (keys.length) {
      const sets = keys.map((k, i) => `${k} = $${i + 2}`);
      const vals = keys.map((k) => (typeof cols[k] === "object" && cols[k] !== null ? JSON.stringify(cols[k]) : cols[k]));
      const extra = kind === "vehicles" ? "" : `, last_checked_at = now(), import_batch_id = '${batchId}'` + (kind === "airports" || kind === "fbos" || kind === "operators" || kind === "aircraft" ? ", updated_at = now()" : "");
      await q(`update ${table} set ${sets.join(", ")}${extra} where id = $1`, [r.entityId, ...vals]);
      await history(table, r.entityId, r.changes!, source, batchId, actor);
    }
    if (kind === "aircraft" && r.changes?.current_registration) {
      await q("update aircraft_registrations set valid_to = current_date where aircraft_id = $1 and valid_to is null", [r.entityId]);
      if (d.registration) await q("insert into aircraft_registrations (aircraft_id, registration, country, valid_from) values ($1,$2,$3,current_date)", [r.entityId, d.registration, d.registration_country ?? null]);
    }
    return r.entityId;
  }
  // insert
  let id: string;
  if (kind === "airports") {
    id = (await one<{ id: string }>(`insert into mkt_airports (icao, iata, local_code, name, city, region, country, lat, lon, tz, aliases, source, source_id, import_batch_id, last_checked_at)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,now()) returning id`,
      [cols.icao, cols.iata, cols.local_code, cols.name, cols.city, cols.region, cols.country, cols.lat, cols.lon, cols.tz, JSON.stringify(cols.aliases), prov.source, prov.source_id, batchId]))!.id;
  } else if (kind === "fbos") {
    const ap = await airportIdByCode(String(d.airport));
    id = (await one<{ id: string }>(`insert into fbos (airport_id, name, address, hours, phone, email, services, pickup_instructions, source, source_id, import_batch_id, last_checked_at)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,now()) returning id`,
      [ap, cols.name, cols.address, cols.hours, cols.phone, cols.email, JSON.stringify(cols.services), cols.pickup_instructions, prov.source, prov.source_id, batchId]))!.id;
  } else if (kind === "operators") {
    id = (await one<{ id: string }>(`insert into organizations (kind, legal_name, trade_name, jurisdiction_country, jurisdiction_region, registration_number, areas_served, status, approved_for_rfq, verification_status, source, source_id, import_batch_id, last_checked_at)
      values ($1,$2,$3,$4,$5,$6,$7,'pending_verification',false,$8,$9,$10,$11,now()) returning id`,
      [d.kind, cols.legal_name, cols.trade_name, cols.jurisdiction_country, cols.jurisdiction_region, cols.registration_number, JSON.stringify(cols.areas_served), cols.verification_status, prov.source, prov.source_id, batchId]))!.id;
    if (d.certificate_number) {
      await q(`insert into operator_certificates (org_id, authority, country, certificate_number, scope, verification_status, source, last_checked_at)
        values ($1,$2,$3,$4,$5,'unverified',$6,now()) on conflict do nothing`,
        [id, d.authority, d.certificate_country ?? d.jurisdiction_country, String(d.certificate_number).toUpperCase(), JSON.stringify(d.scope ?? []), source]);
    }
    for (const b of (d.bases as string[]) ?? []) { const ap = await airportIdByCode(b); if (ap) await q("insert into org_bases (org_id, airport_id) values ($1,$2) on conflict do nothing", [id, ap]); }
    if (d.quoting_email) await q("insert into org_contacts (org_id, purpose, name, email) values ($1,'quoting',$2,$3)", [id, d.quoting_name ?? "Quoting desk", d.quoting_email]);
  } else if (kind === "aircraft") {
    let model = await one<{ id: string }>("select id from aircraft_models where lower(manufacturer) = lower($1) and lower(model) = lower($2)", [d.manufacturer, d.model]);
    if (!model) model = await one<{ id: string }>("insert into aircraft_models (manufacturer, model, category, source) values ($1,$2,$3,$4) returning id", [d.manufacturer, d.model, String(d.category).toLowerCase(), source]);
    const op = d.operator_legal_name ? await one<{ id: string }>("select id from organizations where kind = 'operator' and lower(legal_name) = lower($1)", [d.operator_legal_name]) : null;
    id = (await one<{ id: string }>(`insert into aircraft_units (model_id, serial_number, current_registration, year, seats, luggage_cuft, amenities, operator_org_id, marketplace_status, source, source_id, import_batch_id, last_checked_at)
      values ($1,$2,$3,$4,$5,$6,$7,$8,'pending',$9,$10,$11,now()) returning id`,
      [model!.id, String(d.serial_number).toUpperCase(), cols.current_registration, cols.year, cols.seats, cols.luggage_cuft, JSON.stringify(cols.amenities), op?.id ?? null, prov.source, prov.source_id, batchId]))!.id;
    if (d.registration) await q("insert into aircraft_registrations (aircraft_id, registration, country, valid_from) values ($1,$2,$3,current_date)", [id, d.registration, d.registration_country ?? null]);
    if (op) await q("insert into aircraft_operator_history (aircraft_id, org_id, valid_from) values ($1,$2,current_date)", [id, op.id]);
  } else {
    const org = await one<{ id: string }>("select id from organizations where kind = 'chauffeur' and lower(legal_name) = lower($1)", [d.partner_legal_name]);
    id = (await one<{ id: string }>(`insert into vehicle_classes (org_id, class, name, passengers, luggage, inclusions, currency, transfer_minor, hourly_minor, min_hours)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
      [org!.id, d.class, d.name, cols.passengers, cols.luggage, JSON.stringify(cols.inclusions), cols.currency, cols.transfer_minor, cols.hourly_minor, cols.min_hours]))!.id;
  }
  await q("insert into change_history (entity, entity_id, field, old_value, new_value, source, batch_id, actor_user_id) values ($1,$2,'_created',null,$3,$4,$5,$6)",
    [table, id, JSON.stringify(cols), source, batchId, actor?.userId ?? null]);
  return id;
}

export const SAMPLE_ROSTER_CSV = `legal_name,trade_name,kind,jurisdiction_country,jurisdiction_region,authority,certificate_number,certificate_country,scope,bases,areas_served,quoting_name,quoting_email,source_id
Harborline Air Charter LLC (Fictional),Harborline,operator,US,CA,FAA Part 135,FICT135H,US,on_demand_passenger,KSNA|KVNY,US West,Quotes desk,quotes@harborline.example.test,roster-001
Sierra Vista Jet Services Inc (Fictional),Sierra Vista Jets,operator,US,NV,FAA Part 135,FICT135S,US,on_demand_passenger,KLAS,US West|Mexico,Charter sales,charter@sierravista.example.test,roster-002
Gateway Charter Brokers LLC (Fictional),Gateway,broker,US,TX,,,,,,US,Broker desk,desk@gateway.example.test,roster-003
`;
