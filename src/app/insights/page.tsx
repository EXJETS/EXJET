import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/articles";
import { PageHead } from "@/components/Section";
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
      <PageHead eyebrow="Insights" title="Guides for private aviation" intro="Plain answers on charter, aircraft, ownership and the industry." />
      <div className="wrap py-12">
        {lead && (
          <Link href={`/insights/${lead.slug}`} className="card group block p-6 transition hover:ring-ink sm:p-10">
            <p className="eyebrow">{lead.category} · {lead.readMinutes} min read</p>
            <h2 className="mt-3 max-w-3xl text-[28px] font-semibold leading-tight tracking-[-0.015em] lg:text-[36px]">{lead.title}</h2>
            <p className="muted mt-3 max-w-2xl text-[16px]">{lead.description}</p>
            <p className="mt-5 text-[14px] font-semibold underline decoration-silver underline-offset-4 group-hover:decoration-ink">Read the guide</p>
          </Link>
        )}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <Link key={a.slug} href={`/insights/${a.slug}`} className="card flex flex-col p-6 transition hover:ring-ink">
              <p className="eyebrow">{a.category}</p>
              <h2 className="h3 mt-3 leading-snug">{a.title}</h2>
              <p className="muted mt-2 flex-1 text-[14px] leading-relaxed">{a.description}</p>
              <p className="mt-4 text-[13px] text-palladium">{dateShort(a.publishedAt)} · {a.readMinutes} min read</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
