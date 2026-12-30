import type { Metadata } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
const OG = "/brand/exjet-og.jpg";

/** Page metadata with canonical, Open Graph and X card in one place. */
export function pageMeta({ title, description, path, image, keywords }: { title: string; description: string; path: string; image?: string; keywords?: string[] }): Metadata {
  const img = image || OG;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title: `${title} | EXJET`, description, siteName: "EXJET", images: [img] },
    twitter: { card: "summary_large_image", title: `${title} | EXJET`, description, images: [img] },
  };
}

/** schema.org FAQPage from question and answer pairs. */
export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** schema.org Service for private jet charter in a place. */
export function charterServiceLd({ name, path, area, description }: { name: string; path: string; area: string; description: string }) {
  return {
    "@context": "https://schema.org", "@type": "Service", "@id": `${SITE}${path}#service`,
    name, serviceType: "Private jet charter", description, url: `${SITE}${path}`,
    provider: { "@type": "Organization", name: "EXJET", url: SITE },
    areaServed: { "@type": "Place", name: area },
  };
}
