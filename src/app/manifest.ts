import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EXJET",
    short_name: "EXJET",
    description: "Private jet charter marketplace. Search, compare and book private jets.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/brand/exjet-chevron-icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
