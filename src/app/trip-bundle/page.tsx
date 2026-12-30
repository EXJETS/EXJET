import type { Metadata } from "next";
import { ConciergePage } from "@/components/x/ConciergePage";
import { readPrefill } from "@/lib/concierge";

// Trip bundle (Dec 24 2026, EXJET: "add bundle"): jet, hotel, rental car and chauffeur in one request.
export const metadata: Metadata = {
  title: "Trip bundle",
  description: "Private jet, hotel, rental car and chauffeur in one request to the EXJET desk. Each part comes back with its own price and terms.",
  alternates: { canonical: "/trip-bundle" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ConciergePage k="bundle" prefill={readPrefill(await searchParams)} />;
}
