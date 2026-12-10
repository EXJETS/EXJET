import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/catalog";
import { SERVICE_LINES } from "@/lib/services";

export function Footer() {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: "Book", links: [["/book", "Book a jet"], ["/search", "Fleet"], ["/find-a-flight", "Find a flight"], ["/routes", "Popular routes"], ...CATEGORIES.map((c) => [`/categories/${c.slug}`, c.short] as [string, string])] },
    { title: "Services", links: [...SERVICE_LINES.map((s) => [`/${s.slug}`, s.name] as [string, string]), ["/services", "All services"] as [string, string]] },
    { title: "Company", links: [["/about", "About"], ["/how-it-works", "How it works"], ["/jets-for-sale", "Jets for sale"], ["/insights", "Insights"], ["/help", "Help center"], ["/contact", "Contact"]] },
    { title: "Legal", links: [["/legal/terms", "Terms"], ["/legal/marketplace", "Marketplace disclosure"], ["/legal/privacy", "Privacy"], ["/legal/privacy#your-choices", "Do not sell or share my info"], ["/legal/cookies", "Cookies"], ["/legal/acceptable-use", "Acceptable use"]] },
  ];
  return (
    <footer className="mt-24 border-t border-platinum pb-24 lg:pb-0">
      <div className="wrap grid gap-10 py-12 md:grid-cols-5">
        <div className="space-y-3">
          <Logo />
          <p className="text-[13px] muted">Global Access On-Demand.™</p>
          <p className="code text-[13px] muted">charter@exjet.com<br />sales@exjet.com</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-[13px] font-medium">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map(([href, label]) => (
                <li key={href + label}><Link href={href} className="text-[13px] muted transition-colors hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-platinum">
        <div className="wrap flex flex-col gap-3 py-6 text-[12px] leading-relaxed text-graphite md:flex-row md:items-start md:justify-between">
          <p className="max-w-3xl">EXJET is a marketplace booking platform. EXJET does not operate aircraft and does not hold operational control. Every flight is operated by the FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract, which holds operational control.</p>
          <p className="shrink-0">© {new Date().getFullYear()} EXJET LLC · Fort Worth, Texas</p>
        </div>
      </div>
    </footer>
  );
}
