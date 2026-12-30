import type { MetadataRoute } from "next";

const PRIVATE = ["/admin", "/account", "/trips", "/inbox", "/book", "/api", "/verify", "/login", "/signup"];
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

export default function robots(): MetadataRoute.Robots {
  // Preview and test deployments must never be indexed.
  if (process.env.VERCEL_ENV !== "production") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    // Search and AI crawlers are named so the policy reads plainly: all public pages are open to
    // Google (Search and Gemini), Bing, OpenAI, Anthropic and Perplexity. Account and booking pages stay closed.
    rules: [
      { userAgent: ["Googlebot", "Google-Extended", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Applebot", "Applebot-Extended"], allow: ["/", "/llms.txt", "/llms-full.txt"], disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
