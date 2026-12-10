"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { findAirport } from "@/lib/airports";

type Pt = { lat: number; lon: number };

function greatCircle(a: Pt, b: Pt, n = 48): [number, number][] {
  const r = Math.PI / 180;
  const [la1, lo1, la2, lo2] = [a.lat * r, a.lon * r, b.lat * r, b.lon * r];
  const d = 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2));
  if (d === 0) return [[a.lat, a.lon]];
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
    const y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
    const z = A * Math.sin(la1) + B * Math.sin(la2);
    out.push([Math.atan2(z, Math.sqrt(x * x + y * y)) / r, Math.atan2(y, x) / r]);
  }
  return out;
}

// Route map for the booking summary. Pins and great circle arcs for each leg
// on a grayscale basemap. Unknown codes are skipped.
export function RouteMap({ legs, className = "" }: { legs: { from: string; to: string }[]; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const key = legs.map((l) => `${l.from}-${l.to}`).join(",");
  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !el.current) return;
      map = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, dragging: true });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: "© OpenStreetMap contributors © CARTO", subdomains: "abcd", maxZoom: 12,
      }).addTo(map);
      const pts: [number, number][] = [];
      const seen = new Set<string>();
      for (const l of legs) {
        const a = findAirport(l.from), b = findAirport(l.to);
        if (!a || !b) continue;
        const arc = greatCircle(a, b);
        L.polyline(arc, { color: "#0a0a0a", weight: 2, dashArray: "6 6" }).addTo(map);
        for (const p of [a, b]) {
          pts.push([p.lat, p.lon]);
          if (seen.has(p.code)) continue;
          seen.add(p.code);
          L.marker([p.lat, p.lon], { icon: L.divIcon({ className: "exjet-pin", html: `<span>${p.code}</span>`, iconSize: [48, 22], iconAnchor: [24, 11] }) }).addTo(map);
        }
      }
      if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [36, 36], maxZoom: 7 });
      else map.setView([37, -96], 3);
    })();
    return () => { cancelled = true; map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <div ref={el} className={`z-0 ${className}`} aria-label="Route map" role="img" />;
}
