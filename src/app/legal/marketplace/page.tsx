import type { Metadata } from "next";
import { TAX_LINE } from "@/lib/pricing";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Air charter broker disclosure", description: "EXJET is an air charter broker, not a direct air carrier. How operators, operational control and contracts work.", alternates: { canonical: "/legal/marketplace" } };

const SECTIONS: LegalSection[] = [
  { title: "EXJET is an air charter broker", body: [
    "EXJET LLC is an air charter broker under 14 CFR Part 295. EXJET is not a direct air carrier and does not hold an FAA air carrier certificate. EXJET does not operate aircraft and does not hold operational control of any flight booked through the platform.",
  ] },
  { title: "Who operates your flight", body: [
    "Each flight is operated by the air carrier named in your quote, which holds an FAA Part 135 certificate or a foreign equivalent and has operational control of the flight. The name of the Operator, the aircraft type and, where available, the Operator's safety rating are shown before you accept a quote.",
  ] },
  { title: "Your contract", body: [
    "When you accept a quote you contract with the Operator. The Operator's charter agreement names you, or your company, as the client and sets the payment, cancellation and refund terms. EXJET provides the platform, communications and document tools around that contract.",
  ] },
  { title: "Whole aircraft only", body: [
    "Every EXJET charter, including confirmed one ways, is a single entity charter: one client charters the whole aircraft and pays for it. EXJET does not sell individual seats or organize public charters under 14 CFR Part 380.",
  ] },
  { title: "Consumer disclosures", body: [
    "Before you contract for a flight, EXJET discloses the operating air carrier's legal name and any trade name, EXJET's role, and whether EXJET carries liability insurance and its limits. On request, EXJET also discloses any business ties with the operator, the total price with all taxes and fees, and any fees you pay others directly (14 CFR 295.24). In every advertisement, web page and solicitation, EXJET states that it is an air charter broker and not a direct air carrier (14 CFR 295.23). Complaints about air travel may also be sent to the U.S. Department of Transportation Office of Aviation Consumer Protection.",
  ] },
  { title: "Insurance and EXJET's role on your trip", body: [
    "Each quote states whether EXJET acts as your agent or as the operator's agent on that trip, any business tie with the operator that could affect its selection, and whether EXJET carries liability insurance covering you, your passengers and your property, with its limits.",
  ] },
  { title: "Advertised prices", body: [
    "Any price EXJET advertises is the total you pay, including all government taxes and fees that apply. " + TAX_LINE + " Prices marked as estimates are for the aircraft category and route; the quote sets the final total before you sign.",
  ] },
  { title: "Aircraft shown on exjet.com", body: [
    "Aircraft shown on exjet.com illustrate types available through operators EXJET works with. The operator's legal name is given on your quote, before you sign. Photos show the aircraft type and may not show the exact aircraft quoted.",
  ] },
  { title: "Compensation", body: ["EXJET may receive a fee from the Operator, the client or both for use of the platform. Any fee charged to you is shown in your quote."] },
];

export default function MarketplacePage() {
  return <LegalDoc title="Air charter broker disclosure" path="/legal/marketplace" intro="EXJET's role, the operator's role and what EXJET discloses before you book." sections={SECTIONS} />;
}
