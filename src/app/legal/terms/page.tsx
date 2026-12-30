import type { Metadata } from "next";
import { TAX_LINE } from "@/lib/pricing";
import { NOTICE_LINE, WIRE_LINE } from "@/lib/booking-terms";
import { SALES_SHOWN, CONCIERGE_SHOWN } from "@/lib/site-services";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Terms of service", description: "The terms for using exjet.com and EXJET, an air charter broker: accounts, quotes, payments, passenger duties and operator safety ratings.", alternates: { canonical: "/legal/terms" } };

const SECTIONS: LegalSection[] = [
  { title: "Who we are and what we do", body: [
    "EXJET LLC (\"EXJET\", \"we\") is an air charter broker under 14 CFR Part 295. EXJET arranges single entity charter flights, where one client charters the whole aircraft, with FAA certificated air carriers. EXJET is not a direct air carrier and not an aircraft operator. The capacity in which EXJET acts on your trip is stated in your quote and charter agreement. EXJET does not own, lease out for flight, crew or maintain aircraft offered through the platform for charter, and EXJET never holds operational control of any flight.",
    "Every charter flight is operated by the FAA certificated air carrier operating under 14 CFR Part 135, or the foreign equivalent, named in your quote and contract (the \"Operator\"). The Operator holds operational control and is responsible for the safety and conduct of the flight.",
  ] },
  { title: "Eligibility", body: [[
    "You must be at least 18 years old and able to form a binding contract. exjet.com is not directed to children under 13.",
    "You must complete verification before you request a trip: a verified email address, a verified mobile number, and your full legal name and date of birth matched to a government issued driver's license.",
    "You may not use the platform if you are on a US government restricted party list, or on behalf of anyone who is.",
    "If you act for a company, you confirm you are authorized to bind it.",
  ]] },
  { title: "Your account", body: [
    "Keep your credentials private and tell us right away at charter@exjet.com if you think your account was used without permission. You are responsible for activity under your account. We may suspend or close accounts that give false information, fail verification, or break these terms.",
  ] },
  { title: "Requests, quotes and contracts", body: [
    `Booking notice: ${NOTICE_LINE}`,
    "A request for quote is not a booking. Quotes come from Operators and show the aircraft type, operator name, price and the terms that apply. Prices, availability and aircraft are not guaranteed until the Operator confirms them in writing.",
    "When you accept a quote you enter into a charter agreement directly with the Operator. The Operator's charter agreement names you, or the company you represent, as the client. That agreement, not these terms, governs the flight, including payment, taxes and fees, passenger and baggage limits, delays, substitutions, refunds and cancellation.",
    "Cancellation and refund rights follow the Operator's contract for your trip and the Refund policy, which forms part of these terms. If a flight cannot be performed, EXJET refunds the amounts it collected for that flight as the Refund policy and 14 CFR 295.26 require.",
    "Before you contract for a flight, EXJET discloses the operating air carrier, EXJET's role, the total price, fees paid to others and EXJET's liability insurance, as 14 CFR 295.24 requires. If that information changes and EXJET does not tell you within a reasonable time, you may cancel and receive a full refund.",
  ] },
  { title: "Payments", body: [
    "Where payment is collected through the platform, EXJET or its payment processor collects it as limited payment collection agent for the Operator, and payment to EXJET satisfies your obligation to the Operator for that amount. Applicable federal excise tax, segment fees and international fees are shown in the quote. The test version of this site does not collect payments.",
    `Trips may be paid by card or by wire. ${WIRE_LINE}`,
    "EXJET members pay the Operator directly for each flight. For member flights EXJET collects only the membership fee, not the flight price.",
  ] },
  { title: "Prices, taxes and fees", body: [
    TAX_LINE,
    "Prices shown on exjet.com before a quote are estimates for the aircraft category and route. The quote shows the total price, including the 7.5% federal excise tax, segment and international fees and any EXJET fee. Fees you pay others directly, such as de icing or hangar fees, are listed or estimated in the quote. Nothing is charged until you sign.",
  ] },
  { title: SALES_SHOWN ? "Membership and aircraft sales" : "Membership", body: [
    SALES_SHOWN ? "EXJET Membership and aircraft sales and acquisition engagements are governed by the Membership and advisory terms, which form part of these terms, and by the agreement you sign." : "EXJET Membership is governed by the Membership and advisory terms, which form part of these terms, and by the agreement you sign.",
  ] },
  // Dec 25 2026: shown again with the concierge.
  ...(CONCIERGE_SHOWN ? [  { id: "concierge", title: "Hotels, rental cars, chauffeur and trip bundles", body: [
    "When you ask EXJET to arrange a hotel, rental car or chauffeur, EXJET acts as your agent and passes your request to independent providers. EXJET does not own or operate hotels, vehicles or chauffeur services. Each provider supplies its service on its own terms, rate, deposit, insurance and cancellation policy, which we show you before you confirm.",
    "A trip bundle is one request that covers a charter flight and any of a hotel, rental car and chauffeur. It is not a package with one price: each part is quoted, confirmed and paid on its own terms, the flight under these Terms and each other part under its provider's terms, and cancelling one part does not cancel the others unless the terms of that part say so.",
      "Sending a request holds nothing and costs nothing. A booking is made only when you confirm an option. Payment goes to the provider, or through EXJET where the option says so. Vehicle availability, model and year are confirmed by the provider; rental cars may require a valid license, minimum age and insurance.",
  ] }] : []),
  { title: "Electronic records and signatures", body: [
    "You agree that EXJET may give you notices, quotes, agreements and records electronically, and that your electronic signature is binding. You may ask for a paper copy at charter@exjet.com. Keep your email address current so you receive them.",
  ] },
  { title: "Your responsibilities as a passenger", body: [[
    "Give accurate passenger names, dates of birth and travel document details for every manifest.",
    "Follow the Operator's and crew's instructions, including on baggage, hazardous materials, pets, alcohol and conduct.",
    "Carry valid travel documents and meet entry requirements for every country on your trip.",
    "Do not carry or ask anyone to carry anything illegal.",
  ]] },
  { title: "Operator information and safety ratings", body: [
    "Operator details, safety ratings and aircraft information are supplied by Operators and third party auditors. We present them in good faith but do not guarantee them. A rating of Not rated means no rating was supplied, not that an Operator is unsafe. You may ask the Operator for its certificate and insurance at any time.",
  ] },
  { title: "Text messages", body: [
    "If you give us your mobile number and agree, EXJET will send you account and trip text messages, such as verification codes, quote alerts and schedule updates. Message frequency varies. Message and data rates may apply. Reply STOP to opt out and HELP for help. Consent to marketing texts is optional and is never a condition of using the platform. Carriers are not liable for delayed or undelivered messages.",
  ] },
  ...(SALES_SHOWN ? [{ title: "Aircraft listings for sale", body: [
    "Sellers may list approved aircraft types only. Each listing requires proof of ownership, a signed mandate from the registered owner if the seller is not the owner, and maintenance records. EXJET may refuse or remove any listing. EXJET does not take title to listed aircraft and does not warrant their condition. Buyers must arrange their own pre purchase inspection, title search and escrow.",
  ] }] : []),
  { title: "Acceptable use", body: ["You agree to follow the Acceptable use policy, which forms part of these terms."] },
  { title: "Intellectual property", body: ["The platform, its design, text and software belong to EXJET or its licensors. You may use the platform only for its intended purpose. Aircraft photos may belong to Operators or manufacturers."] },
  { title: "Disclaimers", body: [
    "THE PLATFORM IS PROVIDED \"AS IS\" AND \"AS AVAILABLE\". TO THE FULLEST EXTENT ALLOWED BY LAW, EXJET DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NON INFRINGEMENT. EXJET IS NOT RESPONSIBLE FOR THE ACTS OR OMISSIONS OF ANY OPERATOR, SELLER OR OTHER USER.",
  ] },
  { title: "Limitation of liability", body: [
    "TO THE FULLEST EXTENT ALLOWED BY LAW, EXJET WILL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR LOST PROFITS, AND EXJET'S TOTAL LIABILITY FOR ANY CLAIM IS LIMITED TO THE GREATER OF THE FEES EXJET RECEIVED FROM YOU IN THE 12 MONTHS BEFORE THE CLAIM OR 100 US DOLLARS. Nothing in these terms limits liability that cannot be limited by law.",
  ] },
  { title: "Indemnity", body: ["You agree to defend and indemnify EXJET against claims arising from your breach of these terms, your misuse of the platform, or false information you provide."] },
  { title: "Disputes and governing law", body: [
    "These terms are governed by the laws of the State of Texas and applicable federal law, including federal aviation law. Disputes with EXJET will be resolved by binding individual arbitration in Tarrant County, Texas, except that either party may bring an individual claim in small claims court. You waive any right to a class action. You may opt out of arbitration within 30 days of accepting these terms by writing to charter@exjet.com. Disputes about a flight are between you and the Operator under the Operator's contract.",
  ] },
  { title: "Changes", body: ["We may update these terms. We will show the new version and date on this page and ask you to accept material changes before your next request."] },
];

export default function TermsPage() {
  return <LegalDoc title="Terms of service" path="/legal/terms" intro="These terms govern your use of exjet.com. By creating an account or sending a request you accept them." sections={SECTIONS} />;
}
