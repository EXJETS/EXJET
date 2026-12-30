// Operator, aircraft and contact roster import.
//
// Two layouts map to the same records:
// - "faa_part135": the FAA Part 135 operator fleet list (CFR, CHDO, DSGN, Name,
//   Aircraft M/M/S, Registration No., Serial No.), XLSX or CSV.
// - "fleet_roster": EXJET's own roster CSV with operators, tails, emails and
//   phone numbers.
//
// Rules: dry run first; every row gets an outcome; duplicates are detected in
// the file and against the database; rejected rows carry reasons; reimporting
// the same file changes nothing. Aircraft are matched by model and serial
// number, never by registration alone, because a registration can change.
// Being on the FAA list never approves an operator for live RFQs and an
// imported contact is never treated as verified.
import { z } from "zod";
import { q, one, tx } from "../db";
import { parseCsv } from "../importer";
import { sha256 } from "../security";
import { classifyModel, evaluate, type EligibilityRule, type ModelInfo } from "./eligibility";
import { eligibilityRule } from "./rules";
import type { Actor } from "./core";
import { readXlsx, rowsToObjects } from "./xlsx";

export type FleetKind = "faa_part135" | "fleet_roster";
export const FLEET_KINDS: FleetKind[] = ["faa_part135", "fleet_roster"];
export const FAA_SOURCE = "FAA Part 135 list, as uploaded Dec 12 2026";

type Outcome = "insert" | "update" | "unchanged" | "duplicate_in_file" | "rejected";
export type FleetRowResult = {
  row: number;
  outcome: Outcome;
  errors: string[];
  notes: string[];
  operatorKey?: string;
  aircraftKey?: string;
  contactKey?: string;
  operator?: "insert" | "update" | "unchanged";
  aircraft?: "insert" | "update" | "unchanged" | "listing_added" | "none";
  contact?: "insert" | "update" | "unchanged" | "none";
  eligibility?: { eligible: boolean; basis: string; reason: string };
  data: Record<string, unknown>;
};

type Norm = {
  operator: { authority: string; country: string; certificate: string; legalName: string; scope: string[]; office?: string; kind: "operator" | "broker" };
  aircraft?: { mms: string; serial: string; serialRaw: string; registration?: string; year?: number; seats?: number };
  contact?: { name: string; title?: string; email?: string; phone?: string; purpose: string; quoteDesk: boolean };
};

const blank = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : v);
const str = z.preprocess((v) => (blank(v) === undefined ? undefined : String(v).trim()), z.string().min(1).optional());
export const normSerial = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const normReg = (s: string) => s.toUpperCase().replace(/[^A-Z0-9-]/g, "");

const faaRow = z.object({
  CFR: z.preprocess((v) => String(v ?? "").trim(), z.string().regex(/^(135|121\/135|135\/121|121)$/, "CFR must be 135 or 121/135")),
  CHDO: str,
  DSGN: z.preprocess((v) => String(v ?? "").trim().toUpperCase(), z.string().regex(/^[A-Z0-9]{3,5}$/, "DSGN (certificate designator) is missing or malformed")),
  Name: z.preprocess((v) => String(v ?? "").trim(), z.string().min(2, "Name is missing")),
  "Aircraft M/M/S": str,
  "Registration No.": str,
  "Serial No.": str,
});

const rosterRow = z.object({
  operator_legal_name: z.preprocess((v) => String(v ?? "").trim(), z.string().min(2, "operator_legal_name is required")),
  kind: z.preprocess((v) => String(v ?? "operator").trim().toLowerCase() || "operator", z.enum(["operator", "broker"])),
  authority: str, certificate_number: str,
  country: z.preprocess((v) => String(v ?? "").trim().toUpperCase(), z.string().regex(/^[A-Z]{2}$/, "country must be a 2 letter ISO code")),
  aircraft_model: str, serial_number: str, registration: str,
  year: z.preprocess(blank, z.coerce.number().int().min(1960).max(2035).optional()),
  seats: z.preprocess(blank, z.coerce.number().int().min(1).max(400).optional()),
  contact_name: str, contact_title: str,
  contact_email: z.preprocess(blank, z.email("contact_email must be valid").optional()),
  contact_phone: z.preprocess((v) => (blank(v) === undefined ? undefined : String(v).trim()), z.string().regex(/^\+?[0-9 ()./-]{7,20}$/, "contact_phone must be a phone number").optional()),
  contact_purpose: z.preprocess((v) => String(v ?? "charter_desk").trim().toLowerCase() || "charter_desk", z.enum(["charter_desk", "quoting", "dispatch", "finance", "general"])),
  quote_desk: z.preprocess((v) => ["yes", "true", "1", "y"].includes(String(v ?? "").trim().toLowerCase()), z.boolean()),
});

