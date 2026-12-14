import { type IconType, JetEmptyLeg, JetFractional, JetLease, JetMember, JetProfile, JetSale } from "@/components/icons";

// EXJET services. On Dec 14 2026 EXJET narrowed what the site shows to three:
// Charter, Empty legs, and Aircraft sales and acquisitions. Dry lease,
// Fractional and Membership stay in the code but are not shown or indexed.
export type SiteServiceKey = "charter" | "empty-legs" | "dry-lease" | "fractional" | "membership" | "sale";
export type SiteService = { key: SiteServiceKey; label: string; href: string; line: string; icon: IconType };

export const ALL_SERVICES: SiteService[] = [
  { key: "charter", label: "Charter", href: "/private-jet-charter", line: "Search, compare and book any aircraft.", icon: JetProfile },
  { key: "empty-legs", label: "Empty legs", href: "/empty-legs", line: "One way flights as operators release them.", icon: JetEmptyLeg },
  { key: "sale", label: "Aircraft sales & acquisitions", href: "/jets-for-sale", line: "Auctions, private sales and buyer search.", icon: JetSale },
  { key: "dry-lease", label: "Dry lease", href: "/dry-lease", line: "The aircraft alone, under your operation.", icon: JetLease },
  { key: "fractional", label: "Fractional", href: "/fractional", line: "A share of an aircraft, sized to your hours.", icon: JetFractional },
  { key: "membership", label: "Membership", href: "/membership", line: "Founding members from $25,000.", icon: JetMember },
];

/** Shown everywhere services appear: navigation, footer, services page, home and sitemap. */
export const SHOWN_SERVICE_KEYS: SiteServiceKey[] = ["charter", "empty-legs", "sale"];
export const SITE_SERVICES: SiteService[] = ALL_SERVICES.filter((s) => SHOWN_SERVICE_KEYS.includes(s.key));
