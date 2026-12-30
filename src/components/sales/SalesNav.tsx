import Link from "next/link";

const TABS = [
  ["/jets-for-sale", "Overview"],
  ["/jets-for-sale/private", "Private sales"],
  ["/jets-for-sale/results", "Results"],
  ["/jets-for-sale/acquisitions", "Acquisitions"],
  ["/jets-for-sale/sell", "Sell your aircraft"],
] as const;

// Section tabs for Aircraft sales & acquisitions. Scrolls sideways on a phone.
export function SalesNav({ at }: { at: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="Aircraft sales" className="x-subnav">
      <div className="x-wrap">
        {TABS.map(([href, label]) => <Link key={href} href={href} aria-current={href === at ? "page" : undefined}>{label}</Link>)}
      </div>
    </nav>
  );
}
