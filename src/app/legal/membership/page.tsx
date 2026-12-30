import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";
import { DAMAGE_COVER_LINE, DAMAGE_COVER_TERMS, MEMBERSHIP, MID_FEE, MID_TOTAL, PLANS_LINE, TERM_FEE, TERM_TOTAL } from "@/lib/membership";
const usd = (n: number) => "$" + n.toLocaleString("en-US");
import { SALES_FEE } from "@/lib/sales-fee";
import { SALES_SHOWN } from "@/lib/site-services";

export const metadata: Metadata = { title: "Membership and advisory terms", description: `EXJET Membership: three plans (${PLANS_LINE}), no automatic renewal, cancellation and refunds. Membership terms.`, alternates: { canonical: "/legal/membership" } };

// Draft for counsel. Refund windows below are proposed defaults pending EXJET's decision.
const SECTIONS: LegalSection[] = [
  { title: "Price and term", body: [`${MEMBERSHIP.name} has three plans: ${PLANS_LINE}. The 1 year plan is paid in full when you sign the membership agreement. The 3 year plan is ${usd(MID_FEE)} a year, paid as ${usd(MID_TOTAL)} in full when you sign the membership agreement. The 5 year plan is ${usd(TERM_FEE)} a year, paid as ${usd(TERM_TOTAL)} in full when you sign the membership agreement. The price includes no flights. Members pay the Operator directly for each flight, at the rate on the Operator's quote and under the Operator's charter agreement, with all taxes and fees shown in each quote. EXJET collects only the membership fee.`] },
  { title: "No automatic renewal", body: ["Membership does not renew by itself and never charges you again without your signed agreement. We will remind you by email at least 30 days before your term ends."] },
  { title: "What members receive", body: [[
    "Wholesale operator rates on charter, quoted per trip.",
    "Access to confirmed one ways.",
    ...(SALES_SHOWN ? ["On and off market aircraft data and intelligence for sales and acquisitions."] : []),
    DAMAGE_COVER_LINE,
  ], "Rates and one ways depend on operator availability. Membership does not guarantee an aircraft on any date."] },
  { title: "Incidental damage cover", body: [DAMAGE_COVER_TERMS] },
  { title: "Cancellation and refunds", body: [[
    "Within 14 days of signing, if you have not booked a flight or used member rates: full refund.",
    "After 14 days or after first use: the fee is earned and not refundable, except as below or as the law requires.",
    "If EXJET ends the membership program or materially reduces member benefits: a pro rata refund for the unused full months of your term.",
    "If EXJET ends your membership for your breach of the Terms of service: no refund.",
  ], "Refunds go to the original payment method within 20 days. Email charter@exjet.com with the subject Membership."] },
  { title: "Who may join", body: ["Membership is by application, for adults 18 and older and for companies through an authorized officer. Membership is personal to the member, or to the named company and its listed travelers, and cannot be transferred or resold."] },
  ...(!SALES_SHOWN ? [] : [{ title: "Aircraft sales and acquisition", body: [
    `EXJET's sales and acquisition fee is ${SALES_FEE.flatLabel} flat or ${SALES_FEE.pctLabel} of the purchase price, whichever is greater. It is due at closing and only if the transaction closes. The signed engagement agreement for each aircraft governs scope, exclusivity, expenses and fee.`,
    "EXJET does not take title to aircraft, does not hold escrow funds, and does not provide legal, tax, financing or securities advice. Buyers arrange their own pre purchase inspection, title search, escrow and counsel. Listing data comes from sellers and third parties and is not guaranteed.",
  ] }]),
  { title: "Part of the Terms", body: ["These terms form part of the Terms of service. If they conflict, the signed membership or engagement agreement controls."] },
];

export default function MembershipTermsPage() {
  return <LegalDoc title="Membership and advisory terms" path="/legal/membership" intro={SALES_SHOWN ? "Price, term, renewal and refunds for EXJET Membership, and the fee for aircraft sales and acquisition." : "Price, term, renewal and refunds for EXJET Membership."} sections={SECTIONS} />;
}
