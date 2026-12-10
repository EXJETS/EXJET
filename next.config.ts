import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite"],
  async redirects() {
    const old = ["dry-lease", "fractional", "sales-acquisition", "parts", "insurance", "aviation-ai"];
    return [
      { source: "/services/charter", destination: "/private-jet-charter", permanent: true },
      { source: "/services/acmi", destination: "/airliner-charter", permanent: true },
      ...["private-jet-charter", "airliner-charter", "air-cargo-charter"].map((s) => ({ source: `/services/${s}`, destination: `/${s}`, permanent: true })),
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
