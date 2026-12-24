// One list of the EXJET traveler screens, shared by the header, tab bar and footer.
// Website wireframe Dec 20 2026: the top bar is the chevron, four services, Sign in and
// Request a quote. Phones get a menu, not an app tab bar.
// Dec 21 2026 ("Focus heavily on Exjet membership"): Membership leads the bar.
// Services set Dec 21 2026: Membership, Jet charter, One ways (empty legs); Dec 23 2026 adds
// Concierge and Aircraft sales, then Trips. Group and Cargo charter are hidden. Fleet sits under Charter.
// Passengers (check in) and Flight status live under Trips and in the footer.
export const XNAV: { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean }[] = [
  { href: "/membership", label: "Membership", tab: "Membership", icon: "gem", match: (p) => p.startsWith("/membership") },
  { href: "/", label: "Jet charter", tab: "Charter", icon: "plane", match: (p) => p === "/" || p.startsWith("/search") || p.startsWith("/book") || p.startsWith("/routes") || p.startsWith("/private-jet-charter") || p.startsWith("/find-a-flight") || p.startsWith("/fleet") || p.startsWith("/jets/") || p.startsWith("/categories") || p.startsWith("/destinations") || p.startsWith("/aircraft") },
  { href: "/empty-legs", label: "Confirmed one ways", tab: "One ways", icon: "tko", match: (p) => p.startsWith("/empty-legs") },
  // Dec 23 2026 (EXJET): "EXJET is like an OTA but for uhnwi", "Think of it like a consierge", "And jet sales and acquisition".
  { href: "/concierge", label: "Concierge", tab: "Concierge", icon: "bed", match: (p) => p.startsWith("/concierge") || p.startsWith("/trip-bundle") || p.startsWith("/hotels") || p.startsWith("/rental-cars") || p.startsWith("/chauffeur") },
  { href: "/jets-for-sale", label: "Aircraft sales", tab: "Sales", icon: "swap", match: (p) => p.startsWith("/jets-for-sale") },
];
/** Account places: in the phone menu, the account menu and the footer, not the top bar. */
export const XMORE: { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean }[] = [
  { href: "/trips", label: "My trips", tab: "Trips", icon: "tix", match: (p) => p.startsWith("/trips") || p.startsWith("/inbox") || p.startsWith("/check-in") || p.startsWith("/flight-status") },
];
/** Kept for older imports: the website has no app tab bar (Dec 20 2026). */
export const XTABS = [...XNAV, ...XMORE];
