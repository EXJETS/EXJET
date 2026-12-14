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
  charter: { kind: "photo", src: "/images/hero-g700-1280.webp", alt: "Gulfstream G700 in flight over turquoise water", position: "70% 40%" },
  "empty-legs": { kind: "photo", src: "/images/bombardier-challenger-3500-water.webp", alt: "Bombardier Challenger 3500 in flight over water", position: "50% 50%" },
  "dry-lease": { kind: "art", category: "super-midsize" },
  fractional: { kind: "art", category: "heavy" },
  membership: { kind: "card" },
  sale: { kind: "photo", src: "/images/bombardier-global-8000-coast.webp", alt: "Bombardier Global 8000 over the coast", position: "50% 50%" },
};
