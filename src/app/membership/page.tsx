import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, CalendarClock, Check, ChevronRight, Gauge, Infinity as InfinityIcon, ShieldCheck, Users } from "@/components/icons";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { MEMBERSHIP } from "@/lib/membership";
import { MemberCardConcept } from "@/components/MemberCard";
import { SITE_URL } from "@/lib/content-helpers";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const TITLE = "Founding Membership, From $25,000";
const DESC = "EXJET founding membership for individuals, from $25,000 a year. Wholesale charter rates. No hourly cap. No prepaid hours.";

export const metadata: Metadata = {
  // Not shown on the site for now (EXJET, Dec 14 2026).
  robots: { index: false, follow: false },
  title: { absolute: `${TITLE} | EXJET` },
  description: DESC,
  keywords: ["private jet membership", "jet membership", "private jet club", "wholesale private jet rates", "jet card alternative", "Dallas private jet membership"],
  alternates: { canonical: "/membership" },
  openGraph: { title: `${TITLE} | EXJET`, description: DESC, url: "/membership", type: "website", siteName: "EXJET", images: ["/brand/exjet-og.jpg"] },
  twitter: { card: "summary_large_image", title: `${TITLE} | EXJET`, description: DESC },
};

const INCLUDED = [
  { icon: BadgePercent, title: "Wholesale charter rates", body: "Quoted on every trip." },
  { icon: InfinityIcon, title: "No hourly cap", body: "Fly as often as you choose." },
  { icon: CalendarClock, title: "No prepaid hour blocks", body: "Pay per flight." },
  { icon: Users, title: "Referral benefit", body: "Reduced fee for each referral." },
];

const COMPARE: [string, string, string][] = [
  ["How you pay", "One annual membership fee", "Prepaid block of hours or a deposit"],
  ["Hourly cap", "None", "Limited to the hours you bought"],
  ["Rates", "Wholesale member rates per trip", "Fixed or capped card rates"],
  ["Unused value", "Nothing prepaid to use up", "Unused hours or deposit tied up"],
];

const FAQ = [
  { q: "How much is EXJET Membership?", a: "From $25,000 a year for individual founding members. Flights billed per trip." },
  { q: "Is there a limit on how many hours I can fly?", a: "No." },
  { q: "Who operates the flights?", a: "The Part 135 operator named on your quote." },
  { q: "How do I join?", a: `Send the application on this page. The charter desk replies from ${MEMBERSHIP.inbox} with the membership agreement. Nothing is charged until you sign it.` },
];

