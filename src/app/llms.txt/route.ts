import { CATEGORIES } from "@/lib/catalog";
import { SITE_SERVICES } from "@/lib/site-services";
import { articles } from "@/content/articles";
import { routes } from "@/content/routes";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# EXJET",
    "",
    "> EXJET is a private jet charter marketplace based in Dallas Fort Worth, Texas. Travelers search aircraft, request quotes from FAA certificated Part 135 operators, and book and track trips online. EXJET is a booking platform. It does not operate aircraft and does not hold operational control; the operator named in each quote and contract does.",
    "",
    "## Services",
    ...SITE_SERVICES.map((s) => `- [${s.label}](${SITE}${s.href}): ${s.line}`),
    "",
    "## Aircraft categories",
    ...CATEGORIES.map((c) => `- [${c.name}](${SITE}/categories/${c.slug}): ${c.seats} seats, ${c.range}. Best for ${c.bestFor}. Types: ${c.types.join(", ")}.`),
    "",
    "## Key pages",
    `- [Search jets](${SITE}/search): search one way, round trip and multi leg trips by category and passengers.`,
    `- [Find a flight](${SITE}/find-a-flight): alternate flight search.`,
    `- [Membership](${SITE}/membership): From $25,000 a year for individual founding members. Wholesale charter rates, no hourly cap.`,
    `- [Jets for sale](${SITE}/jets-for-sale): marketplace listings and off market aircraft for qualified buyers. Off market now: a 2010 Gulfstream G550. Recently sold: a 2014 Cessna Citation M2.`,
    `- [How it works](${SITE}/how-it-works)`,
    `- [Marketplace disclosure](${SITE}/legal/marketplace)`,
    "",
    "## Popular routes",
    ...routes.map((r) => `- [${r.from.city} to ${r.to.city}](${SITE}/routes/${r.slug}): about ${r.distanceNm} nm, ${r.flightTime}.`),
    "",
    "## Insights",
    ...articles.map((a) => `- [${a.title}](${SITE}/insights/${a.slug}): ${a.description}`),
    "",
    "## Full text",
    `- [All Insights articles in full](${SITE}/llms-full.txt)`,
    "",
    "## Contact",
    "- Charter: charter@exjet.com",
    "- Sales, acquisition, leasing and fractional: sales@exjet.com",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
