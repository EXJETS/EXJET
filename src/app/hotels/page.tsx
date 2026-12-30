import type { Metadata } from "next";
import { ConciergePage } from "@/components/x/ConciergePage";
import { readPrefill } from "@/lib/concierge";

export const metadata: Metadata = {
  title: "Hotels",
  description: "Hotel suites, resorts and private villas, arranged around your private jet flight by the EXJET desk.",
  alternates: { canonical: "/hotels" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ConciergePage k="hotels" prefill={readPrefill(await searchParams)} />;
}
