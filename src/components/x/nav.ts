// One list of the EXJET traveler screens, shared by the header, tab bar and footer.
// Services set Dec 20 2026: Jet charter, One ways (empty legs), Membership, Aircraft sales,
// then Trips. Group and Cargo charter are hidden. Fleet sits under Charter.
// Passengers (check in) and Flight status live under Trips and in the footer.
export const XNAV: { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean }[] = [
  { href: "/", label: "Jet charter", tab: "Charter", icon: "plane", match: (p) => p === "/" || p.startsWith("/search") || p.startsWith("/book") || p.startsWith("/routes") || p.startsWith("/private-jet-charter") || p.startsWith("/find-a-flight") || p.startsWith("/fleet") || p.startsWith("/jets/") || p.startsWith("/categories") },
  { href: "/empty-legs", label: "Confirmed one ways", tab: "One ways", icon: "tko", match: (p) => p.startsWith("/empty-legs") },
  { href: "/membership", label: "Membership", tab: "Membership", icon: "gem", match: (p) => p.startsWith("/membership") },
  { href: "/jets-for-sale", label: "Aircraft sales", tab: "Sales", icon: "swap", match: (p) => p.startsWith("/jets-for-sale") },
  { href: "/trips", label: "My trips", tab: "Trips", icon: "tix", match: (p) => p.startsWith("/trips") || p.startsWith("/inbox") || p.startsWith("/check-in") || p.startsWith("/flight-status") },
];
/** Tab bar on phones: the same five places. */
export const XTABS = XNAV;