function normalize(kind: FleetKind, raw: Record<string, unknown>): { ok: true; n: Norm } | { ok: false; errors: string[] } {
  const isEmpty = Object.values(raw).every((v) => blank(v) === undefined);
  if (isEmpty) return { ok: false, errors: ["empty row"] };
  if (kind === "faa_part135") {
    const p = faaRow.safeParse(raw);
    if (!p.success) return { ok: false, errors: p.error.issues.map((i) => `${String(i.path[0] ?? "row")}: ${i.message}`) };
    const r = p.data;
    const errors: string[] = [];
    if (!r["Aircraft M/M/S"]) errors.push("Aircraft M/M/S is missing");
    if (!r["Serial No."]) errors.push("Serial No. is missing (registration alone is not used to identify an aircraft)");
    if (errors.length) return { ok: false, errors };
    const scope = r.CFR.includes("121") ? ["part_135", "part_121"] : ["part_135"];
    return { ok: true, n: {
      operator: { authority: "FAA Part 135", country: "US", certificate: r.DSGN, legalName: r.Name, scope, office: r.CHDO, kind: "operator" },
      aircraft: { mms: r["Aircraft M/M/S"]!, serial: normSerial(r["Serial No."]!), serialRaw: r["Serial No."]!, registration: r["Registration No."] ? normReg(r["Registration No."]) : undefined },
    } };
  }
  const p = rosterRow.safeParse(raw);
  if (!p.success) return { ok: false, errors: p.error.issues.map((i) => `${String(i.path[0] ?? "row")}: ${i.message}`) };
  const r = p.data;
  const errors: string[] = [];
  if (r.certificate_number && !r.authority) errors.push("authority is required with certificate_number");
  if (r.kind === "broker" && r.certificate_number) errors.push("a broker row cannot carry carrier authority; import the operating carrier as an operator");
  if ((r.serial_number && !r.aircraft_model) || (r.aircraft_model && !r.serial_number)) errors.push("aircraft needs both aircraft_model and serial_number");
  if (r.registration && !r.serial_number) errors.push("registration alone is not used to identify an aircraft; add serial_number");
  if ((r.contact_email || r.contact_phone) && !r.contact_name) errors.push("contact_name is required with a contact email or phone");
  if (r.contact_name && !r.contact_email && !r.contact_phone) errors.push("a contact needs an email or a phone number");
  if (r.quote_desk && !r.contact_email) errors.push("the quote desk contact needs an email");
  if (errors.length) return { ok: false, errors };
  return { ok: true, n: {
    operator: { authority: r.authority ?? "", country: r.country, certificate: (r.certificate_number ?? "").toUpperCase(), legalName: r.operator_legal_name, scope: r.authority ? ["on_demand_passenger"] : [], kind: r.kind },
    aircraft: r.serial_number ? { mms: r.aircraft_model!, serial: normSerial(r.serial_number), serialRaw: r.serial_number, registration: r.registration ? normReg(r.registration) : undefined, year: r.year, seats: r.seats } : undefined,
    contact: r.contact_name ? { name: r.contact_name, title: r.contact_title, email: r.contact_email?.toLowerCase(), phone: r.contact_phone, purpose: r.contact_purpose, quoteDesk: r.quote_desk } : undefined,
  } };
}

const opKey = (o: Norm["operator"]) => (o.certificate ? `cert:${o.country}:${o.authority.toLowerCase()}:${o.certificate}` : `name:${o.kind}:${o.legalName.toLowerCase()}:${o.country}`);

/** Parse an uploaded file (XLSX bytes or CSV text) into row objects. */
export function parseFleetFile(input: Uint8Array | string): Record<string, unknown>[] {
  if (typeof input !== "string") {
    const isZip = input[0] === 0x50 && input[1] === 0x4b;
    if (isZip) return rowsToObjects(readXlsx(input).rows);
    input = new TextDecoder().decode(input);
  }
  return parseCsv(input.trim());
}

