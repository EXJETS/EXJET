// Which EXJET services the site shows. Kept free of components so any module can import it.
// Dec 25 2026 (EXJET: "Leave the website just for jet charter empty legs and membership and aircraft
// sales and acquisitions for now"): Concierge and Trip bundle hidden, not deleted. Add "concierge" and
// "bundle" back to show the concierge menu, hotels, rental cars, chauffeur, car add ons and the trip bundle.
export type SiteServiceKey = "charter" | "empty-legs" | "concierge" | "bundle" | "group" | "cargo" | "dry-lease" | "fractional" | "membership" | "sale" | "management";
export const SHOWN_SERVICE_KEYS: SiteServiceKey[] = ["charter", "empty-legs", "membership", "sale"];
/** Aircraft sales & acquisitions: hidden Dec 21 2026, shown again Dec 23 2026. */
export const SALES_SHOWN = SHOWN_SERVICE_KEYS.includes("sale");
/** Concierge (hotels, rental cars, chauffeur, car add ons) and the trip bundle: shown Dec 23 2026, hidden Dec 25 2026. */
export const CONCIERGE_SHOWN = SHOWN_SERVICE_KEYS.includes("concierge");
