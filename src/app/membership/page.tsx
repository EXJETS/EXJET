import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, CalendarClock, Check, Gauge, Infinity as InfinityIcon, Plane, ShieldCheck, Users } from "lucide-react";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { MEMBERSHIP } from "@/lib/membership";
import { SITE_URL } from "@/lib/content-helpers";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const TITLE = "Private Jet Membership, $25,000 a Year";
const DESC = "EXJET Membership is $25,000 a year for wholesale private jet charter rates with no hourly cap and no prepaid hour blocks. Apply online from Dallas Fort Worth.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | EXJET` },
  description: DESC,
  keywords: ["private jet membership", "jet membership", "private jet club", "wholesale private jet rates", "jet card alternative", "Dallas private jet membership"],
  alternates: { canonical: "/membership" },
  openGraph: { title: `${TITLE} | EXJET`, description: DESC, url: "/membership", type: "website" },
  twitter: { card: "summary_large_image", title: `${TITLE} | EXJET`, description: DESC },
};

const INCLUDED = [
  { icon: BadgePercent, title: "Wholesale charter rates", body: "Members book private jet charter at wholesale rates, quoted on every trip." },
  { icon: InfinityIcon, title: "No hourly cap", body: "Fly as much or as little as you want. There is no cap on member hours." },
  { icon: CalendarClock, title: "No prepaid hour blocks", body: "One annual fee. You pay for each flight when you book it, not up front." },
  { icon: Users, title: "Referral discounts", body: "Members who refer new members receive a discount on their membership." },
];

const COMPARE: [string, string, string][] = [
  ["How you pay", "One annual membership fee", "Prepaid block of hours or a deposit"],
  ["Hourly cap", "None", "Limited to the hours you bought"],
  ["Rates", "Wholesale member rates per trip", "Fixed or capped card rates"],
  ["Unused value", "Nothing prepaid to use up", "Unused hours or deposit tied up"],
];

