"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Phone navigation (wireframe v3, Dec 16 2026): a quiet "Menu" label in the bar opens a full
// screen night panel. The three services lead, large and numbered; the rest sit in two quiet
// columns; one action closes the panel. Styles are plain CSS (.xmenu) so the website copy's
// script builds the same panel.
const MORE: [string, string][] = [
  ["/trips", "Trips"], ["/inbox", "Inbox"], ["/how-it-works", "How it works"], ["/find-a-flight", "Find a flight"],
  ["/routes", "Popular routes"], ["/insights", "Insights"], ["/help", "Help center"], ["/contact", "Contact"],
];

export function MobileMenu({ items, signedIn = false }: { items: { href: string; label: string }[]; signedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(60);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) setTop(Math.max(0, document.querySelector("header")?.getBoundingClientRect().bottom ?? 60));
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const more: [string, string][] = [...MORE, signedIn ? ["/account", "Account"] : ["/login", "Sign in"]];
  return (
    <>
      <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="xmenu-btn lg:hidden">
        {open ? <>Close <span className="xmenu-x" aria-hidden /></> : <>Menu <span className="xmenu-bars" aria-hidden><i /><i /></span></>}
      </button>
      {open && (
        <div className="xmenu lg:hidden" style={{ top }}>
          <nav aria-label="Mobile">
            <ol className="xmenu-main">
              {items.map((n, i) => (
                <li key={n.href}><Link href={n.href}><small>{String(i + 1).padStart(2, "0")}</small>{n.label}</Link></li>
              ))}
            </ol>
            <p className="xmenu-cap">More</p>
            <ul className="xmenu-sub">
              {more.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}
            </ul>
          </nav>
          <Link href="/search" className="xmenu-cta">Search aircraft</Link>
          <p className="xmenu-foot">EXJET · Private aviation, made to measure</p>
        </div>
      )}
    </>
  );
}
