import type { Metadata } from "next";
import Link from "next/link";
import { Search, Send, Scale, CheckCircle2, FileSignature, PlaneTakeoff, UserCheck, ArrowRight } from "lucide-react";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "How it works",
  description: "How booking a private jet on EXJET works: search, request quotes, compare certificated operators, accept, sign the operator contract and fly.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  { icon: Search, title: "Search", text: "Enter your route, dates and passengers. Browse aircraft by category, seats, range and amenities." },
  { icon: UserCheck, title: "Verify once", text: "Create an account and confirm your email and phone with a one time code. Requests can only be sent from a confirmed account." },
  { icon: Send, title: "Request quotes", text: "Send one request. It goes to the charter desk and matching operators within minutes." },
  { icon: Scale, title: "Compare", text: "See aircraft type, year, seats, operator safety rating and all in price side by side in your trip." },
  { icon: CheckCircle2, title: "Accept", text: "Accept the quote you want. Other quotes close automatically." },
  { icon: FileSignature, title: "Contract with the operator", text: "The operator's charter agreement names you as the client. Payment and cancellation follow that contract." },
  { icon: PlaneTakeoff, title: "Fly", text: "Manifest, messages and trip documents stay in one place, from request to landing." },
];

export default function HowItWorksPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "HowTo", name: "How to book a private jet on EXJET",
    step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
  };
  return (
    <>
      <PageHead eyebrow="How it works" title="From search to wheels up" intro="Book a private jet the way you book a car or a stay: search, compare, request and track every step in your trip." />
      <div className="wrap py-12">
        <ol className="relative space-y-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card flex gap-4 p-5 sm:p-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist"><s.icon size={21} /></span>
              <div>
                <p className="eyebrow">Step {i + 1}</p>
                <h2 className="h3 mt-1">{s.title}</h2>
                <p className="muted mt-1 text-[15px] leading-relaxed">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/book" className="btn-primary">Book a jet <ArrowRight size={16} /></Link>
          <Link href="/help" className="btn-secondary">Questions and answers</Link>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
