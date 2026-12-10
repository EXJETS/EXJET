import Link from "next/link";

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="EXJET home" className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/brand/exjet-mark-light.svg" : "/brand/exjet-mark.svg"} alt="EXJET" width={104} height={36} className="h-8 w-auto" />
    </Link>
  );
}
