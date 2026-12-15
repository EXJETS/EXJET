import Link from "next/link";
import { ExjetLockup, ExjetWordmark } from "./BrandMark";

/**
 * The mark linking home. light: white on navy (header, footer); otherwise navy on white.
 * lockup: EXJET over the tagline, centred to one width (the primary mark); otherwise the wordmark alone.
 */
export function Logo({ light = false, lockup = false, width = 150, align = "left", className = "" }: { light?: boolean; lockup?: boolean; width?: number; align?: "left" | "center"; className?: string }) {
  return (
    <Link href="/" aria-label="EXJET home" className={`inline-flex items-center ${light ? "text-white" : "text-navy"} ${className}`}>
      {lockup ? <ExjetLockup width={width} align={align} on={light ? "navy" : "white"} /> : <ExjetWordmark height={13} className="lg:h-[15px] lg:w-auto" />}
    </Link>
  );
}
