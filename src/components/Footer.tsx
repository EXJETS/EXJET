import Link from "next/link";
import { BROKER_STATEMENT, SINGLE_ENTITY, MARKS_NOTE } from "@/lib/legal";
import { Lockup } from "./x/icons";
import { CONCIERGE_SHOWN } from "@/lib/site-services";

// Footer, rebuilt Dec 24 2026: the Michroma lockup, four columns that follow the services
// (Fly, Membership, Concierge, Company), the broker statement and the legal links.
// Dec 25 2026: the four services set the columns (Fly, Membership, Aircraft sales, Company); the
// Concierge column returns when the concierge is shown again.
const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Fly", links: [["/private-jet-charter", "Aircraft sourcing"], ["/empty-legs", "Confirmed one ways"], ["/services#chauffeur", "Chauffeur service"], ["/services#door-to-door", "Door to door coordination"], ["/fleet", "Aircraft"], ["/routes", "Popular routes"], ["/destinations", "Destinations"], ["/range-map", "Range map"]] },
  { title: "Membership", links: [["/membership", "Plans"], ["/membership#savings", "Savings"], ["/membership#apply", "Apply"], ["/legal/membership", "Membership terms"]] },
  CONCIERGE_SHOWN
    ? { title: "Concierge", links: [["/trip-bundle", "Trip bundle"], ["/hotels", "Hotels"], ["/rental-cars", "Rental cars"], ["/chauffeur", "Chauffeur"], ["/jets-for-sale", "Aircraft sales"]] }
    : { title: "Aircraft sales", links: [["/jets-for-sale", "Jets for sale"], ["/jets-for-sale/acquisitions", "Acquisitions"], ["/jets-for-sale/sell", "Sell your aircraft"], ["/insights/how-business-jet-acquisition-works", "How acquisition works"]] },
  { title: "Company", links: [["/trips", "My trips"], ["/about", "About EXJET"], ["/insights", "Insights"], ["/help", "Help"], ["/contact", "Contact"]] },
];
const LEGAL: [string, string][] = [["/legal/terms", "Terms"], ["/legal/privacy", "Privacy"], ["/legal/privacy-choices", "Do Not Sell or Share My Personal Information"], ["/legal/cookies", "Cookies"], ["/legal/marketplace", "Broker disclosure"], ["/legal/refunds", "Refunds"], ["/legal/accessibility", "Accessibility"]];

export function Footer() {
  return (
    <footer className="e-ft">
      <div className="e-wrap">
        <div className="e-top">
          <div className="e-brand">
            <Lockup className="x-lk e-lk" />
            <a href="mailto:charter@exjet.com">charter@exjet.com</a>
            <a href="mailto:sales@exjet.com">sales@exjet.com</a>
          </div>
          <div className="e-cols">
            {COLS.map((c) => (
              <div key={c.title}>
                <h4>{c.title}</h4>
                <ul>{c.links.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <p className="e-disc">{BROKER_STATEMENT} {SINGLE_ENTITY} {MARKS_NOTE}</p>
        <div className="e-lg">
          <span>© {new Date().getFullYear()} EXJET LLC · Dallas Fort Worth, Texas</span>
          {LEGAL.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}
        </div>
      </div>
    </footer>
  );
}
