import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead } from "@/components/Section";
import { AvinodeFrame } from "@/components/forms/AvinodeFrame";

export const metadata: Metadata = {
  title: "Find a flight",
  description: "Search available private jet aircraft and empty legs worldwide through the EXJET aircraft search, powered by Avinode.",
  alternates: { canonical: "/find-a-flight" },
};

export default function FindAFlightPage() {
  return (
    <>
      <PageHead eyebrow="Find a flight" title="Search aircraft worldwide" intro="Search live aircraft availability across operators worldwide, powered by Avinode. Requests from this search go to charter@exjet.com." />
      <div className="wrap py-10">
        <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-mist p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-charcoal">Prefer to browse aircraft by photo, seats and amenities? Use the EXJET marketplace search.</p>
          <Link href="/search" className="btn-secondary btn-sm shrink-0">Browse the marketplace <ArrowRight size={15} /></Link>
        </div>
        <AvinodeFrame />
      </div>
    </>
  );
}
