import type { Metadata } from "next";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { MEMBERSHIP, PLANS, PLANS_LINE } from "@/lib/membership";
import { SAVINGS, SAVINGS_BASIS, breakEvenHours, saved, usd0 } from "@/lib/member-savings";
import { SITE_URL } from "@/lib/content-helpers";
import { currentUser } from "@/lib/session";
import Link from "next/link";
import { XI } from "@/components/x/icons";
import { MemberCardArt, MemberSavings, OneDesk, OperatorProof, XFaq, XHead, XRequest, XSection } from "@/components/x/page";
import { Steps } from "@/components/brand/Editorial";

export const dynamic = "force-dynamic";

const TITLE = "Private Jet Membership, Wholesale Operator Rates";
const DESC = "EXJET Membership: $40,000 a year, or $25,000 a year on a 3 year term, paid as $75,000 at signing. Wholesale operator rates, every confirmed one way, and on and off market aircraft intelligence.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | EXJET` },
  description: DESC,
  keywords: ["private jet membership", "jet membership", "private jet club", "jet card alternative", "wholesale private jet rates", "Dallas private jet membership"],
  alternates: { canonical: "/membership" },
  openGraph: { title: `${TITLE} | EXJET`, description: DESC, url: "/membership", type: "website", siteName: "EXJET", images: ["/brand/exjet-og.jpg"] },
  twitter: { card: "summary_large_image", title: `${TITLE} | EXJET`, description: DESC },
};

// Dec 21 2026, EXJET: "Focus heavily on Exjet membership". Benefits are the three he set
// on Dec 20: wholesale operator rates, one ways, on and off market aircraft intelligence. The
// aircraft intelligence perk was hidden with aircraft sales on Dec 21 2026 and is back with sales on Dec 23.
const INCLUDED: [string, string, string, string[]][] = [
  ["tix", "Wholesale operator rates", "Every trip priced at the operator rate.", ["Any category, light to ultra long range", "One total price, taxes included", "Paid to the operator directly"]],
  ["tko", "Confirmed one ways", "Member access to every one way.", ["Point to point flights operators confirm", "Posted as operators release them", "Booked through the same desk"]],
  ["swap", "Aircraft intelligence", "On and off market data for sales and acquisitions.", ["Off market aircraft the desk hears of", "Market data on the types you fly", "Support when you buy or sell"]],
  ["shield", "Rated operators", "285 ARGUS rated operators, 2,600+ jets.", ["ARGUS rated operators only", "Approved aircraft types only", "Light to ultra long range"]],
];

const COMPARE: [string, string, string][] = [
  ["Trip pricing", "Wholesale operator rate", "Charter quote"],
  [`${SAVINGS.aircraft}, an hour`, `${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)}`, `${usd0(SAVINGS.jetCard)} on a jet card`],
  ["Confirmed one ways", "Member access", "Listed one ways"],
  ["Aircraft data", "On and off market", "Public market"],
  ["Flight payment", "Direct to the operator", "Per quote"],
  ["Hour cap", "None", "None"],
  ["Fee", PLANS_LINE, "None"],
];

const FAQ = [
  { q: "What does membership cost?", a: "Two plans: $40,000 a year, or $25,000 a year on a 3 year term, paid as $75,000 at signing. Flights are billed per trip at wholesale operator rates." },
  { q: "How much do members save?", a: `On a ${SAVINGS.aircraft} at ${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)} an hour plus the ${usd0(SAVINGS.fee)} membership, against a ${usd0(SAVINGS.jetCard)} an hour jet card: ${usd0(saved(25, SAVINGS.wholesaleHigh))} to ${usd0(saved(25, SAVINGS.wholesaleLow))} at 25 hours and ${usd0(saved(100, SAVINGS.wholesaleHigh))} to ${usd0(saved(100, SAVINGS.wholesaleLow))} at 100 hours. ${SAVINGS_BASIS} Your quote names the actual rate.` },
  { q: "What are wholesale operator rates?", a: "The rate the operator quotes for the aircraft, passed to members on every trip. Each quote shows one point to point total, taxes included: occupied and non occupied legs, positioning to your departure airport and on to your arrival airport. Subject to FET on U.S. flights." },
  { q: "Who do members pay for flights?", a: "The operator, directly, at the wholesale rate on each quote. EXJET charges only the membership." },
  { q: "Is there a cap on hours or a minimum?", a: "No cap and no minimum. Fly as often as you like and pay per trip." },
  { q: "Does it renew automatically?", a: "No. Your term ends after 1 year or 3 years, by plan, unless you choose to renew." },
  { q: "Who operates the flights?", a: "The Part 135 operator named on each quote. EXJET does not operate aircraft." },
  { q: "Can I book without membership?", a: "Yes. Anyone can request a charter quote. Members get operator rates, every one way and aircraft intelligence." },
  { q: "How do I join?", a: `Apply on this page. The desk replies from ${MEMBERSHIP.inbox} with the membership agreement. Nothing is charged until you sign it.` },
];

