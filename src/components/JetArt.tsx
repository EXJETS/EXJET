import type { CategorySlug } from "@/lib/catalog";
import { drawProfile, profileFor, VIEWBOX, type Layer, type ProfileSpec, type Role } from "@/lib/jet-profiles";

const SCALE: Record<CategorySlug, number> = {
  light: 0.7, midsize: 0.76, "super-midsize": 0.82, heavy: 0.88, "ultra-long-range": 0.94, vip: 1,
};

type Paint = { fill: string; stroke?: string };
const LIGHT: Record<Role, Paint> = {
  body: { fill: "#ffffff", stroke: "#8e98a4" },
  shade: { fill: "#dfe3e8" },
  deep: { fill: "#5b6673" },
  glass: { fill: "#0f1b2a" },
  line: { fill: "none", stroke: "#8e98a4" },
};
const DARK: Record<Role, Paint> = {
  body: { fill: "#f4f6f8", stroke: "#9aa5b2" },
  shade: { fill: "#c9d0d8" },
  deep: { fill: "#4a5664" },
  glass: { fill: "#0f1b2a" },
  line: { fill: "none", stroke: "#9aa5b2" },
};

const cache = new Map<string, Layer[]>();
function layers(p: ProfileSpec) {
  let l = cache.get(p.key);
  if (!l) cache.set(p.key, (l = drawProfile(p)));
  return l;
}

// Side profile of the aircraft, drawn for its type when the type is known and
// for its class otherwise: original drawings of a white aircraft, nose left,
// as on a spec sheet. Used wherever there is no photo of that exact model.
// The aircraft grows with the class so a row of classes reads as a size scale.
export function JetArt({ category, type, kind = "jet", scale, className = "", label, dark = false }: {
  category?: CategorySlug; type?: string | null; kind?: "jet" | "airliner" | "freighter"; scale?: number; className?: string; label?: string; dark?: boolean;
}) {
  const s = scale ?? (category ? SCALE[category] : 0.9) ?? 0.9;
  const p = profileFor(type, category, kind);
  const paint = dark ? DARK : LIGHT;
  const [cx, cy] = [530, -15];
  return (
    <div role="img" aria-label={label ?? `${type || p.label} illustration`} className={`relative grid place-items-center overflow-hidden ${dark ? "" : "bg-mist"} ${className}`}>
      <svg viewBox={VIEWBOX} className="w-[92%]" aria-hidden strokeLinejoin="round" strokeLinecap="round">
        <g transform={`translate(${cx * (1 - s)} ${cy * (1 - s)}) scale(${s})`}>
          {layers(p).map((l, i) => {
            const c = paint[l.role];
            return <path key={i} d={l.d} fill={c.fill} stroke={c.stroke ?? "none"} strokeWidth={c.stroke ? 1 : 0} vectorEffect="non-scaling-stroke" />;
          })}
        </g>
      </svg>
    </div>
  );
}
