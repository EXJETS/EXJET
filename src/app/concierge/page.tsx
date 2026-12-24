import type { Metadata } from "next";
import Link from "next/link";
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
  return (
    <>
      <JsonLd data={[breadcrumbs([["Concierge", "/concierge"]])]} />
      <XHead cap="Concierge" title="Everything after wheels down." intro="Hotels, rental cars and chauffeurs, arranged around your flight. Tell us what you want. The desk comes back with options." crumbs={[["Home", "/"], ["Concierge"]]} />
      <div className="x-bk x-cq"><div className="x-wrap">
        <div className="x-bkf x-cqpick">
          <Link href={`${BUNDLE.href}#request`} className="x-cqrow x-cqb"><span className="x-ic"><XI n="plane" /></span><span><b>Trip bundle</b><small>{BUNDLE.line} One request, one desk.</small></span><XI n="cr" className="x-i x-ch" /></Link>
          {CONCIERGE.map((c) => (
            <Link key={c.key} href={`${c.href}#request`} className="x-cqrow"><span className="x-ic"><XI n={c.icon} /></span><span><b>{c.label}</b><small>{c.line}</small></span><XI n="cr" className="x-i x-ch" /></Link>
          ))}
          <Link href="/#quote" className="x-cqrow"><span className="x-ic"><XI n="plane" /></span><span><b>Jet charter</b><small>Search your route first. Add the rest to the trip.</small></span><XI n="cr" className="x-i x-ch" /></Link>
        </div>
      </div></div>
      <XSection cap="How it works" title="Say what you want. We arrange it."><Steps steps={CONCIERGE_STEPS} /></XSection>
      <XSection cap="Questions" title="Concierge, answered" mist>
        <XFaq items={FAQ} />
        <p className="x-fine">{CONCIERGE_FINE}</p>
      </XSection>
      <OneDesk exclude="concierge" />
    </>
  );
}
