import { XI } from "./icons";
import { BUNDLE, CONCIERGE, type ConciergeKey } from "@/lib/concierge";
import { CONCIERGE_SHOWN } from "@/lib/site-services";

// One search, a tab for each service (Dec 23 2026, EXJET: "EXJET is like an OTA but for uhnwi").
// Jets lead and search live; hotels, rental cars and chauffeur open their request on their own page.
export function XSvcTabs({ on }: { on: "jets" | ConciergeKey }) {
  // Dec 25 2026: with the concierge hidden only jets remain, so the tab row is left out.
  if (!CONCIERGE_SHOWN) return null;
  const T: [string, string, string, string][] = [["jets", "/#quote", "plane", "Jets"], ...[BUNDLE, ...CONCIERGE].map((c) => [c.key, `${c.href}#request`, c.icon, c.tab] as [string, string, string, string])];
  return (
    <nav className="x-ftabs x-svt" aria-label="Services">
      {T.map(([k, href, n, l]) => <a key={k} href={href} className={k === on ? "x-on" : undefined} aria-current={k === on ? "page" : undefined}><XI n={n} />{l}</a>)}
    </nav>
  );
}
