// One list of the EXJET traveler screens, shared by the header, tab bar and footer.
// Services set Dec 18 2026: Charter, One ways (empty legs), Group, Cargo, then Trips.
// Fleet sits under Charter (header link on desktop, home and footer); Membership is not shown.
// Passengers (check in) and Flight status live under Trips and in the footer.
export const XNAV: { href: string; label: string; tab: string; icon: string; match: (p: string) => boolean }[] = [
  { href: "/", label: "Charter", tab: "Charter", icon: "plane", match: (p) => p === "/" || p.startsWith("/search") || p.startsWith("/book") || p.startsWith("/routes") || p.startsWith("/private-jet-charter") || p.startsWith("/find-a-flight") || p.startsWith("/fleet") || p.startsWith("/jets/") || p.startsWith("/categories") },
  { href: "/empty-legs", label: "Confirmed one ways", tab: "One ways", icon: "tko", match: (p) => p.startsWith("/empty-legs") },
  { href: "/group-charter", label: "Group charter", tab: "Group", icon: "users", match: (p) => p.startsWith("/group-charter") },
  { href: "/cargo-charter", label: "Cargo charter", tab: "Cargo", icon: "box", match: (p) => p.startsWith("/cargo-charter") },
  { href: "/trips", label: "My trips", tab: "Trips", icon: "tix", match: (p) => p.startsWith("/trips") || p.startsWith("/inbox") || p.startsWith("/check-in") || p.startsWith("/flight-status") },
];
/** Tab bar on phones: the same five places. */
export const XTABS = XNAV;
