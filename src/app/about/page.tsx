import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { EditorialHero, ServiceTiles, ClosingCta } from "@/components/brand/Editorial";
import { SERVICE_VISUALS } from "@/lib/service-visuals";
import { DESKS, inboxAddress } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About EXJET",
  description: "EXJET is a private jet charter company based in Dallas Fort Worth, Texas: jet charter, confirmed one ways, membership and aircraft sales and acquisitions.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  ["Book online", "Search, compare and book in one place."],
  ["Clear roles", "The named operator holds operational control."],
  ["One desk", "Charter, membership and sales, worked by the same team."],
  ["Verified operators", "Every operator checked before it quotes."],
];

export default function AboutPage() {
  return (
    <>
      <EditorialHero size="md" eyebrow="About EXJET" title="Business aviation for executives." intro="Jet charter, membership and aircraft sales, from Dallas Fort Worth." visual={SERVICE_VISUALS.charter} />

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
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-charcoal">The Part 135 operator named on your quote operates each flight and holds operational control. EXJET arranges the charter as broker and runs the desk.</p>
            <Link href="/legal/marketplace" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium">Marketplace disclosure <ArrowRight size={15} /></Link>
          </div>
          <dl className="border border-line bg-white p-6 text-[15px] lg:p-8">
            <p className="eyebrow">Contact</p>
            <div className="mt-6 space-y-5">
              {DESKS.map((d) => <div key={d.inbox}><dt className="text-[12px] text-palladium">{d.label}</dt><dd className="mt-1"><a href={`mailto:${inboxAddress(d.inbox)}`} className="font-medium underline underline-offset-4">{inboxAddress(d.inbox)}</a></dd></div>)}
              <div><dt className="text-[12px] text-palladium">Based in</dt><dd className="mt-1 font-medium">Dallas Fort Worth, Texas</dd></div>
            </div>
          </dl>
        </div>
      </section>

      <section className="wrap py-12 lg:py-20">
        <p className="eyebrow">Services</p>
        <h2 className="h2 mt-4">Four services. One desk.</h2>
        <div className="mt-8"><ServiceTiles compact /></div>
      </section>
      <ClosingCta />
    </>
  );
}
