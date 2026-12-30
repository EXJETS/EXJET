import type { MetadataRoute } from "next";
import { q } from "@/lib/db";
import { CATEGORIES } from "@/lib/catalog";
import { SITE_SERVICES, CONCIERGE_SHOWN } from "@/lib/site-services";
import { articles } from "@/content/articles";
import { routes } from "@/content/routes";
import { cities } from "@/content/cities";
import { aircraftTypes } from "@/content/aircraft-types";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fixed content date: a lastmod that changes on every build tells crawlers nothing.
  const now = new Date("2026-12-13");
  const url = (path: string, priority = 0.6, lastModified: Date = now): MetadataRoute.Sitemap[number] => ({ url: `${SITE}${path}`, lastModified, priority });
  const statics = [
    url("/", 1), url("/fleet", 0.9), url("/search", 0.9), url("/find-a-flight", 0.8), url("/services", 0.8),
    url("/insights", 0.7), url("/routes", 0.7), url("/destinations", 0.8), url("/aircraft", 0.7), url("/range-map", 0.7), url("/about", 0.5), url("/how-it-works", 0.6), url("/help", 0.5), url("/contact", 0.5),
    ...(CONCIERGE_SHOWN ? [url("/hotels", 0.8), url("/rental-cars", 0.8), url("/chauffeur", 0.8)] : []),
    url("/jets-for-sale/private", 0.6), url("/jets-for-sale/results", 0.6), url("/jets-for-sale/acquisitions", 0.7), url("/jets-for-sale/sell", 0.7),
    url("/legal/terms", 0.2), url("/legal/privacy", 0.2), url("/legal/marketplace", 0.2), url("/legal/refunds", 0.2), url("/legal/cookies", 0.2), url("/legal/acceptable-use", 0.2), url("/legal/accessibility", 0.2), url("/legal/privacy-choices", 0.2), url("/legal/membership", 0.2),
  ];
  const cats = CATEGORIES.map((c) => url(`/categories/${c.slug}`, 0.8));
  const svcs = SITE_SERVICES.filter((s) => !s.href.includes("#")).map((s) => url(s.href, 0.9));
  const arts = articles.map((a) => url(`/insights/${a.slug}`, 0.6, new Date(a.updatedAt ?? a.publishedAt)));
  const rts = routes.map((r) => url(`/routes/${r.slug}`, 0.6));
  const cits = cities.map((c) => url(`/private-jet-charter/${c.slug}`, 0.8, new Date("2026-12-21")));
  const types = aircraftTypes.map((t) => url(`/aircraft/${t.slug}`, 0.7, new Date("2026-12-21")));
  let jets: MetadataRoute.Sitemap = [];
  try {
    jets = (await q<{ slug: string }>("select slug from aircraft where active and not sample")).map((r) => url(`/jets/${r.slug}`, 0.5));
  } catch {
    // Sale listings stay out until real listings are live. Database unavailable at build time: list the static pages only.
  }
  return [...statics, ...cats, ...svcs, ...arts, ...rts, ...cits, ...types, ...jets];
}
