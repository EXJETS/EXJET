import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "About EXJET",
  description: "EXJET is a private jet charter marketplace and business aviation services company based in Dallas Fort Worth, Texas.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  ["Marketplace first", "Clients search, compare and book aircraft from certificated operators in one place, with every step tracked."],
  ["Clear roles", "EXJET runs the platform. The operator named in your contract flies the aircraft and holds operational control."],
  ["Automation", "Requests, quotes, messages and documents move automatically, so the team spends its time on the trip, not the inbox."],
  ["Verified participants", "Clients confirm their email and phone with a code before any request is sent, and aircraft for sale need proof of ownership, a mandate and records."],
];

export default function AboutPage() {
  return (
    <>
      <PageHead eyebrow="About" title="Global Access, On-Demand." intro="EXJET is a private jet charter marketplace based in Dallas Fort Worth. We connect travelers and companies with certificated operators, and support owners with leasing, fractional, sales, parts and insurance." />
      <div className="wrap py-12">
        <div className="grid gap-4 sm:grid-cols-2">
          {PRINCIPLES.map(([t, d]) => (
            <div key={t} className="card p-6">
              <h2 className="h3">{t}</h2>
              <p className="muted mt-2 text-[15px] leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="h2">What EXJET is, and is not</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-charcoal">EXJET is a marketplace booking platform. EXJET is not an air carrier and does not operate aircraft. Each flight is operated by the FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract.</p>
            <Link href="/legal/marketplace" className="mt-4 inline-flex items-center gap-1 text-[15px] font-semibold">Read the marketplace disclosure <ArrowRight size={15} /></Link>
          </div>
          <div className="rounded-xl bg-mist p-6">
            <h2 className="h3">Contact</h2>
            <dl className="mt-4 space-y-3 text-[15px]">
              <div><dt className="muted text-[13px]">Charter</dt><dd><a href="mailto:charter@exjet.com" className="font-medium underline">charter@exjet.com</a></dd></div>
              <div><dt className="muted text-[13px]">Sales, leasing, fractional, parts, insurance and AI</dt><dd><a href="mailto:sales@exjet.com" className="font-medium underline">sales@exjet.com</a></dd></div>
              <div><dt className="muted text-[13px]">Based in</dt><dd className="font-medium">Dallas Fort Worth, Texas</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
