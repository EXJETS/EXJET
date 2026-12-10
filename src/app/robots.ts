import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

export default function robots(): MetadataRoute.Robots {
  // Preview and test deployments must never be indexed.
  if (process.env.VERCEL_ENV !== "production") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/trips", "/inbox", "/book", "/api", "/verify", "/login", "/signup"] }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
