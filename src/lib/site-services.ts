import { type IconType, JetEmptyLeg, JetFractional, JetLease, JetManage, JetMember, JetProfile, JetSale } from "@/components/icons";

// EXJET services. On Dec 16 2026 EXJET set the site's services to three: Charter, Sales and
// Management. One way flights (the old empty legs) sit under Charter as "Confirmed one ways";
// the /empty-legs address stays so links and flows keep working. Dry lease, Fractional and
// Membership stay in the code but are not shown or indexed.
export type SiteServiceKey = "charter" | "empty-legs" | "dry-lease" | "fractional" | "membership" | "sale" | "management";
export type SiteService = { key: SiteServiceKey; label: string; href: string; line: string; icon: IconType };

export const ALL_SERVICES: SiteService[] = [
  { key: "charter", label: "Charter", href: "/private-jet-charter", line: "Any aircraft, any route, quoted in full.", icon: JetProfile },
  { key: "sale", label: "Sales", href: "/jets-for-sale", line: "Acquisitions, private sales and auctions.", icon: JetSale },
  { key: "management", label: "Management", href: "/aircraft-management", line: "Your aircraft, kept to an owner's standard.", icon: JetManage },
  { key: "empty-legs", label: "Confirmed one ways", href: "/empty-legs", line: "Point to point flights, confirmed by the operator.", icon: JetEmptyLeg },
  { key: "dry-lease", label: "Dry lease", href: "/dry-lease", line: "The aircraft alone, under your operation.", icon: JetLease },
  { key: "fractional", label: "Fractional", href: "/fractional", line: "A share of an aircraft, sized to your hours.", icon: JetFractional },
  { key: "membership", label: "Membership", href: "/membership", line: "Founding members from $25,000.", icon: JetMember },
];

/** Shown everywhere services appear: navigation, footer, services page, home and sitemap. */
export const SHOWN_SERVICE_KEYS: SiteServiceKey[] = ["charter", "sale", "management"];
/** Confirmed one ways: shown under Charter (hero, charter page, footer), not as a service. */
export const ONE_WAYS = ALL_SERVICES.find((s) => s.key === "empty-legs")!;
export const SITE_SERVICES: SiteService[] = ALL_SERVICES.filter((s) => SHOWN_SERVICE_KEYS.includes(s.key));
