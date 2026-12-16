/** One line for a leg's bags, as on an airline e-ticket: "4 carry on, 3 checked (1 golf bags, 1 ski gear)". */
export function bagsLine(l: { carryOn?: number; checked?: number; oversize?: string } | null | undefined): string {
  if (!l) return "To confirm";
  const parts = [];
  if (l.carryOn) parts.push(`${l.carryOn} carry on`);
  if (l.checked) parts.push(`${l.checked} checked${l.oversize ? ` (incl. ${l.oversize})` : ""}`);
  return parts.join(", ") || "No bags";
}
