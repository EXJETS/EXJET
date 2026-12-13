"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/ops", "Overview"], ["/ops/requests", "Requests and quotes"], ["/ops/inbound", "Quote inbox"], ["/ops/bookings", "Bookings"],
  ["/ops/finance", "EXPAY and finance"], ["/ops/directory", "Operator database"], ["/ops/partners", "Ground and hospitality"], ["/ops/sink", "Email sink"],
] as const;

export function OpsNav() {
  const path = usePathname();
  const on = (h: string) => (h === "/ops" ? path === "/ops" : path.startsWith(h));
  return (
    <nav aria-label="Operations" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
      {LINKS.map(([h, l]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className={`chip shrink-0 ${on(h) ? "chip-on" : ""}`}>{l}</Link>)}
    </nav>
  );
}
