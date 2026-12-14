import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "About EXJET",
  description: "EXJET is a private jet charter marketplace and business aviation services company based in Dallas Fort Worth, Texas.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  ["Marketplace first", "Search, compare and book in one place."],
  ["Clear roles", "The named operator holds operational control."],
  ["Automation", "The team works the trip, not the inbox."],
  ["Verified participants", "Members and sellers verified before access."],
];

export default function AboutPage() {
  return (
    <>
      <PageHead eyebrow="About" title="Global Access, On-Demand." intro="Business aviation for executives. Dallas Fort Worth." />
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
            <h2 className="h2">Operational control</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-charcoal">EXJET is not an air carrier. The Part 135 operator named on your quote operates each flight.</p>
            <Link href="/legal/marketplace" className="mt-4 inline-flex items-center gap-1 text-[15px] font-semibold">Marketplace disclosure <ArrowRight size={15} /></Link>
          </div>
          <div className="rounded-lg bg-mist p-6">
            <h2 className="h3">Contact</h2>
            <dl className="mt-4 space-y-3 text-[15px]">
              <div><dt className="muted text-[13px]">Charter</dt><dd><a href="mailto:charter@exjet.com" className="font-medium underline">charter@exjet.com</a></dd></div>
              <div><dt className="muted text-[13px]">Aircraft sales and acquisitions</dt><dd><a href="mailto:sales@exjet.com" className="font-medium underline">sales@exjet.com</a></dd></div>
              <div><dt className="muted text-[13px]">Based in</dt><dd className="font-medium">Dallas Fort Worth, Texas</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
