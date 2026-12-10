import type { CategorySlug } from "@/lib/catalog";

const SCALE: Record<CategorySlug, number> = {
  light: 0.6, midsize: 0.7, "super-midsize": 0.78, heavy: 0.86, "ultra-long-range": 0.95, vip: 1,
};

// Line art stand in for aircraft without photos. The jet grows with the
// class so the row of classes reads as a size scale, like Blacklane's cars.
export function JetArt({ category, className = "", label }: { category: CategorySlug; className?: string; label?: string }) {
  const s = SCALE[category] ?? 0.8;
  return (
    <div role="img" aria-label={label ?? "Aircraft illustration"} className={`bg-grid relative grid place-items-center overflow-hidden bg-mist ${className}`}>
      <svg viewBox="0 0 260 90" className="w-[88%]" aria-hidden>
        <g transform={`translate(${130 - 125 * s} ${48 - 44 * s}) scale(${s})`} fill="none" stroke="#0a0a0a" strokeWidth={1.6 / s} strokeLinejoin="round">
          <path fill="#fff" d="M8 52 C 14 40, 36 35, 68 35 L 186 35 C 200 35, 210 32, 218 23 L 232 7 L 243 7 L 238 37 C 234 46, 222 52, 202 54 L 58 56 C 30 56, 12 56, 8 52 Z" />
          <path d="M226 7 L 252 7" strokeWidth={3 / s} strokeLinecap="round" />
          <rect x="166" y="26" width="40" height="13" rx="6.5" fill="#fff" />
          <path d="M96 54 L 150 54 L 132 63 L 104 63 Z" fill="#e7e8ea" />
          {[60, 74, 88, 102, 116, 130, 144].map((x) => <rect key={x} x={x} y="41" width="7" height="5" rx="2" fill="#0a0a0a" stroke="none" />)}
          <path d="M22 44 C 26 41, 32 40, 38 40" />
        </g>
      </svg>
    </div>
  );
}
