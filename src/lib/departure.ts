import type { Db } from "./db";
import { findAirport } from "./airports";
import { evaluate, type ModelInfo } from "./mkt/eligibility";
import { isApprovedType } from "./approved-types";
import { DEPARTURE_OPERATORS, DEPARTURE_TAILS } from "../content/departure-tails";

// Marketing names as charter marketplaces list them, mapped to the maker, the
// name EXJET shows and the category from src/lib/catalog.ts. The FAA model
// codes go through classifyModel instead; this table covers the names an
// operator types into a charter listing.
type TypeInfo = { manufacturer: string; type: string; category: string; family?: string; jet?: boolean };
const T = (manufacturer: string, type: string, category: string, family?: string): TypeInfo => ({ manufacturer, type, category, family });
const GLOBAL = "Bombardier Global", GIV = "Gulfstream GIV and newer", F2000 = "Dassault Falcon 2000", F900 = "Dassault Falcon 900";

const TABLE: [RegExp, TypeInfo][] = [
  [/^learjet 45xr$/i, T("Learjet", "Learjet 45XR", "light")],
  [/^learjet 45$/i, T("Learjet", "Learjet 45", "light")],
  [/^learjet 60$/i, T("Learjet", "Learjet 60", "midsize")],
  [/^learjet 75$/i, T("Learjet", "Learjet 75", "light")],
  [/^learjet 40(xr)?$/i, T("Learjet", "", "light")],
  [/^learjet 70$/i, T("Learjet", "Learjet 70", "light")],
  [/^learjet 60xr$/i, T("Learjet", "Learjet 60XR", "midsize")],
  [/^(pilatus )?pc-?24$/i, T("Pilatus", "Pilatus PC-24", "light")],
  [/^phenom 300$/i, T("Embraer", "Phenom 300", "light")],
  [/^praetor 500$/i, T("Embraer", "Praetor 500", "midsize")],
  [/^praetor 600$/i, T("Embraer", "Praetor 600", "super-midsize")],
  [/^citation cj3\+$/i, T("Cessna", "Citation CJ3+", "light")],
  [/^citation cj3$/i, T("Cessna", "Citation CJ3", "light")],
  [/^citation cj4( gen ?2)?$/i, T("Cessna", "Citation CJ4", "light")],
  [/^citation encore$/i, T("Cessna", "Citation Encore", "light")],
  [/^citation ii$/i, T("Cessna", "Citation II", "light")],
  [/^citation (iii|vii)$/i, T("Cessna", "Citation VII", "midsize")],
  [/^citation excel$/i, T("Cessna", "Citation Excel", "midsize")],
  [/^citation xls\+$/i, T("Cessna", "Citation XLS+", "midsize")],
  [/^citation xls$/i, T("Cessna", "Citation XLS", "midsize")],
  [/^citation sovereign$/i, T("Cessna", "Citation Sovereign", "super-midsize")],
  [/^citation x\+$/i, T("Cessna", "Citation X+", "super-midsize")],
  [/^citation x$/i, T("Cessna", "Citation X", "super-midsize")],
  [/^challenger 3(00|50|500)$/i, T("Bombardier", "", "super-midsize")],
  [/^challenger (601-3r|604|605|650)$/i, T("Bombardier", "", "heavy")],
  [/^challenger 8[05]0$/i, T("Bombardier", "", "vip")],
  [/^global (express|5000|6000|6500|7500|8000)$/i, T("Bombardier", "", "ultra-long-range", GLOBAL)],
  [/^falcon 2000/i, T("Dassault", "", "heavy", F2000)],
  [/^falcon 900/i, T("Dassault", "", "heavy", F900)],
  [/^falcon 50$/i, T("Dassault", "Falcon 50", "heavy")],
  [/^falcon 20/i, T("Dassault", "Falcon 20", "midsize")],
  [/^gulfstream g-?200$/i, T("Gulfstream", "Gulfstream G200", "super-midsize")],
  [/^gulfstream g-?iv$/i, T("Gulfstream", "Gulfstream GIV", "heavy", GIV)],
  [/^gulfstream g-?ivsp$/i, T("Gulfstream", "Gulfstream GIV-SP", "heavy", GIV)],
  [/^gulfstream g-?400$/i, T("Gulfstream", "Gulfstream G400", "heavy", GIV)],
  [/^gulfstream g-?450$/i, T("Gulfstream", "Gulfstream G450", "heavy", GIV)],
  [/^gulfstream g-?v$/i, T("Gulfstream", "Gulfstream GV", "ultra-long-range", GIV)],
  [/^gulfstream g-?550$/i, T("Gulfstream", "Gulfstream G550", "ultra-long-range", GIV)],
  [/^gulfstream g-?650er$/i, T("Gulfstream", "Gulfstream G650ER", "ultra-long-range", GIV)],
  [/^gulfstream g-?650$/i, T("Gulfstream", "Gulfstream G650", "ultra-long-range", GIV)],
  [/^hawker (750|800(xp|a)?|850xp|900xp)$/i, T("Hawker", "", "midsize")],
  [/^hawker 1000$/i, T("Hawker", "", "super-midsize")],
  [/^beechjet 400a$/i, T("Beechcraft", "Beechjet 400A", "light")],
  [/^(iai )?astra spx$/i, T("IAI", "Astra SPX", "midsize")],
  [/^westwind/i, T("IAI", "", "midsize")],
  [/^piaggio avanti/i, { ...T("Piaggio", "", "turboprop"), jet: false }],
];

