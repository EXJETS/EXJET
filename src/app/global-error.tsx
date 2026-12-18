"use client";
import { ExjetWordmark } from "@/components/BrandMark";

// Last resort when the root layout itself fails: plain HTML, brand colors only.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#06213e", color: "#fff", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={{ maxWidth: 440, padding: 24 }}>
          <ExjetWordmark height={12} className="block" />
          <h1 style={{ fontWeight: 400, fontSize: 26, margin: "24px 0 8px" }}>This page did not load.</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 15, lineHeight: 1.5 }}>Try again, or write to charter@exjet.com.</p>
          <button type="button" onClick={reset} style={{ marginTop: 24, height: 44, padding: "0 20px", background: "#fff", color: "#06213e", border: 0, fontSize: 14, cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
