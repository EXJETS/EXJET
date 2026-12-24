import Link from "next/link";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { XHead, XSection, XFaq, OneDesk } from "@/components/x/page";
import { Steps } from "@/components/brand/Editorial";
import { XSvcTabs } from "@/components/x/SvcTabs";
import { XI } from "@/components/x/icons";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { BUNDLE, CONCIERGE, CONCIERGE_FINE, CONCIERGE_STEPS, CHAUFFEUR_VEHICLES, conciergeByKey, type ConciergeKey, type Prefill } from "@/lib/concierge";
import { inboxAddress } from "@/lib/catalog";
import { currentUser } from "@/lib/session";

// One page per concierge service (hotels, rental cars, chauffeur), built like the charter
// search: the service tabs, then the request in the white box. No rates or availability are
// shown: the desk arranges and comes back with options (Dec 23 2026, "Think of it like a consierge").
const CHOICES: Record<ConciergeKey, { title: string; items: string[] }> = {
  bundle: { title: "What one request covers", items: ["Jet charter, any approved type", "Hotel suite, resort or villa", "Rental car at the FBO", "Chauffeur planeside", "Timed to your flight", "One desk, one thread", "Each part priced on its own", "Confirm any part"] },
  hotels: { title: "How you like to stay", items: ["Hotel suites", "Resorts", "Private villas", "Residences", "Ski in, ski out", "Beachfront", "Early check in", "Late check out"] },
  cars: { title: "Cars we arrange", items: ["Luxury sedans", "Luxury SUVs", "Performance", "Exotic", "Convertibles", "Delivered to the FBO", "Delivered to your hotel", "2022 or newer"] },
  chauffeur: { title: "Accepted vehicles, 2022 or newer", items: CHAUFFEUR_VEHICLES },
};

export async function ConciergePage({ k, prefill }: { k: ConciergeKey; prefill: Prefill }) {
  const c = conciergeByKey(k);
  const user = await currentUser();
  const desk = inboxAddress("charter");
  const choice = CHOICES[k];
  return (
    <>
      <JsonLd data={[breadcrumbs([["Concierge", "/concierge"], [c.label, c.href]]), {
        "@context": "https://schema.org", "@type": "Service", name: `${c.label}, EXJET concierge`, provider: { "@type": "Organization", name: "EXJET" }, description: c.intro, areaServed: "Worldwide",
      }]} />
      <XHead cap="Concierge" title={c.title} intro={c.intro} crumbs={[["Home", "/"], ["Concierge", "/concierge"], [c.label]]} />

      <div className="x-bk x-cq" id="request"><div className="x-wrap">
        <XSvcTabs on={k} />
        <div className="x-bkf">
          {prefill.trip && <p className="x-cqtrip"><XI n="plane" />Adding to trip <b>{prefill.trip}</b>. <Link href={`/trips/${prefill.trip}`}>Back to trip</Link></p>}
          <InquiryForm bare detailsFirst service={c.topic} fields={c.fields(prefill)} hidden={prefill.trip ? { trip: prefill.trip } : {}}
            submitLabel={k === "bundle" ? "Request the bundle" : `Request ${c.label.toLowerCase()}`} inboxLabel={desk} messageLabel="Anything else (optional)"
            doneLine="The desk is arranging this and will come back with options, each with its price and terms. Nothing is held or charged until you confirm."
            defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        </div>
        <div className="x-trust">
          {c.points.map(([i, b]) => <span key={b}><XI n={i} />{b}</span>)}
        </div>
      </div></div>

      <XSection cap="How it works" title="Say what you want. We arrange it."><Steps steps={CONCIERGE_STEPS} /></XSection>
      <XSection cap={c.label} title={choice.title} mist>
        <ul className="x-chips">{choice.items.map((x) => <li key={x}>{x}</li>)}</ul>
      </XSection>
      <XSection cap="Also arranged" title={k === "bundle" ? "Or ask for one part" : "Around the same trip"}>
        <div className="x-svc x-s3">
          {(k === "bundle" ? CONCIERGE : CONCIERGE.filter((o) => o.key !== k)).map((o) => <Link key={o.key} href={o.href} className="x-sv"><span className="x-ic"><XI n={o.icon} /></span><h3>{o.label}</h3><p>{o.line}</p></Link>)}
          {k === "bundle"
            ? <Link href="/#quote" className="x-sv"><span className="x-ic"><XI n="plane" /></span><h3>Just the jet</h3><p>Search your route and book the flight alone.</p></Link>
            : <Link href={`${BUNDLE.href}#request`} className="x-sv"><span className="x-ic"><XI n="bell" /></span><h3>Trip bundle</h3><p>{BUNDLE.line}</p></Link>}
        </div>
      </XSection>
      <XSection cap="Questions" title={`${c.label}, answered`}>
        <XFaq items={c.faq} />
        <p className="x-fine">{CONCIERGE_FINE} See the <Link href="/legal/terms#concierge" className="underline">Terms</Link>.</p>
      </XSection>
      <OneDesk exclude={k === "bundle" ? "bundle" : "concierge"} />
    </>
  );
}
