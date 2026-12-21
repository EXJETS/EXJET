import type { Metadata } from "next";

// Dec 21 2026, EXJET: "That's all we're offering" (charter, empty legs, membership).
// Aircraft sales & acquisitions is hidden, not deleted: no links, not in the sitemap, not indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function JetsForSaleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
