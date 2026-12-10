import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Marketplace disclosure", description: "EXJET is a marketplace booking platform and does not operate aircraft. Read how operators, operational control and contracts work.", alternates: { canonical: "/legal/marketplace" } };

const SECTIONS: LegalSection[] = [
  { title: "EXJET does not operate aircraft", body: [
    "EXJET is a marketplace booking platform. EXJET is not a direct air carrier and does not hold an FAA air carrier certificate. EXJET does not operate aircraft and does not hold operational control of any flight booked through the platform.",
  ] },
  { title: "Who operates your flight", body: [
    "Each flight is operated by the air carrier named in your quote, which holds an FAA Part 135 certificate or a foreign equivalent and has operational control of the flight. The name of the Operator, the aircraft type and, where available, the Operator's safety rating are shown before you accept a quote.",
  ] },
  { title: "Your contract", body: [
    "When you accept a quote you contract with the Operator. The Operator's charter agreement names you, or your company, as the client and sets the payment, cancellation and refund terms. EXJET provides the platform, communications and document tools around that contract.",
  ] },
  { title: "Public charters and shared flights", body: [
    "EXJET does not currently sell individual seats on public charters. If that changes, the public charter disclosures required by 14 CFR Part 380 will be provided before you book.",
  ] },
  { title: "Consumer disclosures", body: [
    "This disclosure is intended to meet the U.S. Department of Transportation rules for air charter brokers and indirect air carriers under 14 CFR Part 295 to the extent they apply. In any advertisement or solicitation, EXJET identifies itself as not being the operator of the aircraft. Complaints about air travel may also be sent to the U.S. Department of Transportation Office of Aviation Consumer Protection.",
  ] },
  { title: "Compensation", body: ["EXJET may receive a fee from the Operator, the client or both for use of the platform. Any fee charged to you is shown in your quote."] },
];

export default function MarketplacePage() {
  return <LegalDoc title="Marketplace disclosure" path="/legal/marketplace" intro="How EXJET, Operators and clients relate to each other on every booking." sections={SECTIONS} />;
}
