import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Acceptable use policy", description: "Rules for using EXJET: accurate identities and listings, no scraping or booking around the platform, how breaches are enforced and how to report misuse.", alternates: { canonical: "/legal/acceptable-use" } };

const SECTIONS: LegalSection[] = [
  { title: "You may not", body: [[
    "Give false identity, passenger or company information, or book for someone you are not authorized to represent.",
    "Use the platform to transport illegal goods, hazardous materials or anyone evading law enforcement or sanctions.",
    "List an aircraft you do not own or have no written mandate to sell, or upload forged or altered documents.",
    "Contact Operators found through EXJET to book around the platform in breach of these terms.",
    "Scrape, copy or resell listings, prices or Operator data.",
    "Probe, overload or attempt to bypass security, rate limits or verification.",
    "Harass, threaten or abuse crew, staff or other users.",
  ]] },
  { title: "Enforcement", body: ["We may remove content, refuse requests, suspend or close accounts and report activity to authorities when we believe this policy was broken."] },
  { title: "Reporting", body: ["Report misuse to charter@exjet.com. For safety concerns about a flight in progress, contact the Operator directly."] },
];

export default function AcceptableUsePage() {
  return <LegalDoc title="Acceptable use policy" path="/legal/acceptable-use" intro="These rules keep the marketplace safe for clients, Operators and sellers. They are part of the Terms of service." sections={SECTIONS} />;
}
