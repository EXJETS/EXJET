"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { XCONC, XNAV } from "./nav";
import { XI } from "./icons";

// Desktop nav (Dec 24 2026 rebuild): five services; Concierge opens a menu with the trip
// bundle first, then hotels, rental cars and chauffeur.
// Dec 25 2026: four services (Charter, One ways, Membership, Aircraft sales); the Concierge menu is
// hidden with the concierge (XNAV leaves it out).
export function HeaderNav() {
  const p = usePathname() ?? "/";
  return (
    <nav className="e-nav" aria-label="Main">
      {XNAV.map((n) => n.label === "Concierge" ? (
        <div key={n.href} className={`e-dd${n.match(p) ? " e-on" : ""}`}>
          <button type="button" aria-haspopup="true" aria-current={n.match(p) ? "page" : undefined}>Concierge<XI n="cd" /></button>
          <div className="e-ddp">
            {XCONC.map((c, i) => (
              <Link key={c.href} href={c.href} className={i === 0 ? "e-bun" : undefined}>
                <span className="e-ic"><XI n={c.icon} /></span><span><b>{c.label}</b><span>{c.line}</span></span>
              </Link>
            ))}
            <Link href="/concierge"><span className="e-ic"><XI n="grid" /></span><span><b>All concierge services</b><span>How the desk arranges the trip around your flight.</span></span></Link>
          </div>
        </div>
      ) : (
        <Link key={n.href} href={n.href} className={n.match(p) ? "e-on" : undefined} aria-current={n.match(p) ? "page" : undefined}>{n.label}</Link>
      ))}
    </nav>
  );
}
