import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";
import { PrivacyChoices } from "./PrivacyChoices";

export const metadata: Metadata = { title: "Your privacy choices", description: "Opt out of the sale or sharing of personal information, Global Privacy Control, and how to access, correct or delete your data.", alternates: { canonical: "/legal/privacy-choices" } };

const SECTIONS: LegalSection[] = [
  { title: "Sale and sharing", body: ["EXJET does not sell personal information and does not share it for cross context behavioral advertising. Your choice above is kept on this browser. If you are signed in, email charter@exjet.com with the subject Privacy request to apply it to your account."] },
  { title: "Global Privacy Control", body: ["If your browser or extension sends a Global Privacy Control signal, we treat it as your opt out without any further step."] },
  { title: "Access, correct or delete", body: ["Email charter@exjet.com with the subject Privacy request, or delete your account from your Account page. The Privacy policy explains timing, verification, authorized agents and appeals."] },
  { title: "Marketing email", body: ["Use the unsubscribe link in any EXJET marketing email, or turn off offers on your Account page. Account, security and trip messages continue while you have an account or an open trip."] },
];

export default function PrivacyChoicesPage() {
  return (
    <LegalDoc title="Your privacy choices" path="/legal/privacy-choices" intro="Control how EXJET uses your personal information." sections={SECTIONS}>
      <PrivacyChoices />
    </LegalDoc>
  );
}
