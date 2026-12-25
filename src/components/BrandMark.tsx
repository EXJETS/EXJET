// EXJET marks (corporate identity, Dec 14 2026). Drawn as Michroma and Inter outlines so they
// render the same everywhere; built by scripts/brand/build-lockup.py.
//   Lockup: EXJET over GLOBAL ACCESS ON-DEMAND™, no rule. Both lines share one width W, so the
//   tagline is centred under EXJET. X = 0.127 W, gap 0.5 X, tagline cap 0.24 X, TM hangs
//   outside W. On navy: white wordmark, silver #9BA6B3 tagline. On white: the whole lockup navy.
//   Wordmark: EXJET alone, tracked 0.20 em, for tight spots.
//   Favicon, app icons and social card carry the wordmark too (scripts/brand/build-icons.mjs).
//   The old chevron symbol is retired and appears nowhere.
// Weight: EXJET carries a matching stroke of 2.6 percent of cap height (stems about 21 percent
// heavier than Michroma), added Dec 20 2026 at EXJET's request. Letterforms and spacing unchanged.
// Never stretch, shadow or recolour the marks.
import {
  LOCKUP_W, LOCKUP_H, LOCKUP_TM_OVERHANG, LOCKUP_WORDMARK_D, LOCKUP_TAGLINE_D, LOCKUP_TM_D,
  WORDMARK_W, WORDMARK_H, WORDMARK_D,
} from "./brand/lockup-data";

export { WORDMARK_W, WORDMARK_H, WORDMARK_D };

/** Extra weight for EXJET, as stroke width in outline units (cap height 100 for the wordmark). */
export const WORDMARK_BOLD = 2.6;
const bold = (capHeight: number) => ({ stroke: "currentColor", strokeWidth: +(WORDMARK_BOLD * capHeight / 100).toFixed(2), strokeLinejoin: "miter" as const, strokeMiterlimit: 10 });

/** The EXJET wordmark alone. Height sets the cap height in pixels. */
export function ExjetWordmark({ height = 14, className = "", title = "EXJET" }: { height?: number; className?: string; title?: string }) {
  return (
    <svg width={(height * WORDMARK_W) / WORDMARK_H} height={height} viewBox={`0 0 ${WORDMARK_W} ${WORDMARK_H}`} overflow="visible" role="img" aria-label={title} className={className}>
      <path fill="currentColor" d={WORDMARK_D} {...bold(WORDMARK_H)} />
    </svg>
  );
}

/**
 * The primary lockup. width is W in pixels: the shared width of EXJET and the tagline.
 * align "center" pads both sides by the TM overhang so W sits on the centre line;
 * "left" starts the ink at the left edge. on "navy" sets the silver tagline; on "white" sets it navy.
 */
export function ExjetLockup({ width = 160, align = "left", on = "navy", className = "", title = "EXJET. Global Access On-Demand." }: {
  width?: number; align?: "left" | "center"; on?: "navy" | "white"; className?: string; title?: string;
}) {
  const padL = align === "center" ? LOCKUP_TM_OVERHANG : 0;
  const vbW = LOCKUP_W + LOCKUP_TM_OVERHANG + padL;
  const k = width / LOCKUP_W;
  const tag = on === "navy" ? "#9BA6B3" : "currentColor";
  // Round letters overshoot the cap line by about 2%, so keep a little room above and below.
  const bleed = 4;
  const vbH = LOCKUP_H + bleed * 2;
  return (
    <svg width={+(vbW * k).toFixed(2)} height={+(vbH * k).toFixed(2)} viewBox={`${-padL} ${-bleed} ${vbW} ${vbH}`} overflow="visible" role="img" aria-label={title} className={className}>
      <path fill="currentColor" d={LOCKUP_WORDMARK_D} {...bold(127)} />
      <path fill={tag} d={LOCKUP_TAGLINE_D} />
      <path fill={tag} d={LOCKUP_TM_D} />
    </svg>
  );
}
