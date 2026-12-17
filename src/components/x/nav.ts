// One list of the EXJET traveler screens, shared by the header, tab bar and footer (Dec 17 2026).
export const XNAV: { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean }[] = [
  { href: "/", label: "Book", tab: "Book", icon: "plane", match: (p) => p === "/" || p.startsWith("/search") || p.startsWith("/book") || p.startsWith("/jets/") || p.startsWith("/categories") || p.startsWith("/routes") || p.startsWith("/private-jet-charter") || p.startsWith("/find-a-flight") },
  { href: "/trips", label: "My trips", tab: "My trips", icon: "tix", match: (p) => p.startsWith("/trips") || p.startsWith("/inbox") },
  { href: "/check-in", label: "Check in", tab: "Check in", icon: "ccheck", match: (p) => p.startsWith("/check-in") },
  { href: "/flight-status", label: "Flight status", tab: "Status", icon: "act", match: (p) => p.startsWith("/flight-status") },
  { href: "/empty-legs", label: "One ways", tab: "One ways", icon: "tko", match: (p) => p.startsWith("/empty-legs") },
  { href: "/membership", label: "Membership", tab: "Member", icon: "gem", match: (p) => p.startsWith("/membership") },
];
/** Tab bar on phones: five places, as in the design. */
export const XTABS = XNAV.filter((n) => n.href !== "/empty-legs");
