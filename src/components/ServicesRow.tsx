import Link from "next/link";
import { SITE_SERVICES, type SiteServiceKey } from "@/lib/site-services";

export type ServiceKey = SiteServiceKey;

// The six EXJET services: icon over label, the selected one underlined in ink.
export function ServicesRow({ active = "charter", dark = false, className = "" }: { active?: ServiceKey | null; dark?: boolean; className?: string }) {
  return (
    <nav aria-label="Services" className={`no-scrollbar -mx-1 flex gap-1 overflow-x-auto ${dark ? "" : "border-b border-platinum"} ${className}`}>
      {SITE_SERVICES.map(({ key, label, href, icon: Icon }) => {
        const sel = key === active;
        return (
          <Link key={key} href={href} aria-current={sel ? "page" : undefined}
            className={`relative flex flex-none flex-col items-center gap-1.5 px-3 pb-3 pt-1 text-[12px] sm:flex-1 sm:px-2 font-semibold transition-colors ${
              dark ? (sel ? "text-white" : "text-white/70 hover:text-white") : (sel ? "text-ink" : "text-graphite hover:text-ink")}`}>
            <Icon size={26} strokeWidth={1.5} className={sel ? (dark ? "text-white" : "text-navy") : ""} aria-hidden />
            <span className="whitespace-nowrap">{label}</span>
            {sel && <span className={`absolute inset-x-4 bottom-0 h-[2px] rounded-full ${dark ? "bg-white" : "bg-ink"}`} aria-hidden />}
          </Link>
        );
      })}
    </nav>
  );
}
