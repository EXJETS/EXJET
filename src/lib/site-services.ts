import { type IconType, JetEmptyLeg, JetFractional, JetLease, JetMember, JetProfile, JetSale } from "@/components/icons/jet";

// The six EXJET services, set by EXJET on Dec 13 2026. Strictly these, in this order,
// everywhere services appear: navigation, footer, services page, home and sitemap.
export type SiteServiceKey = "charter" | "empty-legs" | "dry-lease" | "fractional" | "membership" | "sale";

export const SITE_SERVICES: { key: SiteServiceKey; label: string; href: string; line: string; icon: IconType }[] = [
  { key: "charter", label: "Jet charter", href: "/private-jet-charter", line: "Any jet, any airport, on your schedule.", icon: JetProfile },
  { key: "empty-legs", label: "Empty legs", href: "/empty-legs", line: "One way flights as operators release them.", icon: JetEmptyLeg },
  { key: "dry-lease", label: "Dry lease", href: "/dry-lease", line: "The aircraft alone, under your operation.", icon: JetLease },
  { key: "fractional", label: "Fractional", href: "/fractional", line: "A share of an aircraft, sized to your hours.", icon: JetFractional },
  { key: "membership", label: "Membership", href: "/membership", line: "Founding members from $25,000.", icon: JetMember },
  { key: "sale", label: "Aircraft for sale", href: "/jets-for-sale", line: "Verified listings. Confidential acquisitions.", icon: JetSale },
];
