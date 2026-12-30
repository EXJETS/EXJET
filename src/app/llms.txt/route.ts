import { CATEGORIES } from "@/lib/catalog";
import { TAX_LINE } from "@/lib/pricing";
import { NOTICE_LINE, PAY_LINE } from "@/lib/booking-terms";
import { SITE_SERVICES, CONCIERGE_SHOWN } from "@/lib/site-services";
import { articles } from "@/content/articles";
import { routes } from "@/content/routes";
import { aircraftTypes } from "@/content/aircraft-types";
import { cities } from "@/content/cities";
import { MEMBERSHIP, PLANS_LINE } from "@/lib/membership";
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
    `- [${MEMBERSHIP.name}](${SITE}/membership): wholesale operator rates, every confirmed one way, on and off market aircraft intelligence, and up to $5,000 a year of incidental damage cover (accidental damage an operator charges for). ${PLANS_LINE}. Members pay operators directly.`,
    `- Savings, using EXJET's wholesale rate ranges by cabin as of December 2026 and a $13,000 an hour jet card as the comparison figure (not a quote, fuel included in the wholesale rate): ${SAVINGS.aircraft} at ${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)} an hour plus the ${usd0(SAVINGS.fee)} membership, against a ${usd0(SAVINGS.jetCard)} an hour jet card, saves ${usd0(saved(100, SAVINGS.wholesaleHigh))} to ${usd0(saved(100, SAVINGS.wholesaleLow))} over 100 flight hours.`,
    `- ${POINT_TO_POINT}`,
    `- ${NETWORK_LINE}`,
    "",
    "## Services",
    ...SITE_SERVICES.map((s) => `- [${s.label}](${SITE}${s.href}): ${s.line}`),
    "- Members get wholesale rates on aircraft sourcing, confirmed one ways, chauffeur service and door to door coordination, shown on each quote. Aircraft sales and acquisitions are not at wholesale rates.",
    ...(CONCIERGE_SHOWN ? [`- Concierge, arranged on request around a flight: [Hotels](${SITE}/hotels), [Rental cars](${SITE}/rental-cars) (luxury, performance and exotic, 2022 or newer), [Chauffeur](${SITE}/chauffeur) (executive vehicles, 2022 or newer). Requests go to charter@exjet.com; the desk replies with options and the provider's price and terms.`] : []),
    `- Booking notice: ${NOTICE_LINE}`,
    `- Payment: ${PAY_LINE}`,
    `- Taxes: ${TAX_LINE}`,
    "- Aircraft sales and acquisitions: sales@exjet.com. Fee $150,000 flat or 2% of the price, whichever is greater.",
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
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
