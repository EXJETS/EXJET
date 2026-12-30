import type { Metadata } from "next";
import { ConciergePage } from "@/components/x/ConciergePage";
import { readPrefill } from "@/lib/concierge";

export const metadata: Metadata = {
  title: "Luxury rental cars",
  description: "Luxury, performance and exotic rental cars, 2022 or newer, delivered to the FBO by the EXJET desk.",
  alternates: { canonical: "/rental-cars" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ConciergePage k="cars" prefill={readPrefill(await searchParams)} />;
}
