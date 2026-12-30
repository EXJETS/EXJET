import type { SiteServiceKey } from "@/lib/site-services";
import type { CategorySlug } from "@/lib/catalog";

// One visual per service, used the same way on the home tiles, the services
// page and each service hero. A photo shows only its own aircraft type; where
// EXJET has no photo the tile uses the navy line drawing.
export type ServiceVisual =
  | { kind: "photo"; src: string; alt: string; position?: string; srcSet?: string }
  | { kind: "art"; category: CategorySlug }
  | { kind: "card" };

export const SERVICE_VISUALS: Record<SiteServiceKey, ServiceVisual> = {
  charter: { kind: "photo", src: "/images/hero-g700-1280.webp", alt: "Gulfstream G700 in flight over turquoise water" },
  "empty-legs": { kind: "photo", src: "/images/bombardier-challenger-3500-water.webp", alt: "Bombardier Challenger 3500 in flight over water" },
  "dry-lease": { kind: "art", category: "super-midsize" },
  fractional: { kind: "art", category: "heavy" },
  membership: { kind: "card" },
  chauffeur: { kind: "card" },
  door: { kind: "card" },
  concierge: { kind: "photo", src: "/images/gulfstream-g450-coast.webp", alt: "Gulfstream G450 in flight along the coast" },
  bundle: { kind: "photo", src: "/images/gulfstream-g450-coast.webp", alt: "Gulfstream G450 in flight along the coast" },
  sale: { kind: "photo", src: "/images/gulfstream-g550-hills.webp", alt: "Gulfstream G550 in flight over hills" },
  management: { kind: "photo", src: "/images/gulfstream-g550-hills.webp", alt: "Gulfstream G550 in flight over hills" },
  group: { kind: "card" },
  cargo: { kind: "art", category: "heavy" },
};

// Where the aircraft sits in each EXJET photo, as fractions of the frame
// [left, top, right, bottom]. Every crop on the site is computed from this so
// the whole aircraft stays in view on any screen.
export type PhotoMeta = { w: number; h: number; box: [number, number, number, number]; mobile?: string };

const G700 = { w: 2000, h: 1200, box: [0.4, 0.09, 0.965, 0.48] as [number, number, number, number], mobile: "/images/hero-g700-mobile.webp" };
export const PHOTO_META: Record<string, PhotoMeta> = {
  "/images/hero-g700-2000.webp": G700,
  "/images/hero-g700-1280.webp": G700,
  "/images/hero-g700-800.webp": G700,
  "/images/gulfstream-g700-water.webp": { ...G700, w: 1800, h: 1080 },
  "/images/hero-g700-mobile.webp": { w: 900, h: 871, box: [0.03, 0.09, 0.94, 0.48] },
  "/images/bombardier-challenger-3500-water.webp": { w: 1440, h: 1080, box: [0.18, 0.28, 0.82, 0.66] },
  "/images/cessna-citation-xls-mountains.webp": { w: 1440, h: 1125, box: [0.09, 0.26, 0.93, 0.8] },
  "/images/gulfstream-g550-hills.webp": { w: 1920, h: 1080, box: [0.19, 0.27, 0.84, 0.7] },
  "/images/gulfstream-g450-coast.webp": { w: 1600, h: 1066, box: [0.2, 0.32, 0.93, 0.78] },
  "/images/dassault-falcon-2000-mountains.webp": { w: 900, h: 616, box: [0.03, 0.08, 0.97, 0.8] },
  "/images/bombardier-global-8000-coast.webp": { w: 1800, h: 804, box: [0.05, 0.25, 0.73, 0.7] },
};

// Dec 25 2026 (EXJET: "the jets must fit in the photo card even the g700 all of it must show for mobile
// and desktop"): every jet photo has a 16:10 card crop in /images/card, made from the full photo with
// the whole aircraft centered at about 84% of the width (Falcon 2000 94%, the photo is tight). Shown in
// a 16:10 frame with object-fit cover, nothing of the aircraft is cut at any screen width.
const CARD_OF: Record<string, string> = {
  "/images/hero-g700-2000.webp": "gulfstream-g700-water",
  "/images/hero-g700-1280.webp": "gulfstream-g700-water",
  "/images/hero-g700-800.webp": "gulfstream-g700-water",
  "/images/hero-g700-mobile.webp": "gulfstream-g700-water",
  "/images/gulfstream-g700-water.webp": "gulfstream-g700-water",
  "/images/bombardier-challenger-3500-water.webp": "bombardier-challenger-3500-water",
  "/images/cessna-citation-xls-mountains.webp": "cessna-citation-xls-mountains",
  "/images/gulfstream-g550-hills.webp": "gulfstream-g550-hills",
  "/images/gulfstream-g450-coast.webp": "gulfstream-g450-coast",
  "/images/dassault-falcon-2000-mountains.webp": "dassault-falcon-2000-mountains",
};
export const CARD_RATIO = 16 / 10;
/** The 16:10 card crop of a jet photo: src and srcSet, or null when the photo has none. */
export function cardPhoto(src: string): { src: string; srcSet: string } | null {
  const n = CARD_OF[src];
  return n ? { src: `/images/card/${n}-800.webp`, srcSet: `/images/card/${n}-800.webp 800w, /images/card/${n}-1200.webp 1200w` } : null;
}

export const G700_SRCSET = "/images/hero-g700-800.webp 800w, /images/hero-g700-1280.webp 1280w, /images/hero-g700-2000.webp 2000w";

/**
 * How to show a photo in a frame of the given aspect (width / height) without
 * cutting the aircraft: "cover" with a computed position when the aircraft
 * fits the crop, otherwise "contain". Tries the phone crop first when asked.
 */
export function fitPhoto(src: string, frame: number, preferMobile = false): { src: string; fit: "cover" | "contain"; position: string } {
  const meta = PHOTO_META[src];
  if (!meta) return { src, fit: "cover", position: "50% 50%" };
  const options = meta.mobile ? (preferMobile ? [meta.mobile, src] : [src, meta.mobile]) : [src];
  const m = 0.02; // breathing room around the aircraft
  for (const s of options) {
    const p = PHOTO_META[s];
    const img = p.w / p.h;
    const [x0, y0, x1, y1] = p.box;
    if (frame <= img) {
      const v = frame / img; // visible width fraction
      if (x1 - x0 + 2 * m > v) continue;
      const left = Math.min(Math.max((x0 + x1) / 2 - v / 2, 0), 1 - v);
      return { src: s, fit: "cover", position: `${v >= 1 ? 50 : Math.round((left / (1 - v)) * 100)}% 50%` };
    }
    const v = img / frame; // visible height fraction
    if (y1 - y0 + 2 * m > v) continue;
    const top = Math.min(Math.max((y0 + y1) / 2 - v / 2, 0), 1 - v);
    return { src: s, fit: "cover", position: `50% ${v >= 1 ? 50 : Math.round((top / (1 - v)) * 100)}%` };
  }
  return { src: options[0], fit: "contain", position: "50% 50%" };
}

/** Aspect ratio from a Tailwind class such as "aspect-[16/10]". */
export function ratioOf(cls: string, fallback = 4 / 3): number {
  const m = cls.match(/aspect-\[(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\]/);
  return m ? Number(m[1]) / Number(m[2]) : fallback;
}
