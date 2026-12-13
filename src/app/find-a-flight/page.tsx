import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Mail, PlaneTakeoff } from "lucide-react";
import { PageHead } from "@/components/Section";
import { BookingWidget } from "@/components/BookingWidget";
import { MobileSearch } from "@/components/MobileSearch";

export const metadata: Metadata = {
  title: "Find a flight",
  description: "Request private jet charter worldwide with EXJET. Enter your trip once and EXJET asks verified operators for quotes, then you compare, sign and pay in one place.",
  alternates: { canonical: "/find-a-flight" },
};

const STEPS = [
  { icon: PlaneTakeoff, title: "Tell us the trip", body: "One way, round trip or several legs, with local times, passengers and bags." },
  { icon: ShieldCheck, title: "EXJET asks verified operators", body: "Our operations team reviews a shortlist of operators whose fleet and authority fit the trip. A match is not a confirmed aircraft." },
  { icon: Mail, title: "Compare real quotes", body: "Quotes appear once the operator approves them. You see the full price, the operating carrier and the terms before you sign." },
];

export default function FindAFlightPage() {
  return (
    <>
      <PageHead eyebrow="Find a flight" title="Search aircraft worldwide" intro="Enter your trip and EXJET asks verified operators for quotes. Compare, sign and pay in one place, with one team when plans change." />
      <div className="wrap py-8 lg:py-10">
        <div className="lg:hidden"><MobileSearch service="jet" /></div>
        <div className="hidden lg:block"><BookingWidget variant="card" /></div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="card p-5">
              <Icon size={20} aria-hidden className="text-navy" />
              <p className="h3 mt-3">{title}</p>
              <p className="muted mt-1 text-[14px] leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-3 rounded-lg bg-mist p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-charcoal">Flexible on dates? Empty legs are one way flights an aircraft is already making, priced lower and confirmed by the operator.</p>
          <Link href="/empty-legs" className="btn-secondary btn-sm shrink-0">See empty legs <ArrowRight size={15} /></Link>
        </div>
      </div>
    </>
  );
}
