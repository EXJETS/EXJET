import Link from "next/link";

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="EXJET home" className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/brand/exjet-chevron-light.svg" : "/brand/exjet-chevron.svg"} alt="EXJET" width={52} height={29} className="h-6 w-auto lg:h-7" />
    </Link>
  );
}
