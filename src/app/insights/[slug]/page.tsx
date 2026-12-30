import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharterBand, XFaq, XHead, XSection } from "@/components/x/page";
import { articles, getArticle } from "@/content/articles";
import { dateShort } from "@/lib/format";
import { SITE_URL } from "@/lib/content-helpers";
import { Rich } from "@/lib/rich-text";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title, description: a.description, keywords: a.keywords,
    alternates: { canonical: `/insights/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.description, publishedTime: a.publishedAt, modifiedTime: a.updatedAt ?? a.publishedAt, url: `/insights/${a.slug}`, siteName: "EXJET", images: ["/brand/exjet-og.jpg"] },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const related = [...articles.filter((x) => x.slug !== a.slug && x.category === a.category), ...articles.filter((x) => x.slug !== a.slug && x.category !== a.category)].slice(0, 3);
  const firstH2 = a.body.findIndex((b) => b.type === "h2");
  const modified = a.updatedAt ?? a.publishedAt;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description,
      datePublished: a.publishedAt, dateModified: modified, keywords: a.keywords.join(", "), articleSection: a.category,
      ...(a.summary ? { abstract: a.summary } : {}),
      author: { "@type": "Organization", name: "EXJET" },
      publisher: { "@type": "Organization", name: "EXJET", logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/exjet-wordmark.svg` } },
      mainEntityOfPage: `${SITE_URL}/insights/${a.slug}`,
      ...(a.sources?.length ? { citation: a.sources.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) } : {}),
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights` },
        { "@type": "ListItem", position: 3, name: a.title, item: `${SITE_URL}/insights/${a.slug}` },
      ],
    },
    ...(a.faq.length ? [{
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    }] : []),
  ];

  return (
    <>
      <XHead crumbs={[["Insights", "/insights"], [a.category]]} title={a.title} intro={a.description} />
      <article className="x-wrap x-body">
        <div className="x-read">
          <p className="x-meta">EXJET Insights · <time dateTime={a.publishedAt}>{dateShort(a.publishedAt)}</time>{a.updatedAt && a.updatedAt !== a.publishedAt ? <> · Updated <time dateTime={a.updatedAt}>{dateShort(a.updatedAt)}</time></> : null} · {a.readMinutes} min read</p>
          {a.summary && (
            <div className="x-call" style={{ marginTop: 20 }}>
              <div className="x-cap">In short</div>
              <p>{a.summary}</p>
            </div>
          )}

          <div className="prose-exjet mt-8 border-t border-line pt-4">
            {a.body.map((b, i) =>
              b.type === "p" ? <p key={i}><Rich text={b.text} /></p> :
              b.type === "h2" ? <h2 key={i}>{b.text}</h2> :
              // A subheading before the first section heading reads as a section heading (no h1 to h3 jump).
              b.type === "h3" ? (firstH2 === -1 || i < firstH2 ? <h2 key={i}>{b.text}</h2> : <h3 key={i}>{b.text}</h3>) :
              b.type === "ul" ? <ul key={i}>{b.items.map((x, j) => <li key={j}><Rich text={x} /></li>)}</ul> :
              b.type === "table" ? (
                <div key={i} className="x-tw"><table className="x-dt">
                  <thead><tr>{b.head.map((h, j) => <th key={j} scope="col"><Rich text={h} /></th>)}</tr></thead>
                  <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, n) => <td key={n} data-label={b.head[n]?.replace(/\*\*/g, "")}><Rich text={c} /></td>)}</tr>)}</tbody>
                </table></div>
              ) :
              <blockquote key={i}><Rich text={b.text} /></blockquote>,
            )}
          </div>

          {a.faq.length > 0 && (
            <div className="x-blk" style={{ marginTop: 40 }}><h2>Questions</h2><XFaq items={a.faq} /></div>
          )}
          {a.sources && a.sources.length > 0 && (
            <div className="x-blk x-src" style={{ marginTop: 32 }}>
              <h2>Sources</h2>
              <ol>{a.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.title}</a></li>)}</ol>
              <p className="x-note">Rules and prices change. Confirm each item with the source and the operator named on your quote before you fly.</p>
            </div>
          )}
        </div>
      </article>

      <XSection cap="Insights" title="Keep reading" href="/insights">
        <div className="x-cards">
          {related.map((r) => (
            <Link key={r.slug} href={`/insights/${r.slug}`} className="x-card">
              <div className="x-cap">{r.category}</div>
              <h3>{r.title}</h3>
            </Link>
          ))}
        </div>
      </XSection>
      <CharterBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
