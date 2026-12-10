import type { MetadataRoute } from "next";
import { q } from "@/lib/db";
import { CATEGORIES } from "@/lib/catalog";
import { SERVICE_LINES } from "@/lib/services";
import { articles } from "@/content/articles";
import { routes } from "@/content/routes";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const url = (path: string, priority = 0.6, lastModified: Date = now): MetadataRoute.Sitemap[number] => ({ url: `${SITE}${path}`, lastModified, priority });
  const statics = [
    url("/", 1), url("/search", 0.9), url("/find-a-flight", 0.8), url("/jets-for-sale", 0.8), url("/services", 0.8), url("/membership", 0.9),
    url("/insights", 0.7), url("/routes", 0.7), url("/about", 0.5), url("/how-it-works", 0.6), url("/help", 0.5), url("/contact", 0.5),
    url("/legal/terms", 0.2), url("/legal/privacy", 0.2), url("/legal/marketplace", 0.2), url("/legal/cookies", 0.2), url("/legal/acceptable-use", 0.2),
  ];
  const cats = CATEGORIES.map((c) => url(`/categories/${c.slug}`, 0.8));
  const svcs = SERVICE_LINES.map((s) => url(`/${s.slug}`, 0.9));
  const arts = articles.map((a) => url(`/insights/${a.slug}`, 0.6, new Date(a.publishedAt)));
  const rts = routes.map((r) => url(`/routes/${r.slug}`, 0.6));
  let jets: MetadataRoute.Sitemap = [];
  let sales: MetadataRoute.Sitemap = [];
  try {
    jets = (await q<{ slug: string }>("select slug from aircraft where active")).map((r) => url(`/jets/${r.slug}`, 0.5));
    sales = (await q<{ slug: string }>("select slug from sale_listings where status = 'live'")).map((r) => url(`/jets-for-sale/${r.slug}`, 0.5));
  } catch {
    // Database unavailable at build time: list the static pages only.
  }
  return [...statics, ...cats, ...svcs, ...arts, ...rts, ...jets, ...sales];
}
