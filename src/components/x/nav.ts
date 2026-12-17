// One list of the EXJET traveler screens, shared by the header, tab bar and footer.
// Charter company first (Dec 17 2026): Charter, Fleet, One ways, Membership, Trips.
// Passengers (check in) and Flight status live under Trips and in the footer.
export const XNAV: { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean }[] = [
  { href: "/", label: "Charter", tab: "Charter", icon: "plane", match: (p) => p === "/" || p.startsWith("/search") || p.startsWith("/book") || p.startsWith("/routes") || p.startsWith("/private-jet-charter") || p.startsWith("/find-a-flight") },
  { href: "/fleet", label: "Fleet", tab: "Fleet", icon: "seat", match: (p) => p.startsWith("/fleet") || p.startsWith("/jets/") || p.startsWith("/categories") },
  { href: "/empty-legs", label: "One ways", tab: "One ways", icon: "tko", match: (p) => p.startsWith("/empty-legs") },
  { href: "/membership", label: "Membership", tab: "Member", icon: "gem", match: (p) => p.startsWith("/membership") },
  { href: "/trips", label: "My trips", tab: "Trips", icon: "tix", match: (p) => p.startsWith("/trips") || p.startsWith("/inbox") || p.startsWith("/check-in") || p.startsWith("/flight-status") },
];
/** Tab bar on phones: the same five places. */
export const XTABS = XNAV;
