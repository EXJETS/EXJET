"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { XNAV } from "./nav";

export function HeaderNav() {
  const p = usePathname();
  return (
    <nav aria-label="Main">
      {XNAV.map((n) => <Link key={n.href} href={n.href} className={n.match(p) ? "x-on" : undefined} aria-current={n.match(p) ? "page" : undefined}>{n.label}</Link>)}
    </nav>
  );
}
