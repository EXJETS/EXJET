import Link from "next/link";
import { Lockup } from "./x/icons";

// Footer from the EXJET booking design (Dec 17 2026): the lockup, four columns (Book, Manage,
// Travel information, Flight desk) and the legal line. Services shown: Jet charter, Confirmed
// one ways and Membership only.
const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Charter", links: [["/", "Jet charter"], ["/fleet", "The fleet"], ["/empty-legs", "Confirmed one ways"], ["/membership", "Membership"], ["/routes", "Popular routes"]] },
  { title: "Manage", links: [["/trips", "My trips"], ["/check-in", "Passengers"], ["/flight-status", "Flight status"], ["/account", "Account"]] },
  { title: "Travel information", links: [["/help#bags", "Bags"], ["/help#pets", "Pets"], ["/help#id", "ID and safety"], ["/how-it-works", "How it works"]] },
  { title: "Flight desk", links: [["mailto:charter@exjet.com", "charter@exjet.com"], ["/contact", "Contact"], ["/about", "About EXJET"], ["/insights", "Insights"]] },
];
const LEGAL: [string, string][] = [["/legal/terms", "Terms"], ["/legal/privacy", "Privacy"], ["/legal/privacy#your-choices", "Do not sell or share my info"], ["/legal/cookies", "Cookies"], ["/legal/marketplace", "Marketplace disclosure"]];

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
        <p className="x-disc">EXJET does not operate aircraft. Every flight is operated by the FAA Part 135 operator, or foreign equivalent, named on your quote, which holds operational control. EXJET arranges the flight as your agent.</p>
        <div className="x-lg">
          <span>© {new Date().getFullYear()} EXJET LLC · Dallas Fort Worth, Texas</span>
          <span className="x-legal">{LEGAL.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</span>
        </div>
      </div>
    </footer>
  );
}
