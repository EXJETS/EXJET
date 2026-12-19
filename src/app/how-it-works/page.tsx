import type { Metadata } from "next";
import Link from "next/link";
import { Search, Send, Scale, CheckCircle2, FileSignature, UserCheck, ArrowRight } from "@/components/icons";
import { JetDeparture } from "@/components/icons";
import { PageHead } from "@/components/Section";

export const metadata: Metadata = {
  title: "How it works",
  description: "How booking a private jet on EXJET works: search, request quotes, compare certificated operators, accept, sign the operator contract and fly.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  { icon: Search, title: "Search", text: "Route, dates, passengers." },
  { icon: UserCheck, title: "Verify once", text: "Confirm email and phone once." },
  { icon: Send, title: "Request quotes", text: "One request to matched operators." },
  { icon: Scale, title: "Compare", text: "Aircraft, rating and price side by side." },
  { icon: CheckCircle2, title: "Accept", text: "Choose one. Others close." },
  { icon: FileSignature, title: "Sign", text: "The operator's charter agreement." },
  { icon: JetDeparture, title: "Fly", text: "Manifest and documents in one place." },
];

export default function HowItWorksPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "HowTo", name: "How to book a private jet on EXJET",
    step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
  };
  return (
    <>
      <PageHead eyebrow="How it works" title="From search to wheels up" intro="Seven steps. One trip page. Nothing left to chance." />
      <div className="wrap py-12">
        <ol className="relative space-y-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card flex gap-4 p-5 sm:p-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-mist"><s.icon size={21} /></span>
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
