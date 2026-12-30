// Which EXJET services the site shows. Kept free of components so any module can import it.
// Dec 25 2026 (EXJET: "Leave the website just for jet charter empty legs and membership and aircraft
// sales and acquisitions for now"): Concierge and Trip bundle hidden, not deleted. Add "concierge" and
// "bundle" back to show the concierge menu, hotels, rental cars, chauffeur, car add ons and the trip bundle.
export type SiteServiceKey = "charter" | "empty-legs" | "chauffeur" | "door" | "concierge" | "bundle" | "group" | "cargo" | "dry-lease" | "fractional" | "membership" | "sale" | "management";
// Dec 30 2026, EXJET: "Services is aircraft sourcing one ways chauffeur service aircraft sales & acquisition data
// door to door coordination", then "All at wholesale rates except for aircraft sales and acquisitions".
// Membership stays. Chauffeur is listed as a service only; its booking page stays hidden with the concierge.
export const SHOWN_SERVICE_KEYS: SiteServiceKey[] = ["charter", "empty-legs", "chauffeur", "sale", "door", "membership"];
/** Aircraft sales & acquisitions: hidden Dec 21 2026, shown again Dec 23 2026. */
export const SALES_SHOWN = SHOWN_SERVICE_KEYS.includes("sale");
/** Concierge (hotels, rental cars, chauffeur, car add ons) and the trip bundle: shown Dec 23 2026, hidden Dec 25 2026. */
export const CONCIERGE_SHOWN = SHOWN_SERVICE_KEYS.includes("concierge");
