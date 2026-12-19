import { SITE_SERVICES } from "@/lib/site-services";
import { articles } from "@/content/articles";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
export const dynamic = "force-static";

// Full text of EXJET's service summaries and Insights articles, for AI search and answer engines.
export function GET() {
  const out: string[] = [
    "# EXJET: full text",
    "",
    "> EXJET is a business aviation charter company for executives, based in Dallas Fort Worth, Texas. Flights are operated by FAA certificated Part 135 operators that hold operational control; EXJET does not operate aircraft. Global Access, On-Demand.",
    "",
    "## Services",
    ...SITE_SERVICES.map((s) => `- ${s.label} (${SITE}${s.href}): ${s.line}`),
    "",
  ];
  for (const a of articles) {
    out.push(`## ${a.title}`, "", `URL: ${SITE}/insights/${a.slug}`, `Published: ${a.publishedAt}${a.updatedAt ? `. Updated: ${a.updatedAt}` : ""}`, "");
    if (a.summary) out.push(`In short: ${a.summary}`, "");
    for (const b of a.body) {
      if (b.type === "h2") out.push(`### ${b.text}`, "");
      else if (b.type === "ul") out.push(...b.items.map((i) => `- ${i}`), "");
      else if (b.type === "quote") out.push(`> ${b.text}`, "");
      else out.push(b.text, "");
    }
    if (a.faq.length) {
      out.push("### Questions", "");
      for (const f of a.faq) out.push(`Q: ${f.q}`, `A: ${f.a}`, "");
    }
  }
  return new Response(out.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
