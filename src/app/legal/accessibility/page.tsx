import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Accessibility", description: "EXJET's accessibility commitment for exjet.com and how to get help.", alternates: { canonical: "/legal/accessibility" } };

const SECTIONS: LegalSection[] = [
  { title: "Our standard", body: ["We design exjet.com to meet the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA: text alternatives for images, full keyboard use, visible focus, readable contrast and labeled forms."] },
  { title: "Getting help", body: ["If any part of the site is hard to use, email charter@exjet.com with the subject Accessibility. We will help you book by email or phone and fix the issue."] },
  { title: "Help on board", body: ["Tell us about any mobility, medical or service animal needs when you request a trip. The operator confirms what the aircraft and crew can provide before you sign."] },
];

export default function AccessibilityPage() {
  return <LegalDoc title="Accessibility" path="/legal/accessibility" intro="EXJET wants every client to search, book and travel with ease." sections={SECTIONS} />;
}
