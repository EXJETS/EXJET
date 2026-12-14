import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EXJET",
    short_name: "EXJET",
    description: "Business aviation charter for executives. Global Access, On-Demand.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#06213e",
    icons: [
      { src: "/brand/exjet-icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/exjet-app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/exjet-app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
