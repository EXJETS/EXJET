import { SITE_SERVICES } from "@/lib/site-services";
import { articles } from "@/content/articles";
import { richToMd } from "@/lib/rich-text";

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
      const md = (t: string) => richToMd(t, SITE);
      if (b.type === "h2") out.push(`### ${b.text}`, "");
      else if (b.type === "h3") out.push(`#### ${b.text}`, "");
      else if (b.type === "ul") out.push(...b.items.map((i) => `- ${md(i)}`), "");
      else if (b.type === "table") out.push(`| ${b.head.map(md).join(" | ")} |`, `|${b.head.map(() => "---").join("|")}|`, ...b.rows.map((r) => `| ${r.map(md).join(" | ")} |`), "");
      else if (b.type === "quote") out.push(`> ${md(b.text)}`, "");
      else out.push(md(b.text), "");
    }
    if (a.faq.length) {
      out.push("### Questions", "");
      for (const f of a.faq) out.push(`Q: ${f.q}`, `A: ${f.a}`, "");
    }
    if (a.sources?.length) out.push("### Sources", "", ...a.sources.map((s) => `- [${s.title}](${s.url})`), "");
  }
  return new Response(out.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
