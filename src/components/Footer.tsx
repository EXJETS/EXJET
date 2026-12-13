import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/catalog";
import { SERVICE_LINES } from "@/lib/services";
import { Slogan } from "./Slogan";

// Desktop: five columns. Phones: each column folds into a row you tap open,
// so the footer stays short above the tab bar.
export function Footer() {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: "Services", links: [...SERVICE_LINES.map((s) => [`/${s.slug}`, s.name] as [string, string]), ["/services", "All services"] as [string, string]] },
    { title: "Book", links: [["/book", "Book a charter"], ["/search", "Fleet"], ["/find-a-flight", "Find a flight"], ["/routes", "Popular routes"], ...CATEGORIES.map((c) => [`/categories/${c.slug}`, c.short] as [string, string])] },
    { title: "Company", links: [["/membership", "Membership"], ["/about", "About"], ["/how-it-works", "How it works"], ["/jets-for-sale", "Jets for sale"], ["/insights", "Insights"], ["/help", "Help center"], ["/contact", "Contact"]] },
    { title: "Legal", links: [["/legal/terms", "Terms"], ["/legal/marketplace", "Marketplace disclosure"], ["/legal/privacy", "Privacy"], ["/legal/privacy#your-choices", "Do not sell or share my info"], ["/legal/cookies", "Cookies"], ["/legal/acceptable-use", "Acceptable use"]] },
  ];
  const links = (c: (typeof cols)[number], size: string) => (
    <ul className="space-y-2">
      {c.links.map(([href, label]) => (
        <li key={href + label}><Link href={href} className={`${size} muted transition-colors hover:text-ink`}>{label}</Link></li>
      ))}
    </ul>
  );
  return (
    <footer className="mt-16 border-t border-platinum pb-[calc(72px+env(safe-area-inset-bottom))] lg:mt-24 lg:pb-0">
      {/* Desktop */}
      <div className="wrap hidden gap-10 py-12 lg:grid lg:grid-cols-5">
        <div className="space-y-3">
          <Logo />
          <p className="text-[13px] muted"><Slogan /></p>
          <p className="code text-[13px] muted">charter@exjet.com<br />sales@exjet.com</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-[13px] font-medium">{c.title}</p>
            {links(c, "text-[13px]")}
          </div>
        ))}
      </div>

      {/* Phones and tablets */}
      <div className="wrap py-6 lg:hidden">
        <div className="flex items-center justify-between">
          <Logo />
          <p className="text-[12px] muted"><Slogan /></p>
        </div>
        <div className="mt-4 divide-y divide-platinum border-y border-platinum">
          {cols.map((c) => (
            <details key={c.title} className="group">
              <summary className="flex h-12 cursor-pointer list-none items-center justify-between text-[15px] font-medium">
                {c.title}<ChevronDown size={16} className="text-palladium transition group-open:rotate-180" />
              </summary>
              <div className="pb-4">{links(c, "text-[15px]")}</div>
            </details>
          ))}
        </div>
        <p className="code mt-4 text-[13px] muted">charter@exjet.com · sales@exjet.com</p>
      </div>

      <div className="border-t border-platinum">
        <div className="wrap flex flex-col gap-3 py-6 text-[12px] leading-relaxed text-graphite lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-3xl">EXJET is a marketplace booking platform. EXJET does not operate aircraft and does not hold operational control. Every flight is operated by the FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract, which holds operational control.</p>
          <p className="shrink-0">© {new Date().getFullYear()} EXJET LLC · Fort Worth, Texas</p>
        </div>
      </div>
    </footer>
  );
}
