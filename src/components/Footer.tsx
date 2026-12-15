import Link from "next/link";
import { ChevronDown } from "@/components/icons";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/catalog";
import { SITE_SERVICES } from "@/lib/site-services";

// Desktop: the primary lockup with the contact row, then four link columns. Phones: the
// lockup centred, each column folds into a row you tap open, so the footer stays short.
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
  // Contact row as on the business card back: tracked Inter captions over the values.
  const desks: [string, string][] = [["Charter", "charter@exjet.com"], ["Sales & acquisitions", "sales@exjet.com"]];
  const contact = (
    <dl className="grid grid-cols-2 gap-x-10 gap-y-4 sm:flex sm:gap-x-14">
      {desks.map(([cap, mail]) => (
        <div key={cap}>
          <dt className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-silver">{cap}</dt>
          <dd className="mt-2"><a href={`mailto:${mail}`} className="text-[14px] text-white/85 transition-colors hover:text-white">{mail}</a></dd>
        </div>
      ))}
    </dl>
  );
  return (
    <footer className="mt-16 bg-navy pb-[calc(72px+env(safe-area-inset-bottom))] text-white lg:mt-24 lg:pb-0">
      {/* Desktop: lockup and the contact row, then four link columns. */}
      <div className="wrap hidden pt-20 lg:block">
        <div className="flex items-end justify-between gap-10 border-b border-white/10 pb-12">
          <Logo light lockup width={232} />
          {contact}
        </div>
        <div className="grid grid-cols-4 gap-10 pb-14 pt-12">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-silver">{c.title}</p>
              {links(c, "text-[13.5px]")}
            </div>
          ))}
        </div>
      </div>

      {/* Phones and tablets: the lockup centred, columns fold into rows you tap open. */}
      <div className="wrap pb-8 pt-12 lg:hidden">
        <div className="flex justify-center"><Logo light lockup width={196} align="center" /></div>
        <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {cols.map((c) => (
            <details key={c.title} className="group">
              <summary className="flex h-12 cursor-pointer list-none items-center justify-between text-[15px] font-medium">
                {c.title}<ChevronDown size={16} className="text-white/50 transition group-open:rotate-180" />
              </summary>
              <div className="pb-4">{links(c, "text-[15px]")}</div>
            </details>
          ))}
        </div>
        <div className="mt-8">{contact}</div>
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
