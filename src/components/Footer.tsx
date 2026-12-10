import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES, SERVICES } from "@/lib/catalog";

export function Footer() {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: "Charter", links: [["/search", "Search jets"], ["/find-a-flight", "Find a flight"], ...CATEGORIES.map((c) => [`/categories/${c.slug}`, `${c.name} jets`] as [string, string]), ["/routes", "Popular routes"]] },
    { title: "Services", links: SERVICES.map((s) => [`/services/${s.slug}`, s.name] as [string, string]) },
    { title: "Company", links: [["/about", "About EXJET"], ["/how-it-works", "How it works"], ["/jets-for-sale", "Jets for sale"], ["/insights", "Insights"], ["/help", "Help center"], ["/contact", "Contact"]] },
    { title: "Legal", links: [["/legal/terms", "Terms of service"], ["/legal/marketplace", "Marketplace disclosure"], ["/legal/privacy", "Privacy policy"], ["/legal/privacy#your-choices", "Do not sell or share my info"], ["/legal/cookies", "Cookie policy"], ["/legal/acceptable-use", "Acceptable use"]] },
  ];
  return (
    <footer className="mt-24 border-t border-platinum bg-mist pb-24 lg:pb-0">
      <div className="wrap grid gap-10 py-14 md:grid-cols-5">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm muted">Global Access, On-Demand.™</p>
          <p className="text-sm muted">charter@exjet.com<br />sales@exjet.com</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-sm font-semibold">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map(([href, label]) => (
                <li key={href + label}><Link href={href} className="text-sm muted hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-platinum">
        <div className="wrap space-y-2 py-6 text-xs leading-relaxed text-graphite">
          <p>EXJET is a marketplace booking platform. EXJET does not operate aircraft and does not hold operational control. Every flight is operated by the FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract, which holds operational control.</p>
          <p>© {new Date().getFullYear()} EXJET LLC. Fort Worth, Texas.</p>
        </div>
      </div>
    </footer>
  );
}
