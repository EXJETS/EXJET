import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Privacy policy", description: "What personal information EXJET collects, how it is used, shared, kept and secured, and your choices and US state privacy rights.", alternates: { canonical: "/legal/privacy" } };

const SECTIONS: LegalSection[] = [
  { title: "Information we collect", body: [[
    "Account details: name, email, mobile number, company and password (stored only as a secure hash).",
    "Verification details: full legal name, date of birth and driver's license information used to confirm your identity.",
    "Trip details: routes, dates, passengers, manifest details, baggage, pets and messages.",
    "Listing details for aircraft sales, including document file names and fingerprints.",
    "Technical data: device, browser, IP address and security logs such as sign in attempts.",
  ]] },
  { title: "How we use it", body: [[
    "To run the platform, verify your identity and prevent fraud.",
    "To send your request to the charter or sales desk and to Operators who can quote it.",
    "To send account, security and trip messages by email and, with your consent, by text.",
    "To meet legal duties, including tax, aviation security and record keeping rules.",
    "To improve the platform. We do not use your trip details to train third party models.",
  ]] },
  { title: "Who we share it with", body: [
    "We share trip and passenger details with the Operator that quotes or flies your trip, because the Operator needs them to plan and operate the flight. We use service providers for hosting, email, text messages and payments under contracts that limit their use of your data. We may share information when the law requires it or to protect people and property. We do not sell personal information for money.",
  ] },
  { title: "How long we keep it", body: ["We keep account and trip records for as long as your account is open and then as long as the law requires, typically seven years for financial and trip records. Verification images are deleted once verification is complete, unless the law requires otherwise."] },
  { title: "Security", body: ["We use encryption in transit, hashed passwords, access controls and audit logs. No system is perfectly secure. Tell us right away at charter@exjet.com if you suspect a problem with your account."] },
  { id: "your-choices", title: "Your choices and US state privacy rights", body: [
    "Depending on where you live, including California, Colorado, Connecticut, Texas, Virginia and other states with consumer privacy laws, you may have the right to:",
    ["Know and access the personal information we hold about you.", "Correct inaccurate information.", "Delete your information, subject to legal exceptions.", "Get a portable copy of your information.", "Opt out of the sale or sharing of personal information and of targeted advertising.", "Limit the use of sensitive personal information.", "Appeal a decision we make about your request."],
    "EXJET does not sell personal information and does not share it for cross context behavioral advertising. We honor Global Privacy Control browser signals as an opt out. To use a right, request deletion from your Account page or email charter@exjet.com with the subject Privacy request. We will verify your identity before acting and will not treat you differently for using your rights. You may use an authorized agent.",
  ] },
  { title: "Text messages", body: ["Reply STOP to any EXJET text to opt out and HELP for help. We do not share your mobile number or text consent with third parties for their marketing."] },
  { title: "Children", body: ["The platform is for adults 18 and older. We do not knowingly collect information from children under 13. Minors may travel only as passengers on a trip booked by an adult."] },
  { title: "Changes and contact", body: ["We will post updates on this page with a new version date. Contact: charter@exjet.com, EXJET LLC, Fort Worth, Texas."] },
];

export default function PrivacyPage() {
  return <LegalDoc title="Privacy policy" path="/legal/privacy" intro="This policy explains what personal information EXJET collects, why, who sees it and the choices you have." sections={SECTIONS} />;
}