type ModelCache = Map<string, { id: string; info: ModelInfo }>;

async function modelFor(mms: string, source: string, cache: ModelCache, write: boolean): Promise<{ id: string | null; info: ModelInfo }> {
  const code = mms.trim().toUpperCase();
  const hit = cache.get(code);
  if (hit) return hit;
  const info = classifyModel(code);
  const byCode = await one<{ model_id: string }>("select model_id from aircraft_model_codes where code = $1", [code]);
  if (byCode) { const v = { id: byCode.model_id, info }; cache.set(code, v); return v; }
  const existing = await one<{ id: string }>("select id from aircraft_models where lower(manufacturer) = lower($1) and lower(model) = lower($2)", [info.manufacturer, info.model]);
  if (!write) return { id: existing?.id ?? null, info };
  let id = existing?.id;
  if (!id) {
    id = (await one<{ id: string }>(
      "insert into aircraft_models (manufacturer, model, category, family, launch_year, kind, source, verification_status) values ($1,$2,$3,$4,$5,$6,$7,'unverified') returning id",
      [info.manufacturer, info.model, info.category, info.family, info.launchYear, info.kind, "EXJET reference table (needs review)"]))!.id;
  }
  await q("insert into aircraft_model_codes (code, model_id, source) values ($1,$2,$3) on conflict (code) do nothing", [code, id, source]);
  const v = { id, info };
  cache.set(code, v);
  return v;
}

export type FleetImportResult = {
  batchId: string;
  dryRun: boolean;
  counts: Record<string, number>;
  operators: { insert: number; update: number; unchanged: number };
  aircraft: { insert: number; update: number; unchanged: number; listing_added: number; eligible: number; ineligible: number; byKind: Record<string, number>; eligibleByBasis: Record<string, number> };
  contacts: { insert: number; update: number; unchanged: number };
  results: FleetRowResult[];
};

/**
 * Validate, dedupe and (unless dryRun) write a roster. A dry run writes only
 * the batch record and its row report, never operators, aircraft or contacts.
 */
