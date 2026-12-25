import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { XHead, XSection, XFaq, OneDesk } from "@/components/x/page";
import { Steps } from "@/components/brand/Editorial";
import { XI } from "@/components/x/icons";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { BUNDLE, CONCIERGE, CONCIERGE_FINE, CONCIERGE_STEPS } from "@/lib/concierge";

export const metadata: Metadata = {
  title: "Concierge",
  description: "EXJET concierge: hotels, rental cars and chauffeurs arranged around your private jet flight. Tell the desk what you want; it comes back with options.",
  alternates: { canonical: "/concierge" },
};

const FAQ = [
  { q: "What does the concierge arrange?", a: "Hotels, rental cars and chauffeurs, around a flight with EXJET or on their own." },
  { q: "Can I send it all at once?", a: "Yes. The trip bundle sends the jet, hotel, rental car and chauffeur as one request. Each part comes back with its own price and terms." },
  { q: "How is it priced?", a: "Each option comes with the provider's own price and terms. You see them before you confirm, and nothing is charged by sending a request." },
  { q: "Can it all sit on one trip?", a: "Yes. Open your trip and add a hotel, a car or a chauffeur. The city and dates come from the flight, and every request shows on the trip." },
  { q: "Who replies?", a: "The EXJET desk, from charter@exjet.com, the same desk that holds your flight." },
];

export default function Concierge() {
  if (!CONCIERGE_SHOWN) notFound();
  return (
    <>
      <JsonLd data={[breadcrumbs([["Concierge", "/concierge"]])]} />
      <XHead cap="Concierge" title="Everything after wheels down." intro="Hotels, rental cars and chauffeurs, arranged around your flight. Tell us what you want. The desk comes back with options." crumbs={[["Home", "/"], ["Concierge"]]}
        photo={{ src: "/images/bombardier-global-8000-coast.webp", alt: "Bombardier Global 8000 over the coast" }} />
      {/* Dec 24 2026 rebuild: the bundle leads, each service one row under it, the jet last. */}
      <section className="e-sec"><div className="e-wrap">
        <div className="e-conc">
          <Link href={`${BUNDLE.href}#request`} className="e-bun">
            <div className="e-bt"><span className="e-ic"><XI n="bell" /></span><h3>Trip bundle</h3><p>{BUNDLE.line} One request, one desk.</p><span className="e-lnk e-wh">Build a bundle<XI n="cr" style={{ width: 16, height: 16 }} /></span></div>
            <div className="e-bimg"><img src="/images/gulfstream-g700-water.webp" alt="" loading="lazy" /></div>
          </Link>
          <div className="e-rows">
            {CONCIERGE.map((c) => (
              <Link key={c.key} href={`${c.href}#request`} className="e-row1"><span className="e-ic"><XI n={c.icon} /></span><span className="e-tx"><b>{c.label}</b><span className="e-sub">{c.line}</span></span><XI n="cr" /></Link>
            ))}
            <Link href="/#quote" className="e-row1"><span className="e-ic"><XI n="plane" /></span><span className="e-tx"><b>Jet charter</b><span className="e-sub">Search your route first. Add the rest to the trip.</span></span><XI n="cr" /></Link>
          </div>
        </div>
      </div></section>
      <XSection cap="How it works" title="Say what you want. We arrange it." mist><Steps steps={CONCIERGE_STEPS} /></XSection>
      <XSection cap="Questions" title="Concierge, answered">
        <XFaq items={FAQ} />
        <p className="e-fine">{CONCIERGE_FINE}</p>
      </XSection>
      <OneDesk exclude="concierge" />
    </>
  );
}