export default async function MembershipPage() {
  const user = await currentUser();
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Product", name: MEMBERSHIP.name, description: DESC, brand: { "@type": "Brand", name: "EXJET" }, url: `${SITE_URL}/membership`,
      offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: p.feeUsd, priceCurrency: "USD", url: `${SITE_URL}/membership`, availability: "https://schema.org/InStock",
        priceSpecification: { "@type": "UnitPriceSpecification", price: p.feeUsd, priceCurrency: "USD", billingDuration: p.isoDuration, unitText: "year" } })),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <XHead cap="EXJET Membership" title="Fly at wholesale operator rates." intro="Two plans, the same benefits. Operator rates on every trip, every confirmed one way, and on and off market aircraft intelligence."
        actions={<><a href="#apply" className="x-btn x-lt">Apply for membership</a><a href="#savings" className="x-btn x-ol">See your savings</a></>}
        facts={[{ k: `Up to ${usd0(saved(100, SAVINGS.wholesaleLow))}`, v: "Saved on 100 hours" }, { k: `${Math.ceil(breakEvenHours(SAVINGS.wholesaleLow)!)} to ${Math.ceil(breakEvenHours(SAVINGS.wholesaleHigh)!)} hours`, v: "To pay back the fee" }, { k: "No hour cap", v: "Billed per trip" }]}
        aside={<MemberCardArt />} />

      <MemberSavings />

      <OperatorProof mist />

      <XSection id="plan" cap="The plans" title="Two plans. Same benefits.">
        <div className="x-plan">
          <div>
            {PLANS.map((p, i) => (
              <div key={p.key} className="x-pl" style={i ? { marginTop: 24, paddingTop: 24, borderTop: "1px solid var(--hair)" } : undefined}>
                <div className="x-cap" style={{ color: "var(--ink2)" }}>{p.period === "1 year" ? "Annual" : "3 year term"}</div>
                <p className="x-pp x-num" style={{ marginTop: 12 }}>{p.feeLabel}</p>
                <p className="x-pt">{p.termLine} No automatic renewal.</p>
              </div>
            ))}
            <a href="#apply" className="x-btn x-w" style={{ marginTop: 24 }}>Apply for membership</a>
            <p className="x-pt" style={{ marginTop: 14 }}>Prefer to fly on demand? <Link href="/#quote">Request a quote</Link>, no membership needed.</p>
          </div>
          <ul>
            {INCLUDED.map(([, t, d]) => <li key={t}><XI n="check" /><span><b>{t}.</b> {d}</span></li>)}
            <li><XI n="check" /><span><b>No hour cap.</b> Fly as often as you like, billed per trip.</span></li>
            <li><XI n="check" /><span><b>One desk.</b> Charter, one ways and concierge from {MEMBERSHIP.inbox}. Aircraft sales from sales@exjet.com.</span></li>
          </ul>
        </div>
      </XSection>

      <XSection cap="Included" title="What members get" mist>
        <div className="x-cards x-c2">
          {INCLUDED.map(([i, t, d, pts]) => (
            <div key={t} className="x-card"><span className="x-ic"><XI n={i} /></span><h3>{t}</h3><p>{d}</p>
              <ul className="x-mlist">{pts.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </XSection>

      <XSection cap="Compare" title="Member, jet card and on demand">
        <div className="x-tw">
          <table className="x-cmp">
            <thead><tr><th scope="col"><span className="sr-only">Feature</span></th><th scope="col" className="x-me">Member</th><th scope="col">On demand</th></tr></thead>
            <tbody>{COMPARE.map(([k, a, b]) => <tr key={k}><td>{k}</td><td className="x-me" data-label="Member">{a}</td><td data-label="On demand">{b}</td></tr>)}</tbody>
          </table>
          <p className="x-note">{SAVINGS_BASIS}</p>
        </div>
      </XSection>

      <XSection cap="Membership" title="How it works">
        <Steps steps={[
          { icon: "user", title: "Apply", body: "A short application on this page." },
          { icon: "mail", title: "Agreement", body: `The desk replies from ${MEMBERSHIP.inbox} with the terms.` },
          { icon: "tix", title: "Sign and pay", body: `${PLANS_LINE}. No automatic renewal.` },
          { icon: "plane", title: "Fly", body: "Book at wholesale operator rates and pay the operator directly." },
        ]} />
      </XSection>

      <XRequest id="apply" cap="Apply" title="Apply for membership" lead={<>By application. Nothing is charged before you sign. No automatic renewal. See the <Link href="/legal/membership" className="underline">Membership terms</Link>.</>}
        points={[["mail", "Applications go to charter@exjet.com.", "Answered by the trip desk."], ["shield", "No automatic renewal.", `${PLANS_LINE}.`]]}>
        <div className="x-cap">Application</div>
        <h3 className="x-fh">Your details</h3>
        <div style={{ marginTop: 16 }}>
          <InquiryForm service="membership" submitLabel="Apply for membership" inboxLabel={MEMBERSHIP.inbox}
            fields={[
              { name: "plan", label: "Plan", type: "select", options: PLANS.map((p) => p.priceLabel) },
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
