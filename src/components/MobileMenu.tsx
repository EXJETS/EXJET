"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "@/components/icons";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}
        className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white lg:hidden">
        {open ? <X size={16} /> : <Menu size={16} />}
      </button>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[60px] z-50 overflow-y-auto bg-white lg:hidden">
          <nav aria-label="Mobile" className="wrap py-4">
            <ul className="divide-y divide-line">
              {items.map((n) => (
                <li key={n.href}><Link href={n.href} className="flex h-12 items-center text-[16px] font-medium text-ink">{n.label}</Link></li>
              ))}
              {[["/how-it-works", "How it works"], ["/find-a-flight", "Find a flight"], ["/insights", "Insights"], ["/help", "Help center"], ["/contact", "Contact"]].map(([href, label]) => (
                <li key={href}><Link href={href} className="flex h-12 items-center text-[16px] text-graphite">{label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
