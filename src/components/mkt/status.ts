// One traveler-facing status for a trip, so a paid or held trip is never
// shown as a confirmed booking.
export type Tone = "ok" | "warn" | "bad" | "neutral" | "dark";

export function tripStatus(s: { request_status?: string | null; booking_status?: string | null; payment_status?: string | null; signature_status?: string | null }): { label: string; tone: Tone } {
  const b = s.booking_status;
  const p = s.payment_status;
  if (b === "cancelled") return { label: "Cancelled", tone: "bad" };
  if (b === "completed") return { label: "Completed", tone: "neutral" };
  if (b === "confirmed") return { label: "Booking confirmed", tone: "ok" };
  if (p === "refunded") return { label: "Refunded", tone: "neutral" };
  if (p === "returned" || p === "failed") return { label: "Payment did not go through", tone: "bad" };
  if (b === "awaiting_supplier_confirmation" || p === "cleared") return { label: "Paid, awaiting confirmation", tone: "warn" };
  if (p === "pending") return { label: "Payment pending", tone: "warn" };
  if (s.signature_status === "needs_reacceptance") return { label: "Changed, review again", tone: "warn" };
  if (s.signature_status === "signed") return { label: "Signed, payment due", tone: "warn" };
  if (b) return { label: "Selected, review and sign", tone: "neutral" };
  if (s.request_status === "offers_received") return { label: "Quotes ready", tone: "dark" };
  if (s.request_status === "cancelled" || s.request_status === "closed") return { label: "Closed", tone: "neutral" };
  if (s.request_status) return { label: "Waiting for quotes", tone: "neutral" };
  return { label: "Open", tone: "neutral" };
}

export const PAYMENT_LABEL: Record<string, string> = {
  requires_action: "Waiting for you", pending: "Pending", cleared: "Cleared", failed: "Failed", returned: "Returned", cancelled: "Cancelled",
};

export function localDateTime(local: string, abbr?: string) {
  // local is "YYYY-MM-DDTHH:MM" in the airport's own time zone.
  const [d, t] = local.split("T");
  const date = new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const [h, m] = (t ?? "00:00").split(":").map(Number);
  const time = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return { date, time: abbr ? `${time} ${abbr}` : time };
}

/** Timestamps come back as Date (postgres.js and PGlite) or as ISO text. Shows UTC, cut to `len`. */
export const ts = (v: unknown, len = 16) => (v ? new Date(v as string).toISOString().slice(0, len).replace("T", " ") : "");