export default async function MembershipPage() {
  const user = await currentUser();
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Product", name: MEMBERSHIP.name, description: DESC, brand: { "@type": "Brand", name: "EXJET" },
      url: `${SITE_URL}/membership`,
      offers: { "@type": "Offer", price: MEMBERSHIP.feeUsd, priceCurrency: "USD", url: `${SITE_URL}/membership`, availability: "https://schema.org/InStock",
        priceSpecification: { "@type": "UnitPriceSpecification", price: MEMBERSHIP.feeUsd, priceCurrency: "USD", billingDuration: "P1Y", unitText: "year" } },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Membership", item: `${SITE_URL}/membership` }],
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];

  return (
    <>
      {/* Hero: night, price as the headline figure, the card beside it */}
      <section className="bg-night text-white">
        <div className="wrap grid gap-10 pb-12 pt-6 lg:grid-cols-[1fr_440px] lg:items-center lg:gap-16 lg:pb-28 lg:pt-10">
          <div>
            <nav aria-label="Breadcrumb" className="text-[13px] text-white/60"><Link href="/" className="hover:text-white">Home</Link> <span className="mx-1.5">/</span> <span className="text-white">Membership</span></nav>
            <p className="eyebrow-light mt-10 lg:mt-20">{MEMBERSHIP.tier}</p>
            <span className="metal-rule mt-5 block" aria-hidden />
            <h1 className="mt-5 text-[28px] leading-[1.2] sm:text-[33px] lg:text-[46px] font-display tracking-[0.01em]">Founding membership.</h1>
            <p className="mt-4 text-[16px] text-white/75 lg:text-[19px]">Wholesale rates. No hourly cap. No prepaid hours.</p>
            <p className="mt-10 flex items-baseline gap-2 border-t border-white/15 pt-6"><span className="text-[15px] text-white/60">From</span><span className="figure text-[56px] lg:text-[88px]">{MEMBERSHIP.feeLabel}</span><span className="text-[15px] text-white/60">/ {MEMBERSHIP.period}</span></p>
            <p className="text-[13px] text-white/55">Flights billed per trip at member rates.</p>
            <div className="mt-8 grid gap-3 sm:flex">
              <a href="#apply" className="btn-light btn-lg">Apply for membership</a>
              <a href="#compare" className="btn-outline-light btn-lg">Compare to a jet card</a>
            </div>
          </div>
          <div className="[&_figcaption]:text-white/50"><MemberCardConcept name="Founding member" className="mx-auto max-w-[420px]" /></div>
        </div>
      </section>

      {/* What's included: hairline ledger */}
      <section className="wrap py-12 lg:py-24">
        <p className="eyebrow">What you get</p>
        <h2 className="mt-3 text-[23px] leading-[1.2] lg:text-[31px] font-display tracking-[0.01em]">Membership, without the hour blocks</h2>
        <div className="mt-10 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-platinum">
          {INCLUDED.map(({ icon: Icon, title, body }) => (
            <div key={title} className="border-b border-platinum py-6 sm:pr-6 lg:border-b-0 lg:px-8 lg:py-8 lg:first:pl-0">
              <Icon size={22} className="text-navy" aria-hidden />
              <h3 className="mt-5 text-[20px] font-light leading-tight tracking-[-0.01em] lg:text-[24px]">{title}</h3>
              <p className="muted mt-2 text-[14px] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Compare: stacked cards on phones, table on desktop */}
      <section id="compare" className="scroll-mt-14 bg-mist lg:scroll-mt-[72px]">
        <div className="wrap py-12 lg:py-24">
          <p className="eyebrow">Compare</p>
          <h2 className="mt-3 text-[23px] leading-[1.2] lg:text-[31px] font-display tracking-[0.01em]">Membership vs a jet card</h2>
          <div className="mt-8 divide-y divide-platinum border-y border-ink lg:hidden">
            {COMPARE.map(([row, m, c]) => (
              <div key={row} className="py-5">
                <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-palladium">{row}</p>
                <p className="mt-2 flex gap-2 text-[14px]"><Check size={16} className="mt-0.5 text-navy" /><span><b>EXJET:</b> {m}</span></p>
                <p className="muted mt-1 pl-6 text-[14px]">Jet card: {c}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 hidden border-t border-ink lg:block">
            <div className="grid grid-cols-[200px_1fr_1fr] border-b border-platinum text-[11px] font-semibold uppercase tracking-[0.06em] text-palladium">
              <span className="py-3" /><span className="px-5 py-3 text-ink">EXJET Membership</span><span className="px-5 py-3">Typical jet card</span>
            </div>
            {COMPARE.map(([row, m, c]) => (
              <div key={row} className="grid grid-cols-[200px_1fr_1fr] border-b border-platinum text-[15px] last:border-b-0">
                <span className="py-5 font-medium">{row}</span>
                <span className="flex items-center gap-2 px-5 py-4"><Check size={16} className="text-navy" />{m}</span>
                <span className="muted px-5 py-4">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Apply + FAQ */}
      <section id="apply" className="wrap grid scroll-mt-14 gap-10 py-12 lg:scroll-mt-[72px] lg:grid-cols-[1fr_380px] lg:gap-16 lg:py-24">
        <div className="rounded-lg p-0 lg:p-10 lg:ring-1 lg:ring-platinum">
          <p className="eyebrow">Apply</p>
          <h2 className="mt-3 text-[21px] leading-[1.2] lg:text-[28px] font-display tracking-[0.01em]">Apply for membership</h2>
          <p className="muted mt-2 max-w-xl text-[15px]">The charter desk replies from {MEMBERSHIP.inbox} with the membership agreement. Nothing is charged until you sign it.</p>
          <div className="mt-6">
            <InquiryForm service="membership" submitLabel="Send application" inboxLabel={MEMBERSHIP.inbox}
              hidden={{ plan: `${MEMBERSHIP.name}, ${MEMBERSHIP.tier}, from ${MEMBERSHIP.feeLabel} a ${MEMBERSHIP.period}` }}
              fields={[
                { name: "annual_hours", label: "Hours you fly a year", type: "select", options: ["Under 25", "25 to 50", "50 to 100", "Over 100"] },
                { name: "aircraft_class", label: "Usual aircraft class", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range", "Not sure"] },
                { name: "home_airport", label: "Home airport" },
                { name: "referred_by", label: "Referred by a member (optional)" },
              ]}
              defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
          </div>
        </div>
        <aside>
          <p className="eyebrow border-t border-ink pt-5">Questions</p>
          <div className="mt-2 divide-y divide-platinum border-b border-platinum">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-medium">{f.q}<ChevronRight size={14} className="shrink-0 text-palladium transition group-open:rotate-90" /></summary>
              <p className="muted mt-2 text-[14px] leading-relaxed">{f.a}</p>
            </details>
          ))}
          </div>
          <p className="mt-4 flex gap-2 text-[12px] text-graphite"><ShieldCheck size={14} className="mt-0.5" />EXJET does not operate aircraft.</p>
          <p className="flex gap-2 text-[12px] text-graphite"><Gauge size={14} className="mt-0.5" />Rates exclude 7.5% FET.</p>
        </aside>
      </section>

      {/* Sticky apply bar on phones */}
      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-platinum bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div><p className="code font-semibold">From {MEMBERSHIP.feeLabel} / {MEMBERSHIP.period}</p><p className="muted text-[12px]">Wholesale rates, no hourly cap</p></div>
          <a href="#apply" className="btn-primary">Apply</a>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
