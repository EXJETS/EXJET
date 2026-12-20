import type { Metadata } from "next";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { MEMBERSHIP } from "@/lib/membership";
import { SITE_URL } from "@/lib/content-helpers";
import { currentUser } from "@/lib/session";
import { XI } from "@/components/x/icons";

export const dynamic = "force-dynamic";

const TITLE = "Private Jet Membership, $75,000 a Year";
const DESC = "EXJET Membership: $75,000 a year. Priority aircraft, rates by cabin held for the year, first look at every confirmed one way.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | EXJET` },
  description: DESC,
  keywords: ["private jet membership", "jet membership", "private jet club", "jet card alternative", "Dallas private jet membership"],
  alternates: { canonical: "/membership" },
  // Membership is hidden from the site for now (Dec 17 2026): kept, not indexed.
  robots: { index: false, follow: true },
  openGraph: { title: `${TITLE} | EXJET`, description: DESC, url: "/membership", type: "website", siteName: "EXJET", images: ["/brand/exjet-og.jpg"] },
  twitter: { card: "summary_large_image", title: `${TITLE} | EXJET`, description: DESC },
};

const INCLUDED: [string, string, string][] = [
  ["plane", "Jet charter.", "Priority hold on aircraft, peak days included."],
  ["tix", "Rates by cabin.", "Set at signing, held for the year."],
  ["tko", "Confirmed one ways.", "First look before release."],
  ["user", "One trip desk.", "The same team on every flight."],
];

const FAQ = [
  { q: "What does membership cost?", a: "$75,000 a year. Flights are billed per trip at your member rates." },
  { q: "Is there a cap on hours?", a: "No." },
  { q: "Who operates the flights?", a: "The Part 135 operator named on each quote. EXJET does not operate aircraft." },
  { q: "How do I join?", a: `Apply on this page. The trip desk replies from ${MEMBERSHIP.inbox} with the membership agreement. Nothing is charged until you sign it.` },
];

export default async function MembershipPage() {
  const user = await currentUser();
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Product", name: MEMBERSHIP.name, description: DESC, brand: { "@type": "Brand", name: "EXJET" }, url: `${SITE_URL}/membership`,
      offers: { "@type": "Offer", price: MEMBERSHIP.feeUsd, priceCurrency: "USD", url: `${SITE_URL}/membership`, availability: "https://schema.org/InStock",
        priceSpecification: { "@type": "UnitPriceSpecification", price: MEMBERSHIP.feeUsd, priceCurrency: "USD", billingDuration: "P1Y", unitText: "year" } },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <div className="x-mh"><div className="x-wrap x-g">
        <div>
          <div className="x-cap">Membership</div>
          <h1>The private travel desk.</h1>
          <p style={{ color: "#C7CCD2", maxWidth: 460 }}>Priority aircraft, rates held for the year and first look at every one way.</p>
          <div className="x-px x-num">{MEMBERSHIP.feeLabel}<small>a year</small></div>
        </div>
        <div className="x-mcard" style={{ marginTop: 28 }} aria-hidden>
          <div className="x-top"><XI n="wm" className="x-wm" style={{ color: "#C7CCD2" }} /><span className="x-cap" style={{ fontSize: 7.5, color: "#9BA6B3" }}>Member</span></div>
          <div className="x-chip" />
          <div className="x-bt"><span className="x-nm">EXJET MEMBER</span><span className="x-cap" style={{ fontSize: 7.5, color: "#9BA6B3" }}>Since 2026</span></div>
        </div>
      </div></div>

      <div className="x-wrap x-pg x-mgrid">
        <div>
          <div className="x-blk" style={{ border: 0, paddingTop: 0 }}><h2>Included</h2>
            <ul className="x-ul">{INCLUDED.map(([i, b, s]) => <li key={b}><XI n={i} /><span><b>{b}</b> {s}</span></li>)}</ul>
          </div>
          <div className="x-blk"><h2>Questions</h2>
            <div className="x-faq">{FAQ.map((f) => <details key={f.q}><summary>{f.q}<XI n="cd" className="x-i x-cd" /></summary><p>{f.a}</p></details>)}</div>
          </div>
        </div>
        <section id="apply" className="x-apply">
          <div className="x-cap">Apply</div>
          <h2>Apply for membership</h2>
          <p className="x-note" style={{ marginTop: 6 }}>By application. Terms shown before you sign. Nothing is charged until you sign.</p>
          <div style={{ marginTop: 16 }}>
            <InquiryForm service="membership" submitLabel="Apply for membership" inboxLabel={MEMBERSHIP.inbox}
              hidden={{ plan: `${MEMBERSHIP.name}, ${MEMBERSHIP.feeLabel} a ${MEMBERSHIP.period}` }}
              fields={[
                { name: "annual_hours", label: "Hours you fly a year", type: "select", options: ["Under 25", "25 to 50", "50 to 100", "Over 100"] },
                { name: "aircraft_class", label: "Usual cabin", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range", "Not sure"] },
                { name: "home_airport", label: "Home airport" },
                { name: "referred_by", label: "Referred by a member (optional)" },
              ]}
              defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
          </div>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