/** Maker, display name and category for a listed type, or null when the name is not in the table. */
export function typeInfo(raw: string): TypeInfo | null {
  const s = raw.trim();
  const hit = TABLE.find(([re]) => re.test(s));
  if (!hit) return null;
  const t = hit[1];
  // Blank type means "show it as listed", with EASy and similar trim words removed.
  return { ...t, type: t.type || s.replace(/\s+EASy$/i, "") };
}

/** Same eligibility rule as the operator database: no jets older than 2000, except the listed families. */
export function departureEligibility(info: TypeInfo | null, year: number | null) {
  if (!info) return { eligible: false, reason: "Type not in the EXJET table" };
  if (!isApprovedType(info.type)) return { eligible: false, reason: "Not an EXJET approved type" };
  const model: ModelInfo = {
    kind: info.jet === false ? "turboprop_or_piston" : "jet", manufacturer: info.manufacturer, model: info.type,
    category: info.category as ModelInfo["category"], launchYear: null, family: info.family ?? null,
  };
  return evaluate(model, year);
}

/** Hours since the operator's calendar was updated: "< 1 h" is 0, "2 d" is 48, "> 1 w" is 169. Blank or "-" is unknown. */
export function calendarHours(label: string | null): number | null {
  if (!label) return null;
  const s = label.trim();
  if (/^<\s*1\s*h$/i.test(s)) return 0;
  if (/^>\s*1\s*w$/i.test(s)) return 169;
  const m = s.match(/^(\d+)\s*([hdw])$/i);
  if (!m) return null;
  return Number(m[1]) * ({ h: 1, d: 24, w: 168 } as Record<string, number>)[m[2].toLowerCase()];
}

export function calendarLabel(hours: number | null, synced: boolean) {
  if (hours == null) return synced ? "Calendar synced" : "Calendar not shared";
  const age = hours === 0 ? "under an hour ago" : hours > 168 ? "over a week ago" : hours < 24 ? `${hours} h ago` : `${Math.round(hours / 24)} d ago`;
  return `${synced ? "Synced" : "Updated"} ${age}`;
}

function slugify(s: string) {
  return s.toLowerCase().replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const KEY = "departure_tails_kdal_v1";

/** Seeds the sample KDAL departure tails once per database. Staging and local only; see db.ts. */
export async function seedDepartureTails(db: Db) {
  const done = await db.query("select 1 from app_meta where key = $1", [KEY]);
  if (done.length) return;
  const opIds = new Map<number, string>();
  for (const o of DEPARTURE_OPERATORS) {
    const first = DEPARTURE_TAILS.find((r) => r[0] === o.n);
    const audits = DEPARTURE_TAILS.filter((r) => r[0] === o.n).map((r) => r[5]);
    const audit = audits.includes("W") ? "Wingman" : audits.includes("R") ? "Registered" : null;
    const [row] = await db.query<{ id: string }>(
      "insert into operators (name, base_icao, safety_audit, floating_fleet, fleet_rule, sample) values ($1,$2,$3,$4,$5,true) returning id",
      [`Sample Operator ${String(o.n).padStart(2, "0")}`, first?.[2] ?? null, audit, !!o.fleet, o.fleet ?? null],
    );
    opIds.set(o.n, row.id);
  }
  for (const [i, [op, raw, base, pax, year, , synced, cal]] of DEPARTURE_TAILS.entries()) {
    const info = typeInfo(raw);
    const ok = departureEligibility(info, year);
    const type = info?.type ?? raw;
    const maker = info?.manufacturer ?? "Unknown";
    const ap = findAirport(base);
    await db.query(
      `insert into aircraft (slug, type, manufacturer, category, year, seats, seats_confirmed, base_icao, base_city, description, operator_id, sample, active, calendar_synced, calendar_age_hours, calendar_label)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true,$12,$13,$14,$15)`,
      [
        `${slugify(type)}-${base.toLowerCase()}-d${i + 1}`, type, maker, info?.category ?? "unknown", year, pax ?? 0, pax != null,
        base, ap?.city ?? null,
        `Sample listing. A ${year ? `${year} ` : ""}${maker} ${type} based at ${base}${pax ? `, seating up to ${pax}` : ""}. The operator confirms the tail, photos and cabin details with your quote.${ok.eligible ? "" : ` Not offered: ${ok.reason}.`}`,
        opIds.get(op), ok.eligible, !!synced, calendarHours(cal), cal,
      ],
    );
  }
  await db.query("insert into app_meta (key, value) values ($1, now()::text) on conflict (key) do nothing", [KEY]);
}
