import { type IconType, JetCargo, JetEmptyLeg, JetGroup, JetFractional, JetLease, JetManage, JetMember, JetProfile, JetSale } from "@/components/icons";

// EXJET services. On Dec 18 2026 EXJET set the site's services to four: Charter, Empty legs
// (shown as Confirmed one ways; /empty-legs stays), Group charter and Cargo charter.
// Membership, Sales, Management, Dry lease and Fractional stay in the code but are not shown.
export type SiteServiceKey = "charter" | "empty-legs" | "group" | "cargo" | "dry-lease" | "fractional" | "membership" | "sale" | "management";
export type SiteService = { key: SiteServiceKey; label: string; href: string; line: string; icon: IconType };

export const ALL_SERVICES: SiteService[] = [
  { key: "charter", label: "Charter", href: "/private-jet-charter", line: "Any aircraft, any route, quoted in full.", icon: JetProfile },
  { key: "sale", label: "Sales", href: "/jets-for-sale", line: "Acquisitions, private sales and auctions.", icon: JetSale },
  { key: "management", label: "Management", href: "/aircraft-management", line: "Your aircraft, kept to an owner's standard.", icon: JetManage },
  { key: "empty-legs", label: "Confirmed one ways", href: "/empty-legs", line: "Point to point flights, confirmed by the operator.", icon: JetEmptyLeg },
  { key: "group", label: "Group charter", href: "/group-charter", line: "An airliner for your whole group, 50 to 450 seats.", icon: JetGroup },
  { key: "cargo", label: "Cargo charter", href: "/cargo-charter", line: "A dedicated freighter, express to outsize.", icon: JetCargo },
  { key: "dry-lease", label: "Dry lease", href: "/dry-lease", line: "The aircraft alone, under your operation.", icon: JetLease },
  { key: "fractional", label: "Fractional", href: "/fractional", line: "A share of an aircraft, sized to your hours.", icon: JetFractional },
  { key: "membership", label: "Membership", href: "/membership", line: "$75,000 a year. Priority access, fixed terms.", icon: JetMember },
];

/** Shown everywhere services appear: navigation, footer, services page, home and sitemap. */
export const SHOWN_SERVICE_KEYS: SiteServiceKey[] = ["charter", "empty-legs", "group", "cargo"];
/** Confirmed one ways: shown under Charter (hero, charter page, footer), not as a service. */
export const ONE_WAYS = ALL_SERVICES.find((s) => s.key === "empty-legs")!;
export const SITE_SERVICES: SiteService[] = ALL_SERVICES.filter((s) => SHOWN_SERVICE_KEYS.includes(s.key));
