"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function UserMenu({ name, admin, extra = [] }: { name: string; admin: boolean; extra?: [string, string][] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  const initials = name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "EX";
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu"
        className="grid h-8 w-8 place-items-center rounded-full bg-[conic-gradient(from_180deg,#0b1a33,#1f4fa3,#c6cbd3,#0b1a33)] text-[11px] font-semibold text-white ring-2 ring-white">
        {initials}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-platinum bg-white py-1.5 text-[14px] shadow-[0_8px_30px_-8px_rgba(0,0,0,.2)]">
          <p className="truncate px-3 py-2 font-medium">{name}</p>
          <div className="divider my-1" />
          {[
            ["/book", "Book a jet"], ["/trips", "Trips"], ...extra, ["/inbox", "Inbox"], ["/account", "Account settings"], ["/jets-for-sale/list", "List a jet for sale"],
            ...(admin ? [["/admin", "Operations console"]] : []),
          ].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="mx-1.5 block rounded-md px-2.5 py-2 text-graphite hover:bg-mist hover:text-ink">{label}</Link>
          ))}
          <div className="divider my-1" />
          <form action="/logout" method="post">
            <button className="mx-1.5 w-[calc(100%-12px)] rounded-md px-2.5 py-2 text-left text-graphite hover:bg-mist hover:text-ink">Log out</button>
          </form>
        </div>
      )}
    </div>
  );
}
