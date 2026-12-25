"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, IdCard, Tag, Send, History, Upload } from "@/components/icons";
import { JetDeparture, JetProfile } from "@/components/icons";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/rfqs", label: "Charter requests", icon: JetDeparture },
  { href: "/admin/one-ways", label: "One ways", icon: Send },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/admin/kyc", label: "Identity review", icon: IdCard },
  { href: "/admin/listings", label: "Sale listings", icon: Tag },
  { href: "/admin/aircraft", label: "Aircraft", icon: JetProfile },
  { href: "/admin/outbox", label: "Outbox", icon: Send },
  { href: "/admin/events", label: "Audit log", icon: History },
  { href: "/admin/import", label: "Data import", icon: Upload },
];

export function AdminNav() {
  const path = usePathname();
  const on = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <>
      <nav aria-label="Admin" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:hidden">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={`chip shrink-0 ${on(l.href) ? "chip-on" : ""}`}>{l.label}</Link>
        ))}
      </nav>
      <nav aria-label="Admin" className="hidden lg:block">
        <ul className="space-y-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium ${on(href) ? "bg-ink text-white" : "text-charcoal hover:bg-mist"}`}>
                <Icon size={17} /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
