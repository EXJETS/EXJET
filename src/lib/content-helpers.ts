import { Plane, FileSignature, PieChart, Users, BadgeDollarSign, Wrench, ShieldCheck, Cpu } from "lucide-react";
import type { ServiceSlug } from "./catalog";

export const SERVICE_ICONS: Record<ServiceSlug, typeof Plane> = {
  charter: Plane, "dry-lease": FileSignature, fractional: PieChart, acmi: Users,
  "sales-acquisition": BadgeDollarSign, parts: Wrench, insurance: ShieldCheck, "aviation-ai": Cpu,
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

// Search link that opens the marketplace with a route filled in and the date left for the client.
export function searchHref(from: string, to: string, category?: string) {
  const p = new URLSearchParams({ trip: "one_way", pax: "2", legs: JSON.stringify([{ from, to, date: "", time: "" }]) });
  if (category) p.set("category", category);
  return `/search?${p}`;
}

// Booking link with the route filled in; the client picks the date on step one.
export function bookHref(from: string, to: string, category?: string) {
  const p = new URLSearchParams({ trip: "one_way", pax: "2", legs: JSON.stringify([{ from, to, date: "", time: "" }]) });
  if (category) p.set("category", category);
  return `/book?${p}`;
}
