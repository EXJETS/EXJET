import type { Metadata } from "next";
import { WHOLESALE_CABINS } from "@/lib/member-savings";
import { TAX_SHORT } from "@/lib/pricing";
import { NOTICE_FAQ, WIRE_LINE } from "@/lib/booking-terms";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { DAMAGE_COVER_LINE, MEMBERSHIP, PLANS, PLANS_LINE } from "@/lib/membership";
import { LEG_MINIMUMS, SAVINGS, SAVINGS_BASIS, saved, usd0 } from "@/lib/member-savings";
import { SITE_URL } from "@/lib/content-helpers";
import { currentUser } from "@/lib/session";
import Link from "next/link";
import { Jet } from "@/components/e/Jet";
import { XI } from "@/components/x/icons";
import { MemberSavings, OneDesk, OperatorProof, XFaq, XRequest, XSection } from "@/components/x/page";
import { Steps } from "@/components/brand/Editorial";

export const dynamic = "force-dynamic";

const TITLE = "Private Jet Membership, Wholesale Operator Rates";
const DESC = "EXJET Membership: $65,000 for 1 year, $55,000 a year for 3 years ($165,000 at signing), or $45,000 a year for 5 years ($225,000 at signing). Wholesale operator rates, every confirmed one way, on and off market aircraft intelligence, and up to $5,000 a year of incidental damage cover.";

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
  ["seat", "Incidental damage cover", "Up to $5,000 each membership year.", ["Cabin damage an operator charges for", "Special cleaning", "On every plan"]],
];

// Dec 24 2026 rebuild: member against a jet card and on demand, the three ways a client buys flying.
const COMPARE: [string, string, string, string][] = [
  [`${SAVINGS.aircraft}, an hour`, `${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)}`, usd0(SAVINGS.jetCard), "Quoted per trip"],
  ["Trip pricing", "Wholesale operator rate", "Fixed card rate", "Charter quote"],
  ["Confirmed one ways", "Member access", "Not included", "Listed one ways"],
  ["Aircraft data", "On and off market", "Not included", "Public market"],
  ["Flight payment", "Direct to the operator", "Card balance", "Per quote"],
  ["Fee", PLANS_LINE, "Card deposit", "None"],
];

