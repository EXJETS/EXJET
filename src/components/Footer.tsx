import Link from "next/link";
import { BROKER_STATEMENT, SINGLE_ENTITY, MARKS_NOTE } from "@/lib/legal";
import { Lockup } from "./x/icons";

// Footer from the EXJET booking design (Dec 17 2026): the lockup, four columns (Book, Manage,
// Travel information, Flight desk) and the legal line. Services shown: Charter, Confirmed
// one ways and Membership (Aircraft sales hidden Dec 21 2026).
const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Services", links: [["/private-jet-charter", "Jet charter"], ["/empty-legs", "Confirmed one ways"], ["/membership", "Membership"], ["/concierge", "Concierge"], ["/jets-for-sale", "Aircraft sales"], ["/fleet", "The fleet"], ["/aircraft", "Aircraft guide"], ["/range-map", "Range map"]] },
  { title: "Concierge", links: [["/trip-bundle", "Trip bundle"], ["/hotels", "Hotels"], ["/rental-cars", "Rental cars"], ["/chauffeur", "Chauffeur"], ["/jets-for-sale/acquisitions", "Aircraft search"], ["/jets-for-sale/sell", "Sell an aircraft"]] },
  { title: "Destinations", links: [["/private-jet-charter/dallas", "Dallas"], ["/private-jet-charter/new-york", "New York"], ["/private-jet-charter/los-angeles", "Los Angeles"], ["/private-jet-charter/miami", "Miami"], ["/private-jet-charter/aspen", "Aspen"], ["/private-jet-charter/palm-beach", "Palm Beach"], ["/routes", "Popular routes"], ["/destinations", "All destinations"]] },
  { title: "Manage", links: [["/trips", "My trips"], ["/check-in", "Passengers"], ["/flight-status", "Flight status"], ["/account", "Account"]] },
  { title: "Travel information", links: [["/help#bags", "Bags"], ["/help#pets", "Pets"], ["/help#id", "ID and safety"], ["/how-it-works", "How it works"]] },
  { title: "Flight desk", links: [["mailto:charter@exjet.com", "charter@exjet.com"], ["mailto:sales@exjet.com", "sales@exjet.com"], ["/contact", "Contact"], ["/about", "About EXJET"], ["/insights", "Insights"]] },
];
const LEGAL: [string, string][] = [["/legal/terms", "Terms"], ["/legal/privacy", "Privacy"], ["/legal/privacy-choices", "Do Not Sell or Share My Personal Information"], ["/legal/membership", "Membership terms"], ["/legal/cookies", "Cookies"], ["/legal/marketplace", "Broker disclosure"], ["/legal/refunds", "Refunds"], ["/legal/accessibility", "Accessibility"]];

export function Footer() {
  return (
    <footer className="x-ft">
      <div className="x-wrap">
        <Lockup />
        <div className="x-cols">
          {COLS.map((c) => (
            <div key={c.title}>
              <h4>{c.title}</h4>
              <ul>{c.links.map(([h, l]) => <li key={h}>{h.startsWith("mailto:") ? <a href={h}>{l}</a> : <Link href={h}>{l}</Link>}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="x-disc">{BROKER_STATEMENT} {SINGLE_ENTITY} {MARKS_NOTE}</p>
        <div className="x-lg">
          <span>© {new Date().getFullYear()} EXJET LLC · Dallas Fort Worth, Texas</span>
          <span className="x-legal">{LEGAL.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</span>
        </div>
      </div>
    </footer>
  );
}
