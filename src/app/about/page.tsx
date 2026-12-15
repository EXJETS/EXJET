import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { EditorialHero, ServiceTiles, ClosingCta } from "@/components/brand/Editorial";
import { SERVICE_VISUALS } from "@/lib/service-visuals";
import { Slogan } from "@/components/Slogan";

export const metadata: Metadata = {
  title: "About EXJET",
  description: "EXJET is a private jet charter marketplace and business aviation services company based in Dallas Fort Worth, Texas.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  ["Marketplace first", "Search, compare and book in one place."],
  ["Clear roles", "The named operator holds operational control."],
  ["One desk", "Charter, empty legs and aircraft sales, worked by the same team."],
  ["Verified participants", "Members, operators and sellers verified before access."],
];

export default function AboutPage() {
  return (
    <>
      <EditorialHero size="md" eyebrow="About EXJET" title={<Slogan />} intro="Business aviation for executives. Dallas Fort Worth." visual={SERVICE_VISUALS.charter} />

      <section className="wrap py-12 lg:py-20">
        <ol className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map(([t, d], i) => (
            <li key={t} className="border-b border-line py-6 sm:pr-6 lg:border-b-0 lg:py-10 lg:pr-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-palladium">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-4 font-semibold text-[15px] tracking-[-0.01em]">{t}</h2>
              <p className="muted mt-2 text-[14px] leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-mist">
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_360px] lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow">Operational control</p>
            <h2 className="h2 mt-4">EXJET is not an air carrier.</h2>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-charcoal">The Part 135 operator named on your quote operates each flight and holds operational control. EXJET runs the marketplace and the desk.</p>
            <Link href="/legal/marketplace" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium">Marketplace disclosure <ArrowRight size={15} /></Link>
          </div>
          <dl className="border border-line bg-white p-6 text-[15px] lg:p-8">
            <p className="eyebrow">Contact</p>
            <div className="mt-6 space-y-5">
              <div><dt className="text-[12px] text-palladium">Charter and empty legs</dt><dd className="mt-1"><a href="mailto:charter@exjet.com" className="font-medium underline underline-offset-4">charter@exjet.com</a></dd></div>
              <div><dt className="text-[12px] text-palladium">Aircraft sales and acquisitions</dt><dd className="mt-1"><a href="mailto:sales@exjet.com" className="font-medium underline underline-offset-4">sales@exjet.com</a></dd></div>
              <div><dt className="text-[12px] text-palladium">Based in</dt><dd className="mt-1 font-medium">Dallas Fort Worth, Texas</dd></div>
            </div>
          </dl>
        </div>
      </section>

      <section className="wrap py-12 lg:py-20">
        <p className="eyebrow">Services</p>
        <h2 className="h2 mt-4">Three services. One desk.</h2>
        <div className="mt-8"><ServiceTiles compact /></div>
      </section>
      <ClosingCta />
    </>
  );
}
