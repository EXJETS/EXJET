"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, CircleUserRound } from "@/components/icons";
import { BoardingPass, JetDeparture } from "@/components/icons";
import { hideTabBar } from "./chrome-routes";

const TABS = [
  { href: "/", label: "Book", icon: JetDeparture, match: (p: string) => p === "/" || p.startsWith("/book") || p.startsWith("/search") || p.startsWith("/jets/") || p.startsWith("/categories") || p.startsWith("/empty-legs") || p.startsWith("/chauffeur") || p.startsWith("/stays") },
  { href: "/trips", label: "Trips", icon: BoardingPass, match: (p: string) => p.startsWith("/trips") },
  { href: "/inbox", label: "Inbox", icon: MessageSquare, match: (p: string) => p.startsWith("/inbox") },
  { href: "/account", label: "Account", icon: CircleUserRound, match: (p: string) => p.startsWith("/account") || p.startsWith("/login") || p.startsWith("/signup") || p.startsWith("/verify") || p.startsWith("/rewards") },
];

export function TabBar() {
  const path = usePathname();
  if (hideTabBar(path)) return null;
  return (
    <nav aria-label="App" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-platinum bg-white/95 backdrop-blur-md lg:hidden">
      <ul className="grid grid-cols-4">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const on = match(path);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-1 pb-1.5 pt-2 text-[11px] font-medium ${on ? "text-ink" : "text-palladium"}`}>
                <Icon size={21} strokeWidth={on ? 1.7 : 1.3} className={on ? "text-navy" : ""} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
