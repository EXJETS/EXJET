import type { CategorySlug } from "@/lib/catalog";

const SCALE: Record<CategorySlug, number> = {
  light: 0.6, midsize: 0.7, "super-midsize": 0.78, heavy: 0.86, "ultra-long-range": 0.95, vip: 1,
};

// Line art stand in for aircraft without photos. The aircraft grows with the
// class so a row of classes reads as a size scale, like Blacklane's cars.
// kind "airliner" draws an airliner, "freighter" a windowless freighter.
export function JetArt({ category, kind = "jet", scale, className = "", label, dark = false }: {
  category?: CategorySlug; kind?: "jet" | "airliner" | "freighter"; scale?: number; className?: string; label?: string; dark?: boolean;
}) {
  const s = scale ?? (category ? SCALE[category] : 0.85) ?? 0.8;
  const ink = dark ? "#ffffff" : "#0a0a0a";
  const fill = dark ? "#0a0a0a" : "#ffffff";
  const soft = dark ? "#2b2d31" : "#e7e8ea";
  return (
    <div role="img" aria-label={label ?? "Aircraft illustration"} className={`relative grid place-items-center overflow-hidden ${dark ? "" : "bg-grid bg-mist"} ${className}`}>
      <svg viewBox="0 0 260 90" className="w-[88%]" aria-hidden>
        <g transform={`translate(${130 - 125 * s} ${48 - 44 * s}) scale(${s})`} fill="none" stroke={ink} strokeWidth={1.6 / s} strokeLinejoin="round">
          {kind === "jet" ? (
            <>
              <path fill={fill} d="M8 52 C 14 40, 36 35, 68 35 L 186 35 C 200 35, 210 32, 218 23 L 232 7 L 243 7 L 238 37 C 234 46, 222 52, 202 54 L 58 56 C 30 56, 12 56, 8 52 Z" />
              <path d="M226 7 L 252 7" strokeWidth={3 / s} strokeLinecap="round" />
              <rect x="166" y="26" width="40" height="13" rx="6.5" fill={fill} />
              <path d="M96 54 L 150 54 L 132 63 L 104 63 Z" fill={soft} />
              {[60, 74, 88, 102, 116, 130, 144].map((x) => <rect key={x} x={x} y="41" width="7" height="5" rx="2" fill={ink} stroke="none" />)}
              <path d="M22 44 C 26 41, 32 40, 38 40" />
            </>
          ) : (
            <>
              <path fill={fill} d="M4 50 C 8 36, 26 31, 52 31 L 200 31 C 212 31, 220 28, 226 20 L 238 4 L 249 4 L 246 34 C 244 44, 234 50, 214 52 L 46 54 C 22 54, 8 54, 4 50 Z" />
              <path d="M120 52 L 176 52 L 150 66 L 126 66 Z" fill={soft} />
              <rect x="128" y="60" width="26" height="10" rx="5" fill={fill} />
              <path d="M214 37 L 250 33 L 250 38 L 216 42 Z" fill={soft} />
              {kind === "airliner"
                ? Array.from({ length: 15 }, (_, i) => 40 + i * 11).map((x) => <rect key={x} x={x} y="38" width="5" height="5" rx="2" fill={ink} stroke="none" />)
                : <rect x="44" y="33" width="34" height="16" rx="2" strokeDasharray="3 2" />}
              <path d="M14 43 C 18 39, 24 37, 32 37" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
}