export async function runFleetImport(opts: { kind: FleetKind; input: Uint8Array | string; dryRun: boolean; source?: string; fileName?: string; actor?: Actor | null; checkedAt?: Date; rule?: EligibilityRule }): Promise<FleetImportResult> {
  const source = opts.source ?? (opts.kind === "faa_part135" ? FAA_SOURCE : "EXJET roster import");
  const raw = parseFleetFile(opts.input);
  const rule = opts.rule ?? (await eligibilityRule());
  const checkedAt = (opts.checkedAt ?? new Date()).toISOString();
  const hash = sha256(typeof opts.input === "string" ? opts.input : Buffer.from(opts.input).toString("base64"));

  return tx(async () => {
    const batchId = (await one<{ id: string }>(
      "insert into import_batches (kind, file_name, sha256, source, dry_run, status, counts, created_by) values ($1,$2,$3,$4,$5,'previewed','{}',$6) returning id",
      [opts.kind, opts.fileName ?? null, hash, source, opts.dryRun, opts.actor?.userId ?? null]))!.id;

    const results: FleetRowResult[] = [];
    const ops = new Map<string, { id: string | null; row: number; state: "insert" | "update" | "unchanged" }>();
    const acSeen = new Map<string, number>();
    const acKeys = new Set<string>();
    const regSeen = new Map<string, { row: number; key: string }>();
    const contactSeen = new Map<string, number>();
    const models: ModelCache = new Map();
    const summary = {
      operators: { insert: 0, update: 0, unchanged: 0 },
      aircraft: { insert: 0, update: 0, unchanged: 0, listing_added: 0, eligible: 0, ineligible: 0, byKind: {} as Record<string, number>, eligibleByBasis: {} as Record<string, number> },
      contacts: { insert: 0, update: 0, unchanged: 0 },
    };

    for (const [i, r] of raw.entries()) {
      const row = i + 2;
      const res: FleetRowResult = { row, outcome: "unchanged", errors: [], notes: [], data: r };
      const n = normalize(opts.kind, r);
      if (!n.ok) { res.outcome = "rejected"; res.errors = n.errors; results.push(res); continue; }
      const { operator, aircraft, contact } = n.n;

      // Operator: one record per certificate (or legal name for brokers without one).
      const ok = opKey(operator);
      res.operatorKey = ok;
      let op = ops.get(ok);
      if (!op) {
        const existing = operator.certificate
          ? await one<{ org_id: string }>("select org_id from operator_certificates where country = $1 and lower(authority) = lower($2) and upper(certificate_number) = $3", [operator.country, operator.authority, operator.certificate])
          : await one<{ org_id: string }>("select id as org_id from organizations where kind = $1 and lower(legal_name) = lower($2) and coalesce(jurisdiction_country,'') = $3", [operator.kind, operator.legalName, operator.country]);
        let state: "insert" | "update" | "unchanged" = existing ? "unchanged" : "insert";
        let id = existing?.org_id ?? null;
        if (existing) {
          const o = (await one<{ legal_name: string }>("select legal_name from organizations where id = $1", [existing.org_id]))!;
          if (o.legal_name !== operator.legalName) {
            state = "update";
            if (!opts.dryRun) {
              await q("update organizations set legal_name = $2, last_checked_at = $3, updated_at = now(), import_batch_id = $4 where id = $1", [id, operator.legalName, checkedAt, batchId]);
              await history("organizations", id!, { legal_name: [o.legal_name, operator.legalName] }, source, batchId, opts.actor ?? null);
            }
          } else if (!opts.dryRun) await q("update organizations set last_checked_at = $2 where id = $1", [id, checkedAt]);
        } else if (!opts.dryRun) {
          id = (await one<{ id: string }>(
            `insert into organizations (kind, legal_name, jurisdiction_country, status, approved_for_rfq, verification_status, source, source_id, import_batch_id, last_checked_at, authority_note)
             values ($1,$2,$3,'pending_verification',false,'unverified',$4,$5,$6,$7,$8)
             on conflict (kind, lower(legal_name), coalesce(jurisdiction_country,'')) do update set last_checked_at = excluded.last_checked_at returning id`,
            [operator.kind, operator.legalName, operator.country, source, operator.certificate || null, batchId, checkedAt, operator.office ? `Certificate holding district office ${operator.office}` : null]))!.id;
          if (operator.certificate) {
            await q(`insert into operator_certificates (org_id, authority, country, certificate_number, scope, verification_status, evidence_note, source, last_checked_at)
                     values ($1,$2,$3,$4,$5,'unverified',$6,$7,$8) on conflict (country, authority, certificate_number) do nothing`,
              [id, operator.authority, operator.country, operator.certificate, JSON.stringify(operator.scope), operator.office ? `CHDO ${operator.office}; listed on ${source}` : `Listed on ${source}`, source, checkedAt]);
          }
          await history("organizations", id!, { _created: [null, { legal_name: operator.legalName, certificate: operator.certificate }] }, source, batchId, opts.actor ?? null);
        }
        op = { id, row, state };
        ops.set(ok, op);
        summary.operators[state]++;
      }
      res.operator = op.row === row ? op.state : "unchanged";

      // Aircraft: identity is model + serial. Registration is history.
      if (aircraft) {
        const m = await modelFor(aircraft.mms, source, models, !opts.dryRun);
        const ak = `ac:${m.info.manufacturer.toLowerCase()}:${m.info.model.toLowerCase()}:${aircraft.serial}`;
        res.aircraftKey = ak;
        summary.aircraft.byKind[m.info.kind] = (summary.aircraft.byKind[m.info.kind] ?? 0) + 1;
        const el = evaluate(m.info, aircraft.year ?? null, rule);
        res.eligibility = { eligible: el.eligible, basis: el.basis, reason: el.reason };
        const prevRow = acSeen.get(`${ak}|${ok}`);
        if (prevRow) { res.outcome = "duplicate_in_file"; res.errors.push(`same aircraft and operator as row ${prevRow}`); results.push(res); continue; }
        if (aircraft.registration) {
          const prevReg = regSeen.get(aircraft.registration);
          if (prevReg && prevReg.key !== ak) {
            res.outcome = "rejected";
            res.errors.push(`registration ${aircraft.registration} is also listed on row ${prevReg.row} for a different aircraft (model or serial differs); review before importing`);
            results.push(res); continue;
          }
          regSeen.set(aircraft.registration, { row, key: ak });
        }
        const isNewInFile = !acKeys.has(ak);
        acKeys.add(ak);
        acSeen.set(`${ak}|${ok}`, row);
        const existing = m.id ? await one<{ id: string; current_registration: string | null; year: number | null; seats: number | null; eligibility_status: string; eligibility_reason: string | null }>(
          "select id, current_registration, year, seats, eligibility_status, eligibility_reason from aircraft_units where model_id = $1 and serial_number = $2", [m.id, aircraft.serial]) : null;
        const elStatus = el.eligible ? "eligible" : "ineligible";
        if (!isNewInFile) {
          // Same aircraft listed under another operator's certificate in this file.
          res.notes.push("aircraft also listed under another operator's certificate");
          const unit = m.id ? await one<{ id: string }>("select id from aircraft_units where model_id = $1 and serial_number = $2", [m.id, aircraft.serial]) : null;
          const listed = unit && op.id ? await one("select 1 from aircraft_operator_history where aircraft_id = $1 and org_id = $2 and valid_to is null", [unit.id, op.id]) : null;
          if (listed) { res.aircraft = "unchanged"; summary.aircraft.unchanged++; }
          else {
            res.aircraft = "listing_added"; summary.aircraft.listing_added++;
            if (!opts.dryRun && unit && op.id) await addListing(unit.id, op.id, checkedAt);
          }
        } else if (!existing) {
          {
            res.aircraft = "insert"; summary.aircraft.insert++;
            if (el.eligible) summary.aircraft.eligible++; else summary.aircraft.ineligible++;
            summary.aircraft.eligibleByBasis[el.basis] = (summary.aircraft.eligibleByBasis[el.basis] ?? 0) + 1;
            if (!opts.dryRun) {
              const id = (await one<{ id: string }>(
                `insert into aircraft_units (model_id, serial_number, current_registration, year, seats, operator_org_id, marketplace_status, source, source_id, source_model_code, import_batch_id, last_checked_at, eligibility_status, eligibility_basis, eligibility_reason, eligibility_checked_at)
                 values ($1,$2,$3,$4,$5,$6,'pending',$7,$8,$9,$10,$11,$12,$13,$14,$11) returning id`,
                [m.id, aircraft.serial, aircraft.registration ?? null, aircraft.year ?? null, aircraft.seats ?? null, op.id, source, aircraft.serialRaw, aircraft.mms.toUpperCase(), batchId, checkedAt, elStatus, el.basis, el.reason]))!.id;
              if (aircraft.registration) await q("insert into aircraft_registrations (aircraft_id, registration, country, valid_from) values ($1,$2,$3,$4::date)", [id, aircraft.registration, operator.country, checkedAt]);
              if (op.id) await addListing(id, op.id, checkedAt);
              await history("aircraft_units", id, { _created: [null, { model: m.info.model, serial: aircraft.serial, registration: aircraft.registration ?? null }] }, source, batchId, opts.actor ?? null);
            }
          }
        } else {
          const changes: Record<string, [unknown, unknown]> = {};
          if (aircraft.registration && existing.current_registration !== aircraft.registration) changes.current_registration = [existing.current_registration, aircraft.registration];
          if (aircraft.year && existing.year !== aircraft.year) changes.year = [existing.year, aircraft.year];
          if (aircraft.seats && existing.seats !== aircraft.seats) changes.seats = [existing.seats, aircraft.seats];
          if (existing.eligibility_status !== elStatus || existing.eligibility_reason !== el.reason) changes.eligibility_status = [existing.eligibility_status, elStatus];
          res.aircraft = Object.keys(changes).length ? "update" : "unchanged";
          summary.aircraft[res.aircraft]++;
          if (!opts.dryRun) {
            if (Object.keys(changes).length) {
              await q(`update aircraft_units set current_registration = coalesce($2, current_registration), year = coalesce($3, year), seats = coalesce($4, seats),
                       eligibility_status = $5, eligibility_basis = $6, eligibility_reason = $7, eligibility_checked_at = $8, import_batch_id = $9, updated_at = now(), last_checked_at = $8 where id = $1`,
                [existing.id, aircraft.registration ?? null, aircraft.year ?? null, aircraft.seats ?? null, elStatus, el.basis, el.reason, checkedAt, batchId]);
              if (changes.current_registration) {
                await q("update aircraft_registrations set valid_to = $2::date where aircraft_id = $1 and valid_to is null", [existing.id, checkedAt]);
                await q("insert into aircraft_registrations (aircraft_id, registration, country, valid_from) values ($1,$2,$3,$4::date)", [existing.id, aircraft.registration, operator.country, checkedAt]);
              }
              await history("aircraft_units", existing.id, changes, source, batchId, opts.actor ?? null);
            } else await q("update aircraft_units set last_checked_at = $2 where id = $1", [existing.id, checkedAt]);
            if (op.id) await addListing(existing.id, op.id, checkedAt);
          }
        }
      } else res.aircraft = "none";

      // Contacts: private to EXJET staff; never verified by import.
      if (contact) {
        const ck = `${ok}|${contact.email ?? contact.phone}`;
        res.contactKey = ck;
        if (contactSeen.has(ck)) { res.contact = "unchanged"; res.notes.push(`contact already on row ${contactSeen.get(ck)}`); }
        else {
          contactSeen.set(ck, row);
          const existing = op.id ? await one<{ id: string; name: string; title: string | null; phone: string | null; purpose: string; is_quote_desk: boolean }>(
            contact.email ? "select id, name, title, phone, purpose, is_quote_desk from org_contacts where org_id = $1 and lower(email) = $2" : "select id, name, title, phone, purpose, is_quote_desk from org_contacts where org_id = $1 and email is null and phone = $2",
            [op.id, contact.email ?? contact.phone]) : null;
          if (!existing) {
            res.contact = "insert"; summary.contacts.insert++;
            if (!opts.dryRun && op.id) {
              const hasDesk = contact.quoteDesk ? await one("select 1 from org_contacts where org_id = $1 and is_quote_desk", [op.id]) : null;
              if (hasDesk) res.notes.push("operator already has a designated quote desk; this contact was added without the designation");
              await q(`insert into org_contacts (org_id, purpose, name, title, email, phone, is_quote_desk, verification_status, source, last_checked_at)
                       values ($1,$2,$3,$4,$5,$6,$7,'unverified',$8,$9)`,
                [op.id, contact.purpose, contact.name, contact.title ?? null, contact.email ?? null, contact.phone ?? null, contact.quoteDesk && !hasDesk, source, checkedAt]);
            }
          } else {
            const changes: Record<string, [unknown, unknown]> = {};
            if (existing.name !== contact.name) changes.name = [existing.name, contact.name];
            if ((existing.title ?? undefined) !== contact.title && contact.title) changes.title = [existing.title, contact.title];
            if (contact.phone && existing.phone !== contact.phone) changes.phone = [existing.phone, contact.phone];
            res.contact = Object.keys(changes).length ? "update" : "unchanged";
            summary.contacts[res.contact]++;
            if (!opts.dryRun && Object.keys(changes).length) {
              // A changed phone number goes back to unverified.
              await q("update org_contacts set name = $2, title = coalesce($3,title), phone = coalesce($4,phone), last_checked_at = $5, verification_status = case when $6 then 'unverified' else verification_status end where id = $1",
                [existing.id, contact.name, contact.title ?? null, contact.phone ?? null, checkedAt, !!changes.phone]);
              await history("org_contacts", existing.id, changes, source, batchId, opts.actor ?? null);
            }
          }
        }
      } else res.contact = "none";

      const parts = [res.operator === "insert" && op.row === row ? "insert" : res.operator, res.aircraft, res.contact];
      res.outcome = parts.includes("insert") || parts.includes("listing_added") ? "insert" : parts.includes("update") ? "update" : "unchanged";
      results.push(res);
    }

    const counts = results.reduce<Record<string, number>>((acc, r) => { acc[r.outcome] = (acc[r.outcome] ?? 0) + 1; return acc; }, {});
    for (const r of results) {
      if (r.outcome === "rejected" || r.outcome === "duplicate_in_file" || r.outcome === "insert" || r.outcome === "update" || r.row <= 1000) {
        await q("insert into import_rows (batch_id, row_no, outcome, dedupe_key, errors, data) values ($1,$2,$3,$4,$5,$6)",
          [batchId, r.row, r.outcome, r.aircraftKey ?? r.operatorKey ?? null, JSON.stringify(r.errors), JSON.stringify({ ...r.data, _notes: r.notes, _eligibility: r.eligibility })]);
      }
    }
    await q("update import_batches set status = $2, counts = $3 where id = $1", [batchId, opts.dryRun ? "previewed" : "applied", JSON.stringify({ ...counts, ...summary })]);
    return { batchId, dryRun: opts.dryRun, counts, ...summary, results };
  });
}

