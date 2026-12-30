import type { Metadata } from "next";
import { PageHead } from "@/components/Section";
import { Steps } from "@/components/brand/Editorial";
import { CharterBand, XSection } from "@/components/x/page";
import { TravelInfo } from "@/components/x/cards";

export const metadata: Metadata = {
  title: "How it works",
  description: "How booking a private jet on EXJET works: search, request quotes, compare certificated operators, accept, sign the operator contract, pay by card or wire and fly.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  { title: "Search", text: "Route, dates, passengers." },
  { title: "Verify once", text: "Confirm email and phone once." },
  { title: "Request quotes", text: "One request to matched operators." },
  { title: "Compare", text: "Aircraft, rating and price side by side." },
  { title: "Accept", text: "Choose one. Others close." },
  { title: "Sign", text: "The operator's charter agreement." },
  { title: "Pay", text: "Card, or wire within 6 days after the trip. The operator holds a card 24 hours before departure." },
  { title: "Fly", text: "Manifest and documents in one place." },
];

export default function HowItWorksPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "HowTo", name: "How to book a private jet on EXJET",
    step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
  };
  return (
    <>
      <PageHead eyebrow="How it works" title="From search to wheels up." intro="Request, confirm, fly. The operator, tail and crew named before you pay." />
      <XSection cap="Jet charter" title="Eight steps, one trip page">
        <Steps steps={STEPS.map((x) => ({ title: x.title, body: x.text }))} />
      </XSection>
      <XSection cap="Before you fly" title="Travel information" href="/help" label="Questions"><TravelInfo /></XSection>
      <CharterBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
