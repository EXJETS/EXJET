// EXJET wordmark (Dec 2026): EXJET set in Michroma (SIL Open Font License, logo use
// permitted), wide tracked at 0.188 em, drawn as outlines so it renders the same
// everywhere. Colour follows currentColor: white on navy #06213E, navy on white,
// silver #C7CCD2 for premium accents. Do not redraw, restyle or re-space the letters.
// Source vector: public/brand/exjet-wordmark.svg.
export const WORDMARK_W = 693.04;
export const WORDMARK_H = 100;
export const WORDMARK_D = "M0 100V0H98.18V10.42H12.5V43.75H94.6V54.17H12.5V89.58H100V100ZM133.4 100 190.24 47.27 137.57 0H155.28L198.89 39.19L241.15 0H258.86L207.94 47.27L266.73 100H249.03L199.22 55.34L151.11 100ZM333.47 100Q321.03 100 314.03 96.42Q307.03 92.84 305.34 82.42Q304.3 76.24 304.3 66.67V62.5H316.8V66.67Q316.8 81.51 320.45 86.07Q322.46 88.54 325.69 89.19Q328.91 89.84 333.47 89.84H362.63Q373.9 89.84 378.68 85.84Q383.47 81.84 383.47 70.83V0H395.97V70.83Q395.97 86.72 388.68 93.23Q381.12 100 362.63 100ZM445.19 100V0H543.36V10.42H457.69V43.75H539.78V54.17H457.69V89.58H545.19V100ZM630.54 100V10.42H580.54V0H693.04V10.42H643.04V100Z";

/** The EXJET wordmark. Height sets the cap height in pixels. */
export function ExjetWordmark({ height = 14, className = "", title = "EXJET" }: { height?: number; className?: string; title?: string }) {
  return (
    <svg width={(height * WORDMARK_W) / WORDMARK_H} height={height} viewBox={`0 0 ${WORDMARK_W} ${WORDMARK_H}`} role="img" aria-label={title} className={className}>
      <path fill="currentColor" d={WORDMARK_D} />
    </svg>
  );
}

/** Kept for existing call sites: the lockup is now the wordmark alone. */
export const ExjetLockup = ExjetWordmark;
