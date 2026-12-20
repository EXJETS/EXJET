import type { Metadata } from "next";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { MEMBERSHIP } from "@/lib/membership";
import { SITE_URL } from "@/lib/content-helpers";
import { currentUser } from "@/lib/session";
import Link from "next/link";
import { XI } from "@/components/x/icons";
import { OneDesk, XFaq, XHead, XRequest, XSection } from "@/components/x/page";
import { Steps } from "@/components/brand/Editorial";

export const dynamic = "force-dynamic";

const TITLE = "Private Jet Membership, $35,000 for 3 Years";
const DESC = "EXJET Membership: $35,000 for 3 years, paid up front. Wholesale operator rates, confirmed one ways, and on and off market aircraft intelligence.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | EXJET` },
  description: DESC,
  keywords: ["private jet membership", "jet membership", "private jet club", "jet card alternative", "Dallas private jet membership"],
  alternates: { canonical: "/membership" },
  openGraph: { title: `${TITLE} | EXJET`, description: DESC, url: "/membership", type: "website", siteName: "EXJET", images: ["/brand/exjet-og.jpg"] },
  twitter: { card: "summary_large_image", title: `${TITLE} | EXJET`, description: DESC },
};

const INCLUDED: [string, string, string][] = [
  ["tix", "Wholesale operator rates", "On every trip you book."],
  ["tko", "Confirmed one ways", "Member access to every one way."],
  ["swap", "Aircraft intelligence", "On and off market data for sales and acquisitions."],
];

const FAQ = [
  { q: "What does membership cost?", a: "$35,000 for a 3 year term. All memberships are paid up front. Flights are billed per trip at wholesale operator rates." },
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
        priceSpecification: { "@type": "UnitPriceSpecification", price: MEMBERSHIP.feeUsd, priceCurrency: "USD", billingDuration: "P3Y", unitText: "3 years" } },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <XHead cap="Membership" title="The private travel desk." intro="Wholesale operator rates, confirmed one ways and on and off market aircraft intelligence."
        actions={<><a href="#apply" className="x-btn x-lt">Apply for membership</a><Link href="/private-jet-charter" className="x-btn x-ol">Jet charter</Link></>}
        facts={[{ k: MEMBERSHIP.feeLabel, v: "3 year term" }, { k: "Up front", v: "Paid at signing" }, { k: "No hour cap", v: "Billed per trip" }]}
        aside={
          <div className="x-mcard" aria-hidden>
            <div className="x-top"><XI n="wm" className="x-wm" style={{ color: "#C7CCD2" }} /><span className="x-cap" style={{ fontSize: 7.5, color: "#9BA6B3" }}>Member</span></div>
            <div className="x-chip" />
            <div className="x-bt"><span className="x-nm">EXJET MEMBER</span><span className="x-cap" style={{ fontSize: 7.5, color: "#9BA6B3" }}>Since 2026</span></div>
          </div>
        } />

      <XSection cap="Membership" title="Included">
        <div className="x-cards x-c3">
          {INCLUDED.map(([i, t, d]) => <div key={t} className="x-card"><span className="x-ic"><XI n={i} /></span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </XSection>

      <XSection cap="Membership" title="How it works">
        <Steps steps={[
          { icon: "user", title: "Apply", body: "A short application on this page." },
          { icon: "mail", title: "Agreement", body: `The trip desk replies from ${MEMBERSHIP.inbox} with the terms.` },
          { icon: "tix", title: "Sign and pay", body: `${MEMBERSHIP.feeLabel} for 3 years, paid up front. No automatic renewal.` },
          { icon: "plane", title: "Fly", body: "Book any trip at wholesale operator rates." },
        ]} />
      </XSection>

      <XRequest id="apply" cap="Apply" title="Apply for membership" lead={<>By application. Nothing is charged before you sign. No automatic renewal. See the <Link href="/legal/membership" className="underline">Membership terms</Link>.</>}
        points={[["mail", "Applications go to charter@exjet.com.", "Answered by the trip desk."], ["shield", "Paid up front at signing.", `${MEMBERSHIP.feeLabel} for the 3 year term.`]]}>
        <div className="x-cap">Application</div>
        <h2>Your details</h2>
        <div style={{ marginTop: 16 }}>
          <InquiryForm service="membership" submitLabel="Apply for membership" inboxLabel={MEMBERSHIP.inbox}
            hidden={{ plan: `${MEMBERSHIP.name}, ${MEMBERSHIP.feeLabel} for ${MEMBERSHIP.period}, paid up front` }}
            fields={[
              { name: "annual_hours", label: "Hours you fly a year", type: "select", options: ["Under 25", "25 to 50", "50 to 100", "Over 100"] },
              { name: "aircraft_class", label: "Usual cabin", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range", "Not sure"] },
              { name: "home_airport", label: "Home airport" },
              { name: "referred_by", label: "Referred by a member (optional)" },
            ]}
            defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        </div>
      </XRequest>

      <XSection cap="Questions" title="Before you apply"><XFaq items={FAQ} /></XSection>

      <OneDesk exclude="membership" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
