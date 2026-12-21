import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/articles";
import { PageHead } from "@/components/Section";
import { CharterBand } from "@/components/x/page";
import { XI } from "@/components/x/icons";
import { dateShort } from "@/lib/format";
import { JsonLd, absUrl, breadcrumbs } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Insights",
  description: "EXJET Insights: plain guides on private jet charter costs, membership, safety ratings, aircraft, ownership and flying private, from the EXJET team.",
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  const sorted = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [lead, ...rest] = sorted;
  const ORDER = ["Guides", "Costs", "Membership", "Safety", "Aircraft", "Ownership", "Destinations", "Industry"];
  const groups = ORDER.map((c) => [c, rest.filter((a) => a.category === c)] as const).filter(([, l]) => l.length > 0);
  const slug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const blog = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "EXJET Insights",
    url: absUrl("/insights"),
    publisher: { "@id": absUrl("/#organization") },
    blogPost: sorted.map((a) => ({ "@type": "BlogPosting", headline: a.title, url: absUrl(`/insights/${a.slug}`), datePublished: a.publishedAt, dateModified: a.updatedAt ?? a.publishedAt })),
  };
  return (
    <>
      <JsonLd data={[blog, breadcrumbs([["Insights", "/insights"]])]} />
      <PageHead eyebrow="Insights" title="Guides for flying private." intro="Plain answers on charter, aircraft and ownership." />
      <div className="x-wrap x-body">
        {lead && (
          <Link href={`/insights/${lead.slug}`} className="x-card x-feat">
            <div className="x-cap">{lead.category} · {lead.readMinutes} min read</div>
            <h2 style={{ fontFamily: "Michroma, Inter Variable", fontWeight: 400, fontSize: 19, lineHeight: 1.3, color: "var(--navy)" }}>{lead.title}</h2>
            <p>{lead.description}</p>
            <span className="x-lnk">Read the guide<XI n="cr" style={{ width: 16, height: 16 }} /></span>
          </Link>
        )}
        <nav className="x-chips" aria-label="Topics" style={{ marginTop: 24 }}>
          {groups.map(([cat, list]) => <a key={cat} href={`#${slug(cat)}`} className="x-chip">{cat} <span>{list.length}</span></a>)}
        </nav>
        {groups.map(([cat, list]) => (
          <section key={cat} id={slug(cat)} aria-labelledby={`${slug(cat)}-h`} style={{ marginTop: 40, scrollMarginTop: 96 }}>
            <h2 id={`${slug(cat)}-h`} className="x-cap" style={{ marginBottom: 12 }}>{cat}</h2>
            <div className="x-cards">
              {list.map((a) => (
                <Link key={a.slug} href={`/insights/${a.slug}`} className="x-card">
                  <h3>{a.title}</h3>
                  <p style={{ flex: 1 }}>{a.description}</p>
                  <p style={{ fontSize: 12 }}>{dateShort(a.publishedAt)} · {a.readMinutes} min read</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
      <CharterBand />
    </>
  );
}
