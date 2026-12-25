import Link from "next/link";
import { notFound } from "next/navigation";
import { CONCIERGE_SHOWN } from "@/lib/site-services";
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

const PHOTO: Record<ConciergeKey, { src: string; alt: string }> = {
  bundle: { src: "/images/bombardier-global-8000-coast.webp", alt: "Bombardier Global 8000 over the coast" },
  hotels: { src: "/images/gulfstream-g450-coast.webp", alt: "Gulfstream G450 along the coast" },
  cars: { src: "/images/cessna-citation-xls-mountains.webp", alt: "Cessna Citation XLS over the mountains" },
  chauffeur: { src: "/images/gulfstream-g550-hills.webp", alt: "Gulfstream G550 over the hills" },
};

// Dec 24 2026 rebuild ("Need the best wireframe based on the services provided"): photo head,
// the request card over its lower edge, then how it works, what can be asked for, the rest of
// the trip and the questions. On phones the request button stays in reach at the bottom.
export async function ConciergePage({ k, prefill }: { k: ConciergeKey; prefill: Prefill }) {
  // Dec 25 2026: hidden for now (EXJET: "Leave the website just for jet charter empty legs and membership and aircraft sales and acquisitions for now").
  if (!CONCIERGE_SHOWN) notFound();
  const c = conciergeByKey(k);
  const user = await currentUser();
  const desk = inboxAddress("charter");
  const choice = CHOICES[k];
  const submit = k === "bundle" ? "Request the bundle" : `Request ${c.label.toLowerCase()}`;
  return (
    <>
      <JsonLd data={[breadcrumbs([["Concierge", "/concierge"], [c.label, c.href]]), {
        "@context": "https://schema.org", "@type": "Service", name: `${c.label}, EXJET concierge`, provider: { "@type": "Organization", name: "EXJET" }, description: c.intro, areaServed: "Worldwide",
      }]} />
      <div className="e-ovr"><XHead cap="Concierge" title={c.title} intro={c.intro} crumbs={[["Home", "/"], ["Concierge", "/concierge"], [c.label]]} photo={PHOTO[k]} /></div>

      <div className="e-wrap"><div className="e-sc" id="request"><div className="e-card">
        <XSvcTabs on={k} />
        <div className="x-bkf">
          {prefill.trip && <p className="x-cqtrip"><XI n="plane" />Adding to trip <b>{prefill.trip}</b>. <Link href={`/trips/${prefill.trip}`}>Back to trip</Link></p>}
          <InquiryForm bare detailsFirst service={c.topic} fields={c.fields(prefill)} hidden={prefill.trip ? { trip: prefill.trip } : {}}
            submitLabel={submit} inboxLabel={desk} messageLabel="Anything else (optional)"
            doneLine="The desk is arranging this and will come back with options, each with its price and terms. Nothing is held or charged until you confirm."
            defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        </div>
        <div className="e-trust">
          {c.points.map(([i, b]) => <span key={b}><XI n={i} />{b}</span>)}
        </div>
      </div></div></div>

      {k !== "bundle" && (
        <section className="e-sec e-tight"><div className="e-wrap">
          <div className="e-cta e-cta-lt">
            <div><div className="e-cap">Already flying with EXJET?</div><h2>Add it to your trip.</h2><p>Open the trip and add {c.label.toLowerCase()}, or ask for the jet and everything around it in one request.</p></div>
            <div className="e-acts"><Link href="/trips" className="e-btn">My trips</Link><Link href={`${BUNDLE.href}#request`} className="e-btn e-ol">Build a trip bundle</Link></div>
          </div>
        </div></section>
      )}
      <XSection cap="How it works" title="Say what you want. We arrange it." mist><Steps steps={CONCIERGE_STEPS} /></XSection>
      <XSection cap={c.label} title={choice.title}>
        <ul className="e-chips">{choice.items.map((x) => <li key={x}>{x}</li>)}</ul>
      </XSection>
      <XSection cap="Also arranged" title={k === "bundle" ? "Or ask for one part" : "Around the same trip"} mist>
        <div className="e-rows e-rows3">
          {(k === "bundle" ? CONCIERGE : CONCIERGE.filter((o) => o.key !== k)).map((o) => <Link key={o.key} href={o.href} className="e-row1"><span className="e-ic"><XI n={o.icon} /></span><span className="e-tx"><b>{o.label}</b><span className="e-sub">{o.line}</span></span><XI n="cr" /></Link>)}
          {k === "bundle"
            ? <Link href="/#quote" className="e-row1"><span className="e-ic"><XI n="plane" /></span><span className="e-tx"><b>Just the jet</b><span className="e-sub">Search your route and book the flight alone.</span></span><XI n="cr" /></Link>
            : <Link href={`${BUNDLE.href}#request`} className="e-row1"><span className="e-ic"><XI n="bell" /></span><span className="e-tx"><b>Trip bundle</b><span className="e-sub">{BUNDLE.line}</span></span><XI n="cr" /></Link>}
        </div>
      </XSection>
      <XSection cap="Questions" title={`${c.label}, answered`}>
        <XFaq items={c.faq} />
        <p className="e-fine">{CONCIERGE_FINE} See the <Link href="/legal/terms#concierge" className="underline">Terms</Link>.</p>
      </XSection>
      <OneDesk exclude={k === "bundle" ? "bundle" : "concierge"} />
      <div className="e-sticky"><a href="#request" className="e-btn">{submit}</a></div>
    </>
  );
}
