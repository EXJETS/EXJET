import Link from "next/link";
import { Plane, UsersRound, TicketPercent, CarFront, BedDouble } from "lucide-react";
import { marketplaceEnabled } from "@/lib/mkt/core";

export type ServiceKey = "jet" | "group" | "empty" | "chauffeur" | "stays";

// The five EXJET services, Airbnb style: icon over label, the selected one
// underlined in ink. Empty legs, chauffeur and accommodations live in the
// marketplace, so they only show where the marketplace is on.
const ALL: { key: ServiceKey; label: string; href: string; icon: typeof Plane; mkt?: boolean }[] = [
  { key: "jet", label: "Private jet", href: "/book?service=jet", icon: Plane },
  { key: "group", label: "Group charter", href: "/book?service=airliner", icon: UsersRound },
  { key: "empty", label: "Empty legs", href: "/empty-legs", icon: TicketPercent, mkt: true },
  { key: "chauffeur", label: "Chauffeur", href: "/chauffeur", icon: CarFront, mkt: true },
  { key: "stays", label: "Accommodations", href: "/stays", icon: BedDouble, mkt: true },
];

export function ServicesRow({ active = "jet", dark = false, className = "" }: { active?: ServiceKey | null; dark?: boolean; className?: string }) {
  const on = marketplaceEnabled();
  const items = ALL.filter((s) => on || !s.mkt);
  return (
    <nav aria-label="Services" className={`no-scrollbar -mx-1 flex gap-1 overflow-x-auto ${dark ? "" : "border-b border-platinum"} ${className}`}>
      {items.map(({ key, label, href, icon: Icon }) => {
        const sel = key === active;
        return (
          <Link key={key} href={href} aria-current={sel ? "page" : undefined}
            className={`relative flex flex-none flex-col items-center gap-1.5 px-3 pb-3 pt-1 text-[12px] sm:flex-1 sm:px-2 font-semibold transition-colors ${
              dark ? (sel ? "text-white" : "text-white/70 hover:text-white") : (sel ? "text-ink" : "text-graphite hover:text-ink")}`}>
            <Icon size={22} strokeWidth={1.5} className={sel ? (dark ? "text-white" : "text-flight-bright") : ""} aria-hidden />
            <span className="whitespace-nowrap">{label}</span>
            {sel && <span className={`absolute inset-x-4 bottom-0 h-[2px] rounded-full ${dark ? "bg-white" : "bg-ink"}`} aria-hidden />}
          </Link>
        );
      })}
    </nav>
  );
}
