"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { XMORE, XNAV } from "./nav";
import { XI } from "./icons";

// Phone menu (website wireframe, Dec 20 2026): one button at the right of the top bar opens
// the four services, My trips, account and Request a quote. No app tab bar.
export function XMenu({ signedIn }: { signedIn: boolean }) {
  const p = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (ref.current) ref.current.open = false; }, [p]);
  return (
    <details className="x-mm" ref={ref}>
      <summary aria-label="Menu"><XI n="menu" /></summary>
      <div className="x-mmp" onClick={(e) => { if ((e.target as HTMLElement).closest("a") && ref.current) ref.current.open = false; }}>
        <nav aria-label="Menu">
          {[...XNAV, ...XMORE].map((n) => (
            <Link key={n.href} href={n.href} className={n.match(p) ? "x-on" : undefined} aria-current={n.match(p) ? "page" : undefined}><XI n={n.icon} />{n.label}<XI n="cd" className="x-i x-go" /></Link>
          ))}
          <Link href={signedIn ? "/account" : "/login"}><XI n="user" />{signedIn ? "Account" : "Sign in"}<XI n="cd" className="x-i x-go" /></Link>
        </nav>
        <Link href="/membership#apply" className="x-btn x-w">Become a member</Link>
        <Link href="/#quote" className="x-btn x-ghost x-w" style={{ marginTop: 10 }}>Request a quote</Link>
      </div>
    </details>
  );
}
