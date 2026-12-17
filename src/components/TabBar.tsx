"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { hideTabBar } from "./chrome-routes";
import { XTABS } from "./x/nav";
import { XI } from "./x/icons";

// Phone tab bar from the EXJET booking design (Dec 17 2026): Book, My trips, Check in, Status, Member.
export function TabBar() {
  const path = usePathname();
  if (hideTabBar(path)) return null;
  return (
    <nav aria-label="App" className="x-tb">
      {XTABS.map((t) => {
        const on = t.match(path);
        return <Link key={t.href} href={t.href} className={on ? "x-on" : undefined} aria-current={on ? "page" : undefined}><XI n={t.icon} />{t.tab}</Link>;
      })}
    </nav>
  );
}
