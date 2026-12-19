/** One line for a leg's bags, as on an airline e-ticket: "4 carry on, 3 checked (1 golf bags, 1 ski gear)". */
export function bagsLine(l: { carryOn?: number; checked?: number; oversize?: string } | null | undefined): string {
  if (!l) return "To confirm";
  const parts = [];
  if (l.carryOn) parts.push(`${l.carryOn} carry on`);
  if (l.checked) parts.push(`${l.checked} checked${l.oversize ? ` (incl. ${l.oversize})` : ""}`);
  return parts.join(", ") || "No bags";
}

// Bags for the whole group, picked in the search panel and carried in the URL as
// "carry.checked.ski.golf.oversize" (or "none"). Keys match the booking request.
export const BAG_KEYS = ["Carry on", "Checked", "Ski gear", "Golf bags", "Oversize"] as const;
export type Bags = Record<string, number>;

const ENCODED = /^(none|\d{1,2}(\.\d{1,2}){4})$/;

export function cleanBags(s: string) { return ENCODED.test(s) ? s : ""; }

// null when the URL carries no bag choice; {} for "No bags".
export function parseBags(s: string | undefined | null): Bags | null {
  if (!s || !ENCODED.test(s)) return null;
  if (s === "none") return {};
  const n = s.split(".").map((x) => Math.min(40, Math.max(0, parseInt(x, 10) || 0)));
  const out: Bags = {};
  BAG_KEYS.forEach((k, i) => { if (n[i]) out[k] = n[i]; });
  return out;
}

export function encodeBags(b: Bags) {
  const n = BAG_KEYS.map((k) => Math.min(40, Math.max(0, b[k] ?? 0)));
  return n.every((x) => !x) ? "none" : n.join(".");
}

const SHORT: Record<string, [string, string]> = {
  "Carry on": ["carry on", "carry on"], Checked: ["checked", "checked"], "Ski gear": ["ski bag", "ski bags"],
  "Golf bags": ["golf bag", "golf bags"], Oversize: ["oversize item", "oversize items"],
};
export function bagsText(b: Bags | null) {
  if (!b) return "";
  const parts = BAG_KEYS.filter((k) => b[k]).map((k) => `${b[k]} ${SHORT[k][b[k] === 1 ? 0 : 1]}`);
  return parts.length ? parts.join(", ") : "No bags";
}
export const bagTotal = (b: Bags | null) => (b ? Object.values(b).reduce((a, n) => a + (n || 0), 0) : 0);
