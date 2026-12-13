import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TabBar } from "@/components/TabBar";
import { ChromeShell } from "@/components/ChromeShell";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "EXJET | Private jet charter marketplace", template: "%s | EXJET" },
  description: "Book a private jet the way you book a car: pick your route, choose an aircraft class, see an estimate and get quotes from certificated operators.",
  applicationName: "EXJET",
  openGraph: { type: "website", siteName: "EXJET", images: ["/images/hero-g700-1280.webp"] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/exjet-chevron-icon.svg" },
  robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "EXJET",
  url: SITE,
  logo: `${SITE}/brand/exjet-wordmark.svg`,
  description: "Private jet charter marketplace and business aviation services based in Dallas Fort Worth, Texas.",
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressLocality: "Dallas", addressRegion: "TX", addressCountry: "US" },
  contactPoint: [
    { "@type": "ContactPoint", contactType: "charter", email: "charter@exjet.com" },
    { "@type": "ContactPoint", contactType: "sales", email: "sales@exjet.com" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 btn-primary">Skip to content</a>
        <ChromeShell><Header /></ChromeShell>
        <main id="main">{children}</main>
        <ChromeShell part="footer"><Footer /></ChromeShell>
        <TabBar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
