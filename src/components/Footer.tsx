import Link from "next/link";
import { ChevronDown } from "@/components/icons";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/catalog";
import { SITE_SERVICES } from "@/lib/site-services";

// Desktop: five columns. Phones: each column folds into a row you tap open,
// so the footer stays short above the tab bar.
export function Footer() {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: "Services", links: [...SITE_SERVICES.map((s) => [s.href, s.label] as [string, string]), ["/services", "All services"] as [string, string]] },
    { title: "Book", links: [["/book", "Book a charter"], ["/search", "Fleet"], ["/find-a-flight", "Find a flight"], ["/routes", "Popular routes"], ...CATEGORIES.map((c) => [`/categories/${c.slug}`, c.short] as [string, string])] },
    { title: "Company", links: [["/about", "About"], ["/how-it-works", "How it works"], ["/insights", "Insights"], ["/help", "Help center"], ["/contact", "Contact"]] },
    { title: "Legal", links: [["/legal/terms", "Terms"], ["/legal/marketplace", "Marketplace disclosure"], ["/legal/privacy", "Privacy"], ["/legal/privacy#your-choices", "Do not sell or share my info"], ["/legal/cookies", "Cookies"], ["/legal/acceptable-use", "Acceptable use"]] },
  ];
  const links = (c: (typeof cols)[number], size: string) => (
    <ul className="space-y-2">
      {c.links.map(([href, label]) => (
        <li key={href + label}><Link href={href} className={`${size} text-white/60 transition-colors hover:text-white`}>{label}</Link></li>
      ))}
    </ul>
  );
  return (
    <footer className="mt-16 bg-navy pb-[calc(72px+env(safe-area-inset-bottom))] text-white lg:mt-24 lg:pb-0">
      {/* Desktop */}
      <div className="wrap hidden gap-10 pb-14 pt-20 lg:grid lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
        <div className="space-y-4">
          <Logo light className="[&_svg]:h-[18px]" />
          <p className="whitespace-nowrap font-display text-[8.5px] uppercase tracking-[0.24em] text-[#C9CED6]">Global Access On-Demand<sup className="ml-[0.15em] align-[0.55em] text-[0.7em] tracking-normal">™</sup></p>
          <p className="code text-[13px] text-white/60">charter@exjet.com<br />sales@exjet.com</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="eyebrow-light mb-5">{c.title}</p>
            {links(c, "text-[13px]")}
          </div>
        ))}
      </div>

      {/* Phones and tablets */}
      <div className="wrap py-8 lg:hidden">
        <div className="flex items-center gap-4">
          <Logo light />
          <span className="font-display text-[8.5px] uppercase tracking-[0.24em] text-[#C9CED6]">Global Access On-Demand<sup className="ml-[0.15em] align-[0.55em] text-[0.7em] tracking-normal">™</sup></span>
        </div>
        <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
          {cols.map((c) => (
            <details key={c.title} className="group">
              <summary className="flex h-12 cursor-pointer list-none items-center justify-between text-[15px] font-medium">
                {c.title}<ChevronDown size={16} className="text-white/50 transition group-open:rotate-180" />
              </summary>
              <div className="pb-4">{links(c, "text-[15px]")}</div>
            </details>
          ))}
        </div>
        <p className="code mt-4 text-[13px] text-white/60">charter@exjet.com · sales@exjet.com</p>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-3 py-6 text-[12px] leading-relaxed text-white/45 lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-3xl">EXJET is a marketplace booking platform. EXJET does not operate aircraft and does not hold operational control. Every flight is operated by the FAA certificated Part 135 operator, or foreign equivalent, named in your quote and contract, which holds operational control.</p>
          <p className="shrink-0">© {new Date().getFullYear()} EXJET LLC · Fort Worth, Texas</p>
        </div>
      </div>
    </footer>
  );
}