const FAQ = [
  { q: "What does membership cost?", a: "Three plans: $65,000 for 1 year, $55,000 a year for 3 years ($165,000 at signing), or $45,000 a year for 5 years ($225,000 at signing). Flights are billed per trip at wholesale operator rates." },
  { q: "How much do members save?", a: `On a ${SAVINGS.aircraft} at ${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)} an hour plus the ${usd0(SAVINGS.fee)} membership, against a ${usd0(SAVINGS.jetCard)} an hour jet card: ${usd0(saved(25, SAVINGS.wholesaleHigh))} to ${usd0(saved(25, SAVINGS.wholesaleLow))} at 25 hours and ${usd0(saved(100, SAVINGS.wholesaleHigh))} to ${usd0(saved(100, SAVINGS.wholesaleLow))} at 100 hours. ${SAVINGS_BASIS} Your quote names the actual rate.` },
  { q: "What are wholesale operator rates?", a: "The rate the operator quotes for the aircraft, passed to members on every trip. Fuel is included in the wholesale rate. Each quote shows one point to point total, taxes included: occupied and non occupied legs, positioning to your departure airport and on to your arrival airport. Subject to " + TAX_SHORT + "." },
  { q: "Who do members pay for flights?", a: "The operator, directly, at the wholesale rate on each quote. EXJET charges only the membership." },
  { q: "How do members pay for flights?", a: `Directly to the operator, by card or wire. ${WIRE_LINE}` },
  NOTICE_FAQ,
  { q: "Is there a cap on hours or a minimum?", a: `No annual cap and no annual minimum. Fly as often as you like and pay per trip. ${LEG_MINIMUMS}` },
  { q: "Does membership cover damage on a trip?", a: `${DAMAGE_COVER_LINE} It applies to accidental damage by you or your guests, on every plan. You pay any amount above $5,000 in a membership year, and deliberate damage is not covered.` },
  { q: "Does it renew automatically?", a: "No. Your term ends after 1, 3 or 5 years, by plan, unless you choose to renew." },
  { q: "Who operates the flights?", a: "The Part 135 operator named on each quote. EXJET does not operate aircraft." },
  { q: "Can I book without membership?", a: "Yes. Anyone can request a charter quote. Members get operator rates, every one way, aircraft intelligence and incidental damage cover." },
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
      {/* Dec 24 2026 rebuild: navy head with both plans and one action, the jet on the right. */}
      <section className="e-mhero">
        <div className="e-bt">
          <nav aria-label="Breadcrumb" className="e-crumbs"><Link href="/">Home</Link><span aria-hidden> / </span><span aria-current="page">Membership</span></nav>
          <div className="e-cap">EXJET Membership</div>
          <h1>Fly at wholesale operator rates.</h1>
          <p>Operator rates on every trip, every confirmed one way, on and off market aircraft intelligence, and up to $5,000 a year of incidental damage cover. No hour cap. Billed per trip.</p>
          <div className="e-mplans">
            {PLANS.map((p) => (
              <div key={p.key} className="e-mplan"><div className="e-cap">{p.period}</div><b className="x-num">{p.feeLabel}</b><span>{p.termLine}</span></div>
            ))}
          </div>
          <div className="e-acts">
            <a href="#apply" className="e-btn e-lt">Apply for membership</a>
            <a href="#savings" className="e-btn e-gh">See your savings</a>
          </div>
        </div>
        <div className="e-ph"><Jet src="/images/bombardier-challenger-3500-water.webp" alt="Bombardier Challenger 3500 over open water" eager /></div>
      </section>

      <MemberSavings />

      <XSection cap="Wholesale rates" title="Member rates by cabin" intro="Wholesale operator rates per occupied hour, for members. Fuel is included in the wholesale rate. Rates depend on the aircraft, operator, route and date, and each quote confirms the rate. Light jet rates are stated on the quote.">
        <div className="x-tw">
          <table className="x-cmp">
            <thead><tr><th scope="col">Cabin</th><th scope="col" className="x-me">Per occupied hour</th><th scope="col">Example aircraft</th></tr></thead>
            <tbody>{WHOLESALE_CABINS.map((c) => (
              <tr key={c.cabin}><td data-label="Cabin"><b>{c.cabin}</b></td><td className="x-me x-num" data-label="Per occupied hour">{usd0(c.low)} to {usd0(c.high)}</td><td data-label="Example aircraft"><Link href={`/categories/${c.slug}`}>{c.examples}</Link></td></tr>
            ))}</tbody>
          </table>
        </div>
      </XSection>

      <XSection cap="Included" title="What members get">
        <div className="e-feat e-feat4">
          {INCLUDED.map(([i, t, d, pts]) => (
            <div key={t}><span className="e-ic"><XI n={i} /></span><h3>{t}</h3><p>{d}</p>
              <ul className="e-tick">{pts.map((x) => <li key={x}><XI n="check" />{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </XSection>

      <XSection cap="Compare" title="Membership, jet card and on demand" mist>
        <div className="e-cmpw">
          <table className="e-cmp">
            <thead><tr><th scope="col"><span className="sr-only">Feature</span></th><th scope="col" className="e-us">Membership</th><th scope="col">Jet card</th><th scope="col">On demand</th></tr></thead>
            <tbody>{COMPARE.map(([k, a, b, c]) => <tr key={k}><td>{k}</td><td className="e-us">{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="e-fine">{SAVINGS_BASIS} Prefer to fly on demand? <Link href="/#quote" className="underline">Search jets</Link>, no membership needed.</p>
      </XSection>

      <OperatorProof />

      <XSection cap="Membership" title="How it works" mist>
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
      <div className="e-sticky"><a href="#apply" className="e-btn">Apply for membership</a></div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
