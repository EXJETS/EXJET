import { type IconType, MapPin, Building2, JetCargo, JetChauffeur, JetEmptyLeg, JetGroup, JetFractional, JetLease, JetManage, JetMember, JetProfile, JetSale } from "@/components/icons";

// EXJET services, set by EXJET on Dec 20 2026, in this order: Jet charter, Empty legs (shown
// as Confirmed one ways; /empty-legs stays), Membership. Dec 21 2026 (3:10 PM): "That's all we're
// offering": Aircraft sales & acquisitions is hidden, not deleted. Add "sale" back to show it.
// Group charter, Cargo charter, Management, Dry lease and Fractional stay in the code, not shown.
// Dec 23 2026 (EXJET: "EXJET is like an OTA but for uhnwi so there needs to be a hotels rental cars and
// chauffeur service", "Think of it like a consierge", "And jet sales and acquisition"): Concierge
// (hotels, rental cars, chauffeur, arranged on request) and Aircraft sales & acquisitions are shown.
import { PLANS_LINE } from "./membership";
import { type SiteServiceKey, SHOWN_SERVICE_KEYS, SALES_SHOWN, CONCIERGE_SHOWN } from "./site-flags";
export { type SiteServiceKey, SHOWN_SERVICE_KEYS, SALES_SHOWN, CONCIERGE_SHOWN };
export type SiteService = { key: SiteServiceKey; label: string; href: string; line: string; icon: IconType };

export const ALL_SERVICES: SiteService[] = [
  // Dec 30 2026: the five services in EXJET's order. "All at wholesale rates except for aircraft sales and acquisitions".
  { key: "charter", label: "Aircraft sourcing", href: "/private-jet-charter", line: "On demand charter: any aircraft, any route, quoted in full. Members fly at wholesale rates.", icon: JetProfile },
  { key: "empty-legs", label: "Confirmed one ways", href: "/empty-legs", line: "Point to point flights, confirmed by the operator. Members book at wholesale rates.", icon: JetEmptyLeg },
  { key: "chauffeur", label: "Chauffeur service", href: "/services#chauffeur", line: "Arranged with your trip. Members get wholesale rates, shown on the quote.", icon: JetChauffeur },
  { key: "door", label: "Door to door coordination", href: "/services#door-to-door", line: "Your trip planned from door to door by one desk. Members get wholesale rates, shown on the quote.", icon: MapPin },
  { key: "membership", label: "Membership", href: "/membership", line: `${PLANS_LINE}. Wholesale operator rates, every confirmed one way and up to $5,000 a year of damage cover.`, icon: JetMember },
  { key: "concierge", label: "Concierge", href: "/concierge", line: "Hotels, rental cars and chauffeurs, arranged around your flight.", icon: Building2 },
  { key: "bundle", label: "Trip bundle", href: "/trip-bundle", line: "Jet, hotel, rental car and chauffeur in one request.", icon: JetChauffeur },
  { key: "sale", label: "Aircraft sales & acquisition data", href: "/jets-for-sale", line: "On and off market aircraft data, private sales and searches. $150,000 or 2%, whichever is greater, not wholesale rates.", icon: JetSale },
  { key: "group", label: "Group charter", href: "/group-charter", line: "An airliner for your whole group, 50 to 450 seats.", icon: JetGroup },
  { key: "cargo", label: "Cargo charter", href: "/cargo-charter", line: "A dedicated freighter, B737 to B747.", icon: JetCargo },
  { key: "management", label: "Management", href: "/aircraft-management", line: "Your aircraft, kept to an owner's standard.", icon: JetManage },
  { key: "dry-lease", label: "Dry lease", href: "/dry-lease", line: "The aircraft alone, under your operation.", icon: JetLease },
  { key: "fractional", label: "Fractional", href: "/fractional", line: "A share of an aircraft, sized to your hours.", icon: JetFractional },
];

/** Shown everywhere services appear: navigation, footer, services page, home and sitemap. */
// Dec 25 2026 (EXJET: "Leave the website just for jet charter empty legs and membership and aircraft
// sales and acquisitions for now"): Concierge and Trip bundle hidden, not deleted. Add "concierge" and
// "bundle" back to show the concierge menu, hotels, rental cars, chauffeur and the trip bundle again.
// The shown list itself lives in site-flags.ts (no icon imports, so server code and tests can read it).
/** Aircraft sales & acquisitions: hidden Dec 21 2026, shown again Dec 23 2026. Gates sales copy in legal pages, contact and schema. */
/** Concierge (hotels, rental cars, chauffeur) and the trip bundle: shown Dec 23 2026, hidden Dec 25 2026. Their pages answer 404 while hidden. */
/** Confirmed one ways: shown under Charter (hero, charter page, footer), not as a service. */
export const ONE_WAYS = ALL_SERVICES.find((s) => s.key === "empty-legs")!;
export const SITE_SERVICES: SiteService[] = SHOWN_SERVICE_KEYS.map((k) => ALL_SERVICES.find((s) => s.key === k)!).filter(Boolean);