async function addListing(aircraftId: string, orgId: string, checkedAt: string) {
  const has = await one("select 1 from aircraft_operator_history where aircraft_id = $1 and org_id = $2 and valid_to is null", [aircraftId, orgId]);
  if (!has) await q("insert into aircraft_operator_history (aircraft_id, org_id, valid_from) values ($1,$2,$3::date)", [aircraftId, orgId, checkedAt]);
}

async function history(entity: string, id: string, changes: Record<string, [unknown, unknown]>, source: string, batchId: string, actor: Actor | null) {
  for (const [field, [o, n]] of Object.entries(changes))
    await q("insert into change_history (entity, entity_id, field, old_value, new_value, source, batch_id, actor_user_id) values ($1,$2,$3,$4,$5,$6,$7,$8)",
      [entity, id, field, JSON.stringify(o ?? null), JSON.stringify(n ?? null), source, batchId, actor?.userId ?? null]);
}

/** Recompute eligibility for every aircraft after the rule changes. */
export async function reapplyEligibility(rule?: EligibilityRule) {
  const r = rule ?? (await eligibilityRule());
  const rows = await q<{ id: string; year: number | null; code: string | null; manufacturer: string; model: string }>(
    "select u.id, u.year, u.source_model_code as code, m.manufacturer, m.model from aircraft_units u join aircraft_models m on m.id = u.model_id");
  let eligible = 0;
  for (const u of rows) {
    const info = u.code ? classifyModel(u.code) : classifyModel(`${u.manufacturer} ${u.model}`);
    const el = evaluate(info, u.year, r);
    if (el.eligible) eligible++;
    await q("update aircraft_units set eligibility_status = $2, eligibility_basis = $3, eligibility_reason = $4, eligibility_checked_at = now() where id = $1", [u.id, el.eligible ? "eligible" : "ineligible", el.basis, el.reason]);
  }
  return { total: rows.length, eligible };
}

