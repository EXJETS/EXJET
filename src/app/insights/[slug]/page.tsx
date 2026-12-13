import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ArrowRight } from "lucide-react";
import { articles, getArticle } from "@/content/articles";
import { dateShort } from "@/lib/format";
import { SITE_URL } from "@/lib/content-helpers";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title, description: a.description, keywords: a.keywords,
    alternates: { canonical: `/insights/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.description, publishedTime: a.publishedAt, modifiedTime: a.updatedAt ?? a.publishedAt, url: `/insights/${a.slug}`, siteName: "EXJET", images: ["/images/hero-g700-1280.webp"] },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const related = [...articles.filter((x) => x.slug !== a.slug && x.category === a.category), ...articles.filter((x) => x.slug !== a.slug && x.category !== a.category)].slice(0, 3);
  const modified = a.updatedAt ?? a.publishedAt;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description,
      datePublished: a.publishedAt, dateModified: modified, keywords: a.keywords.join(", "), articleSection: a.category,
      ...(a.summary ? { abstract: a.summary } : {}),
      author: { "@type": "Organization", name: "EXJET" },
      publisher: { "@type": "Organization", name: "EXJET", logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/exjet-wordmark.svg` } },
      mainEntityOfPage: `${SITE_URL}/insights/${a.slug}`,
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
    <article className="wrap py-10">
      <div className="mx-auto max-w-[720px]">
        <Link href="/insights" className="inline-flex items-center gap-1 text-[14px] font-medium text-graphite hover:text-ink"><ChevronLeft size={16} /> Insights</Link>
        <p className="eyebrow mt-6">{a.category}</p>
        <h1 className="mt-3 text-[32px] font-light leading-[1.12] tracking-[-0.02em] lg:text-[44px]">{a.title}</h1>
        <p className="mt-4 text-[19px] leading-relaxed text-charcoal">{a.description}</p>
        <p className="mt-4 text-[13px] text-palladium">EXJET Insights · <time dateTime={a.publishedAt}>{dateShort(a.publishedAt)}</time>{a.updatedAt && a.updatedAt !== a.publishedAt ? <> · Updated <time dateTime={a.updatedAt}>{dateShort(a.updatedAt)}</time></> : null} · {a.readMinutes} min read</p>
        {a.summary && (
          <div className="mt-6 border-l-2 border-navy bg-mist px-5 py-4">
            <p className="eyebrow">In short</p>
            <p className="mt-1 text-[16px] leading-relaxed text-ink">{a.summary}</p>
          </div>
        )}

        <div className="prose-exjet mt-8 border-t border-platinum pt-4">
          {a.body.map((b, i) =>
            b.type === "p" ? <p key={i}>{b.text}</p> :
            b.type === "h2" ? <h2 key={i}>{b.text}</h2> :
            b.type === "ul" ? <ul key={i}>{b.items.map((x) => <li key={x}>{x}</li>)}</ul> :
            <blockquote key={i}>{b.text}</blockquote>,
          )}
        </div>

        {a.faq.length > 0 && (
          <section className="mt-12">
            <h2 className="h2">Questions</h2>
            <div className="mt-4 divide-y divide-platinum border-y border-platinum">
              {a.faq.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="cursor-pointer list-none text-[16px] font-semibold">{f.q}</summary>
                  <p className="muted mt-2 text-[15px] leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-12 rounded-lg bg-ink p-6 text-white sm:p-8">
          <p className="text-xl font-semibold">Ready to fly?</p>
          <p className="mt-1 text-white/75">Search aircraft and request quotes from certificated operators.</p>
          <Link href="/book" className="btn mt-5 bg-white text-ink hover:bg-platinum">Book a jet <ArrowRight size={16} /></Link>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-[1000px]">
        <h2 className="h3">Keep reading</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {related.map((r) => (
            <Link key={r.slug} href={`/insights/${r.slug}`} className="card p-5 transition hover:ring-ink">
              <p className="eyebrow">{r.category}</p>
              <p className="mt-2 font-semibold leading-snug">{r.title}</p>
            </Link>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
