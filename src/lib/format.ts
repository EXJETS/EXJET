export function money(cents: number | string | null | undefined) {
  if (cents === null || cents === undefined) return "";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(cents) / 100);
}
export function dateShort(d: string | Date | null | undefined) {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d.length === 10 ? d + "T12:00:00" : d) : d;
  // One date format across the site: "Thu, Dec 24, 2026".
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
export function dateTime(d: string | Date | null | undefined) {
  if (!d) return "";
  // "Thu, Dec 24, 1:18 PM CT": the same day format, then a 12 hour time.
  return new Date(d).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" }) + " CT";
}
export const TRIP_TYPES = { one_way: "One way", round_trip: "Round trip", multi_leg: "Multi leg" } as const;
export const RFQ_STATUS: Record<string, { label: string; step: number }> = {
  submitted: { label: "Request sent", step: 1 },
  sourcing: { label: "Sourcing aircraft", step: 2 },
  quoted: { label: "Quotes ready", step: 3 },
  accepted: { label: "Quote accepted", step: 4 },
  contracted: { label: "Contract and payment", step: 5 },
  completed: { label: "Trip complete", step: 6 },
  cancelled: { label: "Cancelled", step: 0 },
};
export type Leg = { from: string; to: string; date: string; time?: string };

export function statusTone(status: string): "dark" | "ok" | "neutral" | "warn" {
  return status === "quoted" ? "dark" : status === "accepted" || status === "contracted" || status === "completed" ? "ok" : status === "cancelled" ? "neutral" : "warn";
}