/** Fictional sample roster for demos and tests: operators, tails, emails and phone numbers. */
export const SAMPLE_FLEET_ROSTER_CSV = `operator_legal_name,kind,authority,certificate_number,country,aircraft_model,serial_number,registration,year,seats,contact_name,contact_title,contact_email,contact_phone,contact_purpose,quote_desk
Harborline Air Charter LLC (Fictional),operator,FAA Part 135,FICT135H,US,BD-100-1A10,FICT-H1001,N0HB01,2019,9,Dana Example,Charter sales lead,quotes@harborline.example.test,+1 555 010 1001,charter_desk,yes
Harborline Air Charter LLC (Fictional),operator,FAA Part 135,FICT135H,US,CE-560-560XLS+,FICT-H5602,N0HB02,2012,8,Rory Example,Dispatch,dispatch@harborline.example.test,+1 555 010 1002,dispatch,no
Harborline Air Charter LLC (Fictional),operator,FAA Part 135,FICT135H,US,LR-35-A,FICT-H0353,N0HB03,1981,7,,,,,,
Sierra Vista Jet Services Inc (Fictional),operator,FAA Part 135,FICT135S,US,G-IV,FICT-S1204,N0SV04,1994,13,Avery Example,Charter desk,charter@sierravista.example.test,+1 555 010 2001,charter_desk,yes
Sierra Vista Jet Services Inc (Fictional),operator,FAA Part 135,FICT135S,US,DASSAULT-FALCON-900EX,FICT-S0905,N0SV05,1998,12,,,,,,
Sierra Vista Jet Services Inc (Fictional),operator,FAA Part 135,FICT135S,US,HAWKER-800XP-800XP,FICT-S8006,N0SV06,,8,,,,,,
Gateway Charter Brokers LLC (Fictional),broker,,,US,,,,,,Jordan Example,Broker desk,desk@gateway.example.test,+1 555 010 3001,charter_desk,no
`;
