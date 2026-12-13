import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Cookie policy", description: "The cookies EXJET uses on exjet.com: strictly necessary cookies, third party content, analytics and advertising, and how to control them.", alternates: { canonical: "/legal/cookies" } };

const SECTIONS: LegalSection[] = [
  { title: "Strictly necessary cookies", body: ["We use a secure session cookie named exjet_session to keep you signed in. It expires after 12 hours. The site cannot work without it, so it cannot be turned off."] },
  { title: "Third party content", body: ["The Find a flight page uses EXJET's own search and loads no third party aircraft search."] },
  { title: "Analytics and advertising", body: ["The test version of this site does not use analytics or advertising cookies. If we add them, we will ask for your consent where the law requires it and honor Global Privacy Control signals."] },
  { title: "Your controls", body: ["You can block or delete cookies in your browser settings. Blocking the session cookie will sign you out."] },
];

export default function CookiesPage() {
  return <LegalDoc title="Cookie policy" path="/legal/cookies" intro="EXJET keeps cookies to the minimum the platform needs." sections={SECTIONS} />;
}
