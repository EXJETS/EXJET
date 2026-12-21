import { CATEGORIES } from "@/lib/catalog";
import { SITE_SERVICES } from "@/lib/site-services";
import { articles } from "@/content/articles";
import { routes } from "@/content/routes";
import { aircraftTypes } from "@/content/aircraft-types";
import { cities } from "@/content/cities";
import { MEMBERSHIP } from "@/lib/membership";
import { SAVINGS, saved, usd0, POINT_TO_POINT } from "@/lib/member-savings";
import { NETWORK_LINE } from "@/lib/operator-network";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# EXJET",
    "",
    "> EXJET is a private jet charter company based in Dallas Fort Worth, Texas. Travelers search aircraft, request quotes from FAA certificated Part 135 operators, and book and track trips online. EXJET is an air charter broker. It does not operate aircraft and does not hold operational control; the operator named in each quote and contract does.",
    "",
    "## Membership",
    `- [${MEMBERSHIP.name}](${SITE}/membership): wholesale operator rates, confirmed one ways, and on and off market aircraft intelligence. All memberships are paid up front. Members pay operators directly.`,
    `- Savings example: ${SAVINGS.aircraft} at ${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)} an hour plus the ${usd0(SAVINGS.fee)} membership, against a ${usd0(SAVINGS.jetCard)} an hour jet card, saves ${usd0(saved(100, SAVINGS.wholesaleHigh))} to ${usd0(saved(100, SAVINGS.wholesaleLow))} over 100 flight hours.`,
    `- ${POINT_TO_POINT}`,
    `- ${NETWORK_LINE}`,
    "",
    "## Services",
    ...SITE_SERVICES.map((s) => `- [${s.label}](${SITE}${s.href}): ${s.line}`),
    "",
    "## Aircraft categories",
    ...CATEGORIES.map((c) => `- [${c.name}](${SITE}/categories/${c.slug}): ${c.seats} seats, ${c.range}. Best for ${c.bestFor}. Types: ${c.types.join(", ")}.`),
    "",
    "## Aircraft guide",
    ...aircraftTypes.map((t) => `- [${t.name}](${SITE}/aircraft/${t.slug}): ${t.seats} seats, about ${t.rangeNm.toLocaleString("en-US")} nm, ${t.cruiseKts} kt cruise. ${t.bestFor}.`),
    "",
    "## Private jet charter by city",
    ...cities.map((c) => `- [Private jet charter ${c.name}](${SITE}/private-jet-charter/${c.slug}): ${c.area}. Airports: ${c.airports.map((a) => a.code).join(", ")}.`),
    "",
    "## Key pages",
    `- [Search jets](${SITE}/search): search one way, round trip and multi leg trips by category and passengers.`,
    `- [Find a flight](${SITE}/find-a-flight): alternate flight search.`,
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
    "- Jet charter, confirmed one ways and membership: charter@exjet.com",
    "- Aircraft sales and acquisitions: sales@exjet.com. Fee $150,000 flat or 2% of the price, whichever is greater.",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
