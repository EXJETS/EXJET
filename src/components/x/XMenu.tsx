"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { XCONC, XMORE, XNAV } from "./nav";
import { XI } from "./icons";

// Phone menu (Dec 24 2026 rebuild): the services, the four concierge services under
// Concierge, My trips and account, then Become a member.
export function XMenu({ signedIn }: { signedIn: boolean }) {
  const p = usePathname() ?? "/";
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (ref.current) ref.current.open = false; }, [p]);
  const items = XNAV.filter((n) => n.label !== "Concierge");
  const svc = XCONC.length ? 3 : items.length;
  return (
    <details className="x-mm" ref={ref}>
      <summary aria-label="Menu"><XI n="menu" /></summary>
      <div className="x-mmp" onClick={(e) => { if ((e.target as HTMLElement).closest("a") && ref.current) ref.current.open = false; }}>
        <nav aria-label="Menu">
          {items.slice(0, svc).map((n) => (
            <Link key={n.href} href={n.href} className={n.match(p) ? "x-on" : undefined} aria-current={n.match(p) ? "page" : undefined}><XI n={n.icon} />{n.label}<XI n="cd" className="x-i x-go" /></Link>
          ))}
          {XCONC.length > 0 && <div className="x-mmh">Concierge</div>}
          {XCONC.map((c) => (
            <Link key={c.href} href={c.href} className={p.startsWith(c.href) ? "x-on" : undefined}><XI n={c.icon} />{c.label}<XI n="cd" className="x-i x-go" /></Link>
          ))}
          <div className="x-mmh">More</div>
          {[...items.slice(svc), ...XMORE].map((n) => (
            <Link key={n.href} href={n.href} className={n.match(p) ? "x-on" : undefined}><XI n={n.icon} />{n.label}<XI n="cd" className="x-i x-go" /></Link>
          ))}
          <Link href={signedIn ? "/account" : "/login"}><XI n="user" />{signedIn ? "Account" : "Sign in"}<XI n="cd" className="x-i x-go" /></Link>
        </nav>
        <Link href="/membership#apply" className="x-btn x-w">Become a member</Link>
      </div>
    </details>
  );
}
