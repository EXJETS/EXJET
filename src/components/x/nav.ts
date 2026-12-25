// One list of the EXJET services, shared by the header, the phone menu and the footer.
// Rebuilt Dec 24 2026 (EXJET: "Need the best wireframe based on the services provided"): the
// services set the nav. Charter, One ways, Membership, Concierge (a menu: Trip bundle, Hotels,
// Rental cars, Chauffeur) and Aircraft sales. Sign in, My trips and Become a member sit at the
// right. Group and Cargo charter stay hidden.
import { CONCIERGE_SHOWN } from "@/lib/site-services";

// Dec 25 2026: four services (Charter, One ways, Membership, Aircraft sales); Concierge hidden for now.
type Item = { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean };
const charterMatch = (p: string) => p === "/" || p.startsWith("/search") || p.startsWith("/book") || p.startsWith("/routes") || p.startsWith("/private-jet-charter") || p.startsWith("/find-a-flight") || p.startsWith("/fleet") || p.startsWith("/jets/") || p.startsWith("/categories") || p.startsWith("/destinations") || p.startsWith("/aircraft") || p.startsWith("/range-map");
const NAV_ALL: Item[] = [
  { href: "/private-jet-charter", label: "Charter", tab: "Charter", icon: "plane", match: charterMatch },
  { href: "/empty-legs", label: "One ways", tab: "One ways", icon: "tko", match: (p) => p.startsWith("/empty-legs") },
  { href: "/membership", label: "Membership", tab: "Membership", icon: "gem", match: (p) => p.startsWith("/membership") },
  // Dec 23 2026 (EXJET): "EXJET is like an OTA but for uhnwi", "Think of it like a consierge", "And jet sales and acquisition".
  { href: "/concierge", label: "Concierge", tab: "Concierge", icon: "bell", match: (p) => p.startsWith("/concierge") || p.startsWith("/trip-bundle") || p.startsWith("/hotels") || p.startsWith("/rental-cars") || p.startsWith("/chauffeur") },
  { href: "/jets-for-sale", label: "Aircraft sales", tab: "Sales", icon: "swap", match: (p) => p.startsWith("/jets-for-sale") },
];
export const XNAV: Item[] = CONCIERGE_SHOWN ? NAV_ALL : NAV_ALL.filter((n) => n.label !== "Concierge");
/** The Concierge menu, the trip bundle first. Empty while the concierge is hidden. */
const CONC_ALL: { href: string; label: string; line: string; icon: string }[] = [
  { href: "/trip-bundle", label: "Trip bundle", line: "Jet, hotel, rental car and chauffeur in one request.", icon: "bell" },
  { href: "/hotels", label: "Hotels", line: "Suites, resorts and villas, held for your dates.", icon: "bed" },
  { href: "/rental-cars", label: "Rental cars", line: "The car you choose, waiting at the FBO.", icon: "car" },
  { href: "/chauffeur", label: "Chauffeur", line: "Planeside to the door, by the hour or point to point.", icon: "user" },
];
export const XCONC = CONCIERGE_SHOWN ? CONC_ALL : [];
/** Account places: the header's right side, the phone menu and the footer. */
export const XMORE: Item[] = [
  { href: "/trips", label: "My trips", tab: "Trips", icon: "tix", match: (p) => p.startsWith("/trips") || p.startsWith("/inbox") || p.startsWith("/check-in") || p.startsWith("/flight-status") },
];
/** Kept for older imports. */
export const XTABS = [...XNAV, ...XMORE];
