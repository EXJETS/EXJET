import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Accessibility", description: "EXJET's accessibility commitment for exjet.com and how to get help.", alternates: { canonical: "/legal/accessibility" } };

const SECTIONS: LegalSection[] = [
  { title: "Our standard", body: ["We design exjet.com to meet the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. That covers text alternatives for images, full keyboard use, visible focus, readable contrast, labeled form fields, clear errors and pages that work when zoomed to 200%."] },
  { title: "What we do", body: [["Accessibility checks are part of every release.", "Forms announce errors to screen readers.", "Motion is reduced when your device asks for it.", "Booking steps use standard buttons and fields that work from the keyboard."]] },
  { title: "Status", body: ["exjet.com is partially conformant with WCAG 2.1 AA: most of the site meets the standard, and we are still testing some pages with screen readers. Maps of routes are visual; the airports, distance and time are also given in text."] },
  { title: "Getting help", body: ["If any part of the site is hard to use, email charter@exjet.com with the subject Accessibility. We reply within 2 business days, will take your request by email or phone, and fix the issue."] },
  { title: "Help on board", body: ["Tell us about any mobility, medical or service animal needs when you request a trip. The operator confirms what the aircraft and crew can provide before you sign."] },
  { title: "Review", body: ["This statement was last reviewed on December 20, 2026."] },
];

export default function AccessibilityPage() {
  return <LegalDoc title="Accessibility" path="/legal/accessibility" intro="EXJET wants every client to search, book and travel with ease." sections={SECTIONS} />;
}
