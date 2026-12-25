const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

/** Renders one or more schema.org objects as JSON-LD. */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/** BreadcrumbList from [label, path] pairs, Home first. */
export function breadcrumbs(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...items].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${path}` })),
  };
}

export const absUrl = (path: string) => `${SITE}${path}`;
