import type { Metadata } from "next";
import { ConciergePage } from "@/components/x/ConciergePage";
import { readPrefill } from "@/lib/concierge";

export const metadata: Metadata = {
  title: "Chauffeur service",
  description: "Planeside and FBO chauffeur transfers and drivers by the hour, executive vehicles 2022 or newer, arranged by the EXJET desk.",
  alternates: { canonical: "/chauffeur" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ConciergePage k="chauffeur" prefill={readPrefill(await searchParams)} />;
}
