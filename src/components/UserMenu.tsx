"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, UserRound } from "lucide-react";

export function UserMenu({ name, admin }: { name: string; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu"
        className="flex h-10 items-center gap-2 rounded-full pl-3 pr-1.5 ring-1 ring-silver hover:shadow-md">
        <Menu size={16} />
        <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-white"><UserRound size={15} /></span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl bg-white py-2 shadow-xl ring-1 ring-platinum">
          <p className="truncate px-4 py-2 text-sm font-semibold">{name}</p>
          {[
            ["/trips", "Trips"], ["/inbox", "Inbox"], ["/account", "Account"], ["/jets-for-sale/list", "List a jet for sale"],
            ...(admin ? [["/admin", "Operations console"]] : []),
          ].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-[15px] hover:bg-mist">{label}</Link>
          ))}
          <form action="/logout" method="post" className="border-t border-platinum mt-1 pt-1">
            <button className="w-full px-4 py-2.5 text-left text-[15px] hover:bg-mist">Sign out</button>
          </form>
        </div>
      )}
    </div>
  );
}
