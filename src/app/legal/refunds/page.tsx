import type { Metadata } from "next";
import { SALES_SHOWN } from "@/lib/site-services";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Refund policy", description: "Cancellations and refunds for charters arranged by EXJET, an air charter broker.", alternates: { canonical: "/legal/refunds" } };

// Draft for aviation counsel. Built to 14 CFR 295.24(c), 295.24(f) and 295.26.
const SECTIONS: LegalSection[] = [
  { title: "Before you sign", body: ["Requests and quotes are free. Nothing is charged until you sign the charter agreement and pay."] },
  { title: "Cancelling a booked flight", body: ["The operator's charter agreement sets the cancellation schedule for your trip. It is shown in full before you sign, and the amount due at each point is stated in it."] },
  { title: "If the flight cannot be performed", body: ["If the operator cancels, or the flight cannot be performed for a reason that is not yours, EXJET refunds what it collected for that flight. Card payments are credited to the card within 7 business days. Bank transfer and check payments are refunded within 20 days of a complete refund request."] },
  { title: "If required disclosures are late", body: ["If information EXJET must disclose before your flight changes, or reaches EXJET after you contract, and EXJET does not give it to you within a reasonable time, you may cancel and receive a full refund of what you paid for the charter and related services. If it changes after the trip starts, you may cancel the rest of the trip and receive a refund for services not yet provided."] },
  { title: "Confirmed one ways", body: ["A one way follows the operator's schedule. If the operator cancels or moves it before departure, you receive a full refund."] },
  { title: "Membership", body: ["Membership can be cancelled for a full refund within 14 days of signing if you have not booked a flight or used member rates. After that the fee is earned, except as the Membership and advisory terms provide."] },
  ...(SALES_SHOWN ? [{ title: "Aircraft sales and acquisition", body: ["The sales and acquisition fee is due only if the transaction closes. Nothing is refundable once a closing has occurred, unless the engagement agreement says otherwise."] }] : []),
  { title: "How to ask", body: ["Email charter@exjet.com with your trip reference and the subject Refund request. You may also contact the U.S. Department of Transportation Office of Aviation Consumer Protection."] },
];

export default function RefundsPage() {
  return <LegalDoc title="Refund policy" path="/legal/refunds" intro="How cancellations and refunds work for charters EXJET arranges, membership and aircraft engagements." sections={SECTIONS} />;
}
