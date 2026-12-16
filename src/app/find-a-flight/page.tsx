import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Mail } from "@/components/icons";
import { JetDeparture } from "@/components/icons";
import { PageHead } from "@/components/Section";
import { BookingWidget } from "@/components/BookingWidget";
import { MobileSearch } from "@/components/MobileSearch";

export const metadata: Metadata = {
  title: "Find a flight",
  description: "Request private jet charter worldwide with EXJET. Enter your trip once and EXJET asks verified operators for quotes, then you compare, sign and pay in one place.",
  alternates: { canonical: "/find-a-flight" },
};

const STEPS = [
  { icon: JetDeparture, title: "Tell us the trip", body: "Route, times, passengers." },
  { icon: ShieldCheck, title: "Verified operators", body: "Matched by fleet and authority." },
  { icon: Mail, title: "Compare quotes", body: "Price, carrier and terms." },
];

export default function FindAFlightPage() {
  return (
    <>
      <PageHead eyebrow="Find a flight" title="Search aircraft worldwide" intro="Quotes from verified operators." />
      <div className="wrap py-8 lg:py-10">
        <div className="lg:hidden"><MobileSearch service="jet" /></div>
        <div className="hidden lg:block"><BookingWidget variant="card" /></div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="card p-5">
              <Icon size={20} aria-hidden className="text-ink" />
              <p className="h3 mt-3">{title}</p>
              <p className="muted mt-1 text-[14px] leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-3 rounded-lg bg-mist p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-charcoal">Flexible on dates? See confirmed one ways.</p>
          <Link href="/empty-legs" className="btn-secondary btn-sm shrink-0">See one ways <ArrowRight size={15} /></Link>
        </div>
      </div>
    </>
  );
}
