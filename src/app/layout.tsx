import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/michroma/400.css";
import "./globals.css";
import "./xd.css";
import "./xd2.css";
import "./xd3.css";
import "./xd4.css";
import "./xd5.css";
import "./xd6.css";
import "./xd7.css";
import "./xd8.css";
import "./xd9.css";
import "./xd10.css";
import "./xd11.css";
import "./xd12.css";
import "./ex.css";
import { GeistMono } from "geist/font/mono";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChromeShell } from "@/components/ChromeShell";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "EXJET | Business aviation charter for executives", template: "%s | EXJET" },
  description: "Private jet charter booked like a flight. Confirmed one ways, membership, concierge and aircraft sales. Global Access, On-Demand.",
  applicationName: "EXJET",
  openGraph: { type: "website", siteName: "EXJET", images: [{ url: "/brand/exjet-og.jpg", width: 1200, height: 630, alt: "EXJET. Global Access, On-Demand." }] },
  twitter: { card: "summary_large_image" },
  // Favicon and app icons: the EXJET Michroma wordmark on navy (scripts/brand/build-icons.mjs).
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/favicon.svg", type: "image/svg+xml" }, { url: "/brand/exjet-app-icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/apple-touch-icon.png",
    other: [{ rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#06213E" }],
  },
  robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#06213e", width: "device-width", initialScale: 1, viewportFit: "cover" };

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "EXJET",
  alternateName: "Executive Jet",
  slogan: "Global Access, On-Demand.",
  url: SITE,
  logo: `${SITE}/brand/exjet-logo.png`,
  description: "Business aviation company based in Dallas Fort Worth, Texas: private jet charter, confirmed one way flights, membership, concierge, and aircraft sales and acquisitions.",
  knowsAbout: ["Private jet charter", "One way private jet flights", "Private jet membership", "Travel concierge", "Aircraft sales and acquisitions", "Business aviation"],
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressLocality: "Dallas", addressRegion: "TX", addressCountry: "US" },
  contactPoint: [
    { "@type": "ContactPoint", contactType: "charter", email: "charter@exjet.com" },
    { "@type": "ContactPoint", contactType: "sales", email: "sales@exjet.com" },
  ],
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "EXJET",
  url: SITE,
  inLanguage: "en-US",
  publisher: { "@id": `${SITE}/#organization` },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={GeistMono.variable}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 btn-primary">Skip to content</a>
        <ChromeShell><Header /></ChromeShell>
        <main id="main">{children}</main>
        <ChromeShell part="footer"><Footer /></ChromeShell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([orgJsonLd, siteJsonLd]) }} />
      </body>
    </html>
  );
}
