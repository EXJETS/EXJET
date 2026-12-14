import Link from "next/link";
import { ExjetWordmark } from "./BrandMark";

/** Wordmark linking home. light: white on navy (header, footer); otherwise navy on white. */
export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="EXJET home" className={`inline-flex items-center ${light ? "text-white" : "text-navy"} ${className}`}>
      <ExjetWordmark height={13} className="lg:h-[15px] lg:w-auto" />
    </Link>
  );
}
