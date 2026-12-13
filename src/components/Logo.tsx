import Link from "next/link";
import { ExjetWordmark } from "./BrandMark";

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="EXJET home" className={`inline-flex items-center ${className}`}>
      <ExjetWordmark dark={light} size={14} className="lg:h-4 lg:w-auto" />
    </Link>
  );
}
