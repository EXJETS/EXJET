"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UserCheck, Inbox, ClipboardList, Landmark, Building2, Mail } from "@/components/icons";
import { BoardingPass, type IconType, JetChauffeur, JetProfile } from "@/components/icons";

export type StaffLink = { href: string; label: string; icon: string; badge?: number; exact?: boolean };
const ICONS: Record<string, IconType> = { dash: LayoutDashboard, accounts: UserCheck, requests: ClipboardList, inbox: Inbox, bookings: BoardingPass, finance: Landmark, directory: Building2, partners: JetChauffeur, sink: Mail, portal: JetProfile };

export function StaffNav({ links }: { links: StaffLink[] }) {
  const path = usePathname();
  const on = (l: StaffLink) => (l.exact ? path === l.href : path === l.href || path.startsWith(`${l.href}/`));
  return (
    <>
      {/* Phones and tablets: one scrolling row under the workspace bar */}
      <nav aria-label="Workspace" className="no-scrollbar flex gap-2 overflow-x-auto border-b border-platinum bg-white px-4 py-2 lg:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={on(l) ? "page" : undefined} className={`chip shrink-0 ${on(l) ? "chip-on" : ""}`}>
            {l.label}{l.badge ? <span className={`ml-1 rounded-full px-1.5 text-[11px] ${on(l) ? "bg-white text-ink" : "bg-navy text-white"}`}>{l.badge}</span> : null}
          </Link>
        ))}
      </nav>
      {/* Desktop: fixed sidebar */}
      <nav aria-label="Workspace" className="hidden lg:block">
        <ul className="space-y-0.5">
          {links.map((l) => {
            const Icon = ICONS[l.icon] ?? LayoutDashboard;
            const active = on(l);
            return (
              <li key={l.href}>
                <Link href={l.href} aria-current={active ? "page" : undefined}
                  className={`flex h-9 items-center gap-3 rounded-md px-3 text-[14px] transition ${active ? "bg-white/10 font-medium text-white" : "text-[#aab3c2] hover:bg-white/5 hover:text-white"}`}>
                  <Icon size={16} aria-hidden />
                  <span className="flex-1 truncate">{l.label}</span>
                  {l.badge ? <span className="rounded-full bg-white px-1.5 text-[11px] font-semibold text-ink">{l.badge}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
