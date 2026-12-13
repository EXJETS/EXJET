// EXJET mark (Palladium Navy, Dec 2026): two swept strokes crossing into an X.
// The long stroke is the wing. Drawn for EXJET; no third party marks.
export const MARK_PATHS = {
  wing: "M6 8 L20 8 L42 40 L28 40 Z",
  upper: "M42 8 L28 8 L19 21 L26 31 Z",
  lower: "M6 40 L16 40 L21 32.5 L14 22.5 Z",
};

export function ExjetMark({ size = 24, dark = false, className = "" }: { size?: number; dark?: boolean; className?: string }) {
  const a = dark ? "#ffffff" : "#0a1f44";
  const b = dark ? "#a9afb7" : "#2f6bff";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path d={MARK_PATHS.wing} fill={a} />
      <path d={MARK_PATHS.upper} fill={b} />
      <path d={MARK_PATHS.lower} fill={b} />
    </svg>
  );
}

export function ExjetWordmark({ dark = false, size = 22, className = "" }: { dark?: boolean; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${dark ? "text-white" : "text-navy"} ${className}`}>
      <ExjetMark size={size} dark={dark} />
      <span className="text-[17px] font-extrabold leading-none tracking-[0.18em] lg:text-[18px]">EXJET</span>
    </span>
  );
}
