"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, PlaneTakeoff, Briefcase, MessageSquare, UserRound } from "lucide-react";

const TABS = [
  { href: "/", label: "Explore", icon: Compass, match: (p: string) => p === "/" },
  { href: "/search", label: "Charter", icon: PlaneTakeoff, match: (p: string) => p.startsWith("/search") || p.startsWith("/jets/") || p.startsWith("/book") },
  { href: "/trips", label: "Trips", icon: Briefcase, match: (p: string) => p.startsWith("/trips") },
  { href: "/inbox", label: "Inbox", icon: MessageSquare, match: (p: string) => p.startsWith("/inbox") },
  { href: "/account", label: "Account", icon: UserRound, match: (p: string) => p.startsWith("/account") || p.startsWith("/login") || p.startsWith("/signup") },
];

export function TabBar() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <nav aria-label="App" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-platinum bg-white/95 backdrop-blur-xl lg:hidden">
      <ul className="grid grid-cols-5">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const on = match(path);
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${on ? "text-ink" : "text-palladium"}`}>
                <Icon size={22} strokeWidth={on ? 2.2 : 1.7} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
