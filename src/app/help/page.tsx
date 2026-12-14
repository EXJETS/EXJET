import { ChevronDown } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "Help center",
  description: "Answers about booking private jets on EXJET: quotes, verification, payment, cancellation, safety ratings, pets, baggage and listing an aircraft for sale.",
  alternates: { canonical: "/help" },
};

const GROUPS: { title: string; faqs: [string, string][] }[] = [
  {
    title: "Booking",
    faqs: [
      ["How do I book a jet?", "Search your route, pick an aircraft or a category, and send a request. Quotes from certificated operators appear in your trip. Accept the one you want and sign the operator's charter agreement."],
      ["How fast do quotes arrive?", "The charter desk aims to send quotes within two hours during business hours. You can follow the status in your trip at any time."],
      ["Can I book one way, round trip or multi leg?", "Yes. All three trip types are available in search and in the request form."],
      ["Who operates my flight?", "The FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract. EXJET does not operate aircraft or hold operational control."],
    ],
  },
  {
    title: "Account and verification",
    faqs: [
      ["Why do I need to confirm my email and phone?", "We send a one time code to your email and to your phone. A request can only be sent once both are confirmed. This protects clients and operators. A driver's license is only needed to list an aircraft for sale."],
      ["Do I need to be 18?", "Yes. You must be 18 or older to create an account."],
      ["How do I delete my account?", "Go to Account, then Privacy, and request deletion. Some records are kept as the law requires."],
    ],
  },
  {
    title: "Payment and cancellation",
    faqs: [
      ["How do I pay?", "Payment terms are set in the operator's charter agreement. The test version of this site does not take payments."],
      ["What is the cancellation policy?", "Cancellation follows the operator's contract for your trip. The terms are shown with each quote before you accept."],
    ],
  },
  {
    title: "On board",
    faqs: [
      ["Can I bring my pet?", "Many operators accept pets. Add pets to your request and the quote confirms the operator's policy."],
      ["How much baggage can I bring?", "It depends on the aircraft. Add bag counts and sizes to your request so the operator can confirm space."],
      ["What do the safety ratings mean?", "Ratings show the operator's third party audit level when the operator shares it. Not rated means no rating was supplied, not that the operator is unsafe."],
    ],
  },
  {
    title: "Aircraft sales",
    faqs: [
      ["How do I list a jet for sale?", "Create an account, complete verification and submit the listing with proof of ownership, a sales mandate and maintenance records. Approved types only."],
      ["When does a listing go live?", "After the team checks the documents. You will hear from sales@exjet.com."],
    ],
  },
];

export default function HelpPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) => g.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))),
  };
  return (
    <>
      <PageHead eyebrow="Help center" title="How can we help?" intro="Quick answers about booking, verification, payment and listings." />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Help topics" className="hidden lg:block">
          <ul className="sticky top-24 space-y-1">
            {GROUPS.map((g) => <li key={g.title}><a href={`#${g.title.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="block border-l border-platinum px-3 py-2 text-[13px] text-graphite hover:border-ink hover:text-ink">{g.title}</a></li>)}
          </ul>
        </nav>
        <div className="space-y-10">
          {GROUPS.map((g) => (
            <section key={g.title} id={g.title.toLowerCase().replace(/[^a-z]+/g, "-")} className="scroll-mt-24">
              <h2 className="h2">{g.title}</h2>
              <div className="mt-4 divide-y divide-platinum border-y border-platinum">
                {g.faqs.map(([q, a]) => (
                  <details key={q} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">{q}<ChevronDown size={16} className="shrink-0 text-palladium transition group-open:rotate-180" /></summary>
                    <p className="muted mt-2 max-w-2xl text-[15px] leading-relaxed">{a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <div className="rounded-lg bg-mist p-6">
            <p className="font-semibold">Still need help?</p>
            <p className="muted mt-1 text-[15px]">Send us a message and we will reply by email.</p>
            <Link href="/contact" className="btn-primary mt-4">Contact EXJET</Link>
          </div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
