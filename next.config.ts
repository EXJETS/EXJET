import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite"],
  async redirects() {
    const old = ["sales-acquisition", "parts", "insurance", "aviation-ai"];
    return [
      { source: "/services/charter", destination: "/private-jet-charter", permanent: true },
      { source: "/services/acmi", destination: "/private-jet-charter", permanent: true },
      // EXJET's six services (Dec 13 2026). Group and cargo charter are no longer offered on the site.
      { source: "/airliner-charter", destination: "/group-charter", permanent: false },
      { source: "/services/airliner-charter", destination: "/group-charter", permanent: false },
      { source: "/air-cargo-charter", destination: "/cargo-charter", permanent: false },
      { source: "/services/air-cargo-charter", destination: "/cargo-charter", permanent: false },
      ...["private-jet-charter", "dry-lease", "fractional"].map((s) => ({ source: `/services/${s}`, destination: `/${s}`, permanent: true })),
      // Articles hidden Dec 21 2026 (outside Charter, Empty legs and Membership), not deleted.
      ...["buying-a-pre-owned-business-jet", "how-fractional-jet-ownership-works", "what-is-a-dry-lease", "what-is-acmi-wet-lease", "charter-vs-fractional-vs-dry-lease-vs-ownership",
        "aircraft-management-explained", "business-jet-depreciation-basics", "business-jet-pre-buy-inspection", "how-business-jet-acquisition-works", "off-market-jets-explained",
      ].map((s) => ({ source: `/insights/${s}`, destination: "/insights", permanent: false })),
      { source: "/blog", destination: "/insights", permanent: true },
      { source: "/blog/:slug", destination: "/insights/:slug", permanent: true },
      { source: "/articles", destination: "/insights", permanent: true },
      ...old.map((s) => ({ source: `/services/${s}`, destination: "/services", permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;
