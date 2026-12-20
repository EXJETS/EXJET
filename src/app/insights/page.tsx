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
  description: "Guides on private jet charter, aircraft categories, ownership, leasing and the business aviation industry from the EXJET team.",
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  const sorted = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [lead, ...rest] = sorted;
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
        <div className="x-cards" style={{ marginTop: 16 }}>
          {rest.map((a) => (
            <Link key={a.slug} href={`/insights/${a.slug}`} className="x-card">
              <div className="x-cap">{a.category}</div>
              <h3>{a.title}</h3>
              <p style={{ flex: 1 }}>{a.description}</p>
              <p style={{ fontSize: 12 }}>{dateShort(a.publishedAt)} · {a.readMinutes} min read</p>
            </Link>
          ))}
        </div>
      </div>
      <CharterBand />
    </>
  );
}