const FAQ = [
  { q: "How much is EXJET Membership?", a: "EXJET Membership is $25,000 a year. Flights are paid separately, per trip, at member rates." },
  { q: "Is there a limit on how many hours I can fly?", a: "No. There is no hourly cap and no prepaid block of hours." },
  { q: "Who operates the flights?", a: "Every flight is operated by the FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract, which holds operational control." },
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
      {/* Hero: price card under the copy on phones, beside it on desktop */}
      <section className="relative isolate overflow-hidden border-b border-platinum bg-ink text-white">
        <div className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="wrap grid gap-6 py-8 lg:grid-cols-[1fr_400px] lg:items-center lg:gap-12 lg:py-20">
          <div>
            <nav aria-label="Breadcrumb" className="text-[13px] text-white/60"><Link href="/" className="hover:text-white">Home</Link> <span className="mx-1">/</span> <span className="text-white">Membership</span></nav>
            <span className="gold-rule mt-4 hidden lg:block" aria-hidden />
            <h1 className="h1 mt-4 text-white">Fly private at wholesale rates.</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75 lg:mt-4 lg:text-[17px]">One annual membership. Wholesale charter rates on every trip, no hourly cap and no prepaid hours.</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white p-5 text-ink lg:p-6">
            <p className="eyebrow">EXJET Membership</p>
            <p className="mt-2 flex items-baseline gap-1.5"><span className="code text-[40px] font-semibold tracking-[-0.03em] lg:text-[44px]">{MEMBERSHIP.feeLabel}</span><span className="text-[15px] text-graphite">/ {MEMBERSHIP.period}</span></p>
            <p className="muted text-[13px]">Flights billed per trip at member rates.</p>
            <ul className="mt-4 space-y-2 text-[14px]">
              {INCLUDED.map((x) => <li key={x.title} className="flex items-center gap-2"><Check size={16} className="text-flight" />{x.title}</li>)}
            </ul>
            <a href="#apply" className="btn-primary btn-lg mt-5 w-full">Apply for membership</a>
          </div>
        </div>
      </section>

      {/* What's included: swipe row on phones, 4 columns on desktop */}
      <section className="wrap py-10 lg:py-16">
        <p className="eyebrow">What you get</p>
        <h2 className="h2 mt-2">Membership, without the hour blocks</h2>
        <div className="snap-row mt-5 lg:mt-8 lg:grid lg:grid-cols-4 lg:gap-4">
          {INCLUDED.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card w-[78%] p-5 sm:w-[46%] lg:w-auto">
              <span className="grid h-9 w-9 place-items-center rounded-md border border-platinum"><Icon size={16} /></span>
              <h3 className="h3 mt-4">{title}</h3>
              <p className="muted mt-1 text-[14px] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Compare: stacked cards on phones, table on desktop */}
      <section className="border-y border-platinum bg-mist">
        <div className="wrap py-10 lg:py-16">
          <p className="eyebrow">Compare</p>
          <h2 className="h2 mt-2">Membership vs a jet card</h2>
          <div className="mt-5 space-y-3 lg:hidden">
            {COMPARE.map(([row, m, c]) => (
              <div key={row} className="card p-4">
                <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-palladium">{row}</p>
                <p className="mt-2 flex gap-2 text-[14px]"><Check size={16} className="mt-0.5 text-flight" /><span><b>EXJET:</b> {m}</span></p>
                <p className="muted mt-1 pl-6 text-[14px]">Jet card: {c}</p>
              </div>
            ))}
          </div>
          <div className="card mt-8 hidden overflow-hidden lg:block">
            <div className="grid grid-cols-[200px_1fr_1fr] border-b border-platinum bg-white text-[12px] font-medium uppercase tracking-[0.06em] text-palladium">
              <span className="px-5 py-3" /><span className="px-5 py-3 text-ink">EXJET Membership</span><span className="px-5 py-3">Typical jet card</span>
            </div>
            {COMPARE.map(([row, m, c]) => (
              <div key={row} className="grid grid-cols-[200px_1fr_1fr] border-b border-platinum text-[15px] last:border-b-0">
                <span className="px-5 py-4 font-medium">{row}</span>
                <span className="flex items-center gap-2 px-5 py-4"><Check size={16} className="text-flight" />{m}</span>
                <span className="muted px-5 py-4">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Apply + FAQ */}
      <section id="apply" className="wrap grid scroll-mt-20 gap-10 py-10 lg:grid-cols-[1fr_380px] lg:py-16">
        <div>
          <p className="eyebrow">Apply</p>
          <h2 className="h2 mt-2">Apply for membership</h2>
          <p className="muted mt-2 max-w-xl text-[15px]">The charter desk replies from {MEMBERSHIP.inbox} with the membership agreement. Nothing is charged until you sign it.</p>
          <div className="mt-6">
            <InquiryForm service="membership" submitLabel="Send application" inboxLabel={MEMBERSHIP.inbox}
              hidden={{ plan: `${MEMBERSHIP.name}, ${MEMBERSHIP.feeLabel} a ${MEMBERSHIP.period}` }}
              fields={[
                { name: "annual_hours", label: "Hours you fly a year", type: "select", options: ["Under 25", "25 to 50", "50 to 100", "Over 100"] },
                { name: "aircraft_class", label: "Usual aircraft class", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range", "Not sure"] },
                { name: "home_airport", label: "Home airport" },
                { name: "referred_by", label: "Referred by a member (optional)" },
              ]}
              defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
          </div>
        </div>
        <aside className="space-y-3">
          <h3 className="h3">Questions</h3>
          {FAQ.map((f) => (
            <details key={f.q} className="card group p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-medium">{f.q}<Plane size={14} className="shrink-0 text-palladium transition group-open:rotate-90" /></summary>
              <p className="muted mt-2 text-[14px] leading-relaxed">{f.a}</p>
            </details>
          ))}
          <p className="flex gap-2 pt-2 text-[12px] text-graphite"><ShieldCheck size={14} className="mt-0.5" />EXJET is a marketplace booking platform and does not operate aircraft.</p>
          <p className="flex gap-2 text-[12px] text-graphite"><Gauge size={14} className="mt-0.5" />Member rates are quoted per trip and exclude 7.5% federal excise tax.</p>
        </aside>
      </section>

      {/* Sticky apply bar on phones */}
      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-platinum bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div><p className="code font-semibold">{MEMBERSHIP.feeLabel} / {MEMBERSHIP.period}</p><p className="muted text-[12px]">Wholesale rates, no hourly cap</p></div>
          <a href="#apply" className="btn-primary">Apply</a>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
