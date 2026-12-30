// Floating fleets: operators whose aircraft are not tied to one home base and
// are offered from every departure airport. List set by EXJET on Dec 14 2026,
// to be completed by EXJET. Add a name here and every imported operator whose
// legal or trading name matches is treated as floating.
// Matching ignores case, punctuation and suffixes such as Inc or LLC.
//
// Floating fleets show one card per aircraft type, not one per tail. Where
// types are listed, only those types are shown for that operator; where the
// list is empty, one card is shown for each type found in the imported data.
// A slash groups variants into one card: "Challenger 300/350" shows a single
// card whether the operator flies a 300, a 350 or both.
export type FloatingFleet = { name: string; types: string[] };

export const FLOATING_FLEET_LIST: FloatingFleet[] = [
  { name: "VistaJet", types: ["Citation XLS", "Challenger 300/350", "Challenger 605/650", "Global Express/5000/6000"] },
  { name: "flyExclusive", types: [] },
  { name: "Wheels Up", types: ["Phenom 300", "Challenger 300"] },
  { name: "Baker Aviation", types: ["Challenger 300", "Citation X", "Global Express"] },
  { name: "Jet Excellence", types: [] },
  { name: "Hera Jet", types: [] },
  { name: "Charter Airlines", types: [] },
  { name: "Prime Jet", types: [] },
];
export const FLOATING_FLEETS = FLOATING_FLEET_LIST.map((f) => f.name);

const norm = (s: string) => s.toLowerCase().replace(/\b(inc|llc|l\.l\.c|corp|corporation|co|ltd|limited|company)\b\.?/g, "").replace(/[^a-z0-9]/g, "");
const KEYS = FLOATING_FLEETS.map(norm);

export function floatingFleetFor(name: string | null | undefined): FloatingFleet | null {
  if (!name) return null;
  const n = norm(name);
  const i = KEYS.findIndex((k) => k && (n === k || n.startsWith(k)));
  return i < 0 ? null : FLOATING_FLEET_LIST[i];
}

export function isFloatingOperator(name: string | null | undefined): boolean {
  return floatingFleetFor(name) !== null;
}

/** Splits "Challenger 300/350" or "Global Express / XRS / 6000" into full names. */
export function typeVariants(s: string): string[] {
  const parts = s.split("/").map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2) return parts;
  const head = parts[0].split(/\s+/);
  const prefix = head.length > 1 ? head.slice(0, -1).join(" ") : "";
  return [parts[0], ...parts.slice(1).map((p) => (/\s/.test(p) || !prefix ? p : `${prefix} ${p}`))];
}

/** Whether an aircraft type matches a configured type, ignoring case, spaces and the maker's name. Slash groups match on any variant. */
export function typeMatches(type: string, wanted: string): boolean {
  return typeVariants(type).some((tv) => typeVariants(wanted).some((wv) => {
    const t = norm(tv), w = norm(wv);
    return !!t && !!w && (t === w || t.endsWith(w) || w.endsWith(t));
  }));
}

/** The configured type a fleet aircraft falls under, or null when the operator lists types and none match. */
export function fleetTypeFor(fleet: FloatingFleet, names: string[]): string | null {
  if (!fleet.types.length) return names[names.length - 1] ?? null;
  return fleet.types.find((w) => names.some((n) => typeMatches(n, w))) ?? null;
}
