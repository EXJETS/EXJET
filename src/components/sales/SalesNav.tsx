import Link from "next/link";

const TABS = [
  ["/jets-for-sale", "Auctions"],
  ["/jets-for-sale/private", "Private sales"],
  ["/jets-for-sale/results", "Results"],
  ["/jets-for-sale/acquisitions", "Acquisitions"],
  ["/jets-for-sale/sell", "Sell your aircraft"],
] as const;

// Section tabs for Aircraft sales & acquisitions. Scrolls sideways on a phone.
export function SalesNav({ at }: { at: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="Aircraft sales" className="sticky top-[60px] z-20 border-b border-line bg-white/95 backdrop-blur lg:top-[84px]">
      <div className="wrap flex gap-6 overflow-x-auto [scrollbar-width:none]">
        {TABS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={href === at ? "page" : undefined}
            className={`shrink-0 border-b-2 py-3.5 font-display text-[10px] uppercase tracking-[0.16em] ${href === at ? "border-navy text-navy" : "border-transparent text-graphite hover:text-ink"}`}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
