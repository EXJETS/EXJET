// EXJET's own logo: the chevron and EXJET wordmark, drawn from the official vector
// (public/brand/exjet-wordmark.svg). Colour follows currentColor: ink navy on light
// surfaces, white on navy. Do not redraw or restyle the marks.
const BASE = "matrix(1,0,0,-1,-136.6597,410.923)";
const CHEVRON_D = "M239.491 346.5286 303.9942 406.923 368.4974 346.5286 360.0624 339.4196 303.9942 377.5303 247.926 339.4196Z";
const LETTERS_D = "M327.8313 316.6373V311.1018H314.2896V287.7171C314.2925 287.6111 314.295 287.5048 314.295 287.3982 314.295 278.8974 305.4427 272.0064 294.5234 272.0064 283.6037 272.0064 274.7517 278.8974 274.7517 287.3982 274.7517 287.5048 274.7543 287.6111 274.7568 287.7171H281.804C281.8023 287.6562 281.8009 287.5952 281.8009 287.534 281.8009 282.064 287.4969 277.6297 294.5234 277.6297 301.5496 277.6297 307.2458 282.064 307.2458 287.534L307.245 287.617H307.2441V287.6513 287.6542L307.2427 287.7171H307.2441V311.1018H286.5988V316.6373ZM260.9765 274.1227 251.0033 274.2049 233.0575 291.0407 215.1113 274.2049 205.1385 274.1227 228.2871 295.5161 205.8684 316.548 215.1034 316.5174 233.0575 299.9248 251.0116 316.5174 260.2466 316.548 237.8279 295.5161ZM467.3288 316.6373V311.1018H445.2755V273.6317H437.9292V311.1018H415.876V316.6373ZM394.0662 279.5873V274.0518H354.439 350.8421 347.5037V316.6373H350.8421 354.439 394.0662V311.1018H354.439V299.0169H389.2453V293.4814H354.439V279.5873ZM187.2224 279.5873V274.0518H147.5952 143.998 140.6597V316.6373H143.998 147.5952 187.2224V311.1018H147.5952V299.0169H182.4015V293.4814H147.5952V279.5873Z";

/** The chevron alone (app icon, avatars, small spaces). */
export function ExjetChevron({ width = 28, className = "" }: { width?: number; className?: string }) {
  return (
    <svg width={width} height={(width * 67.5034) / 129.0064} viewBox="102.8313 4 129.0064 67.5034" aria-hidden="true" className={className}>
      <path transform={BASE} fill="currentColor" d={CHEVRON_D} />
    </svg>
  );
}

/** Horizontal lockup, chevron then wordmark, as on the 2026 flight wrap. */
export function ExjetLockup({ height = 14, className = "" }: { height?: number; className?: string }) {
  return (
    <svg width={(height * 439.47) / 44.631} height={height} viewBox="0 94.2857 439.47 44.631" role="img" aria-label="EXJET" className={className}>
      <g transform="translate(0 97) scale(0.58) translate(-102.8313 -4)"><path transform={BASE} fill="currentColor" d={CHEVRON_D} /></g>
      <g transform="translate(108.8 0)"><path transform={BASE} fill="currentColor" fillRule="evenodd" d={LETTERS_D} /></g>
    </svg>
  );
}

/** Official stacked logo: chevron over the wordmark. */
export function ExjetLogo({ width = 160, className = "" }: { width?: number; className?: string }) {
  return (
    <svg width={width} height={(width * 142.9166) / 334.6691} viewBox="0 0 334.6691 142.9166" role="img" aria-label="EXJET" className={className}>
      <path transform={BASE} fill="currentColor" fillRule="evenodd" d={CHEVRON_D + LETTERS_D} />
    </svg>
  );
}

/** Site header logo. */
export function ExjetWordmark({ dark = false, size = 14, className = "" }: { dark?: boolean; size?: number; className?: string }) {
  return <ExjetLockup height={size} className={`${dark ? "text-white" : "text-navy"} ${className}`} />;
}
