import type { CategorySlug } from "@/lib/catalog";

const SCALE: Record<CategorySlug, number> = {
  light: 0.62, midsize: 0.7, "super-midsize": 0.78, heavy: 0.86, "ultra-long-range": 0.94, vip: 1,
};

// Line drawings for aircraft without photos, drawn on the same chamfered
// geometry as the EXJET icon set: one hairline stroke, square ends, no fills.
// The aircraft grows with the class so a row of classes reads as a size scale.
export function JetArt({ category, kind = "jet", scale, className = "", label, dark = false }: {
  category?: CategorySlug; kind?: "jet" | "airliner" | "freighter"; scale?: number; className?: string; label?: string; dark?: boolean;
}) {
  const s = scale ?? (category ? SCALE[category] : 0.85) ?? 0.8;
  const ink = dark ? "#ffffff" : "#06213e";
  const quiet = dark ? "rgba(255,255,255,.35)" : "#c7ccd2";
  const ns = { vectorEffect: "non-scaling-stroke" as const };
  return (
    <div role="img" aria-label={label ?? "Aircraft illustration"} className={`relative grid place-items-center overflow-hidden ${dark ? "" : "bg-mist"} ${className}`}>
      <svg viewBox="0 2 24 16" className="w-[88%]" aria-hidden fill="none" strokeLinecap="square" strokeLinejoin="miter" strokeMiterlimit={8}>
        <g transform={`translate(${12 - 12 * s} ${10 - 8 * s}) scale(${s})`} stroke={ink} strokeWidth={1.25}>
          {kind === "jet" ? (
            <>
              <path {...ns} d="M1.5 13.5h18l3-1.75-3-1.75h-11L5 5H3l.5 5h-2z" />
              <path {...ns} d="M2 5h4.5M7.5 7.5H12v1.6H7.5zM9.6 9.1v.9M10.5 13.5l3 3h3l-1.5-3M19.4 10.6l1.1.7" />
              <path {...ns} d="M11 11.6h.5M12.6 11.6h.5M14.2 11.6h.5M15.8 11.6h.5M17.4 11.6h.5" strokeWidth={2} strokeLinecap="butt" />
            </>
          ) : (
            <>
              <path {...ns} d="M.5 13.5H20l3-1.75-3-1.75H5.8L2.4 4.5H.9l.5 5.5H.5z" />
              <path {...ns} d="M9 13.5l2.5 2.5h3.5l-1.5-2.5M10.5 15.2h3.6v1.8h-3.6zM20 10.6l1.1.7" />
              {kind === "airliner"
                ? <path {...ns} d="M6.5 11.6h.4M7.8 11.6h.4M9.1 11.6h.4M10.4 11.6h.4M11.7 11.6h.4M13 11.6h.4M14.3 11.6h.4M15.6 11.6h.4M16.9 11.6h.4M18.2 11.6h.4" strokeWidth={2} strokeLinecap="butt" />
                : <path {...ns} d="M5.5 10.6h4v2.4h-4z" strokeDasharray="1.5 1.5" />}
            </>
          )}
          <path {...ns} d="M0 17.4h24" stroke={quiet} strokeWidth={1} />
        </g>
      </svg>
    </div>
  );
}
