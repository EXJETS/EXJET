import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { JetArt } from "@/components/JetArt";
import { ExjetLockup } from "@/components/BrandMark";
import { SITE_SERVICES, type SiteServiceKey } from "@/lib/site-services";
import { SERVICE_VISUALS, type ServiceVisual } from "@/lib/service-visuals";

// EXJET editorial system (Dec 2026 redesign). Night grounds, full bleed
// aircraft photography, light display type, metal rules and hairline ledgers.
// Every page builds from these parts so the site reads as one.

/** Full bleed hero: photo or line drawing on night, headline bottom left, search below. */
export function EditorialHero({ eyebrow, title, intro, visual, crumbs, children, size = "lg" }: {
  eyebrow?: React.ReactNode; title: React.ReactNode; intro?: React.ReactNode; visual?: ServiceVisual;
  crumbs?: [string, string?][]; children?: React.ReactNode; size?: "lg" | "md";
}) {
  const tall = size === "lg";
  return (
    <section className="relative isolate overflow-hidden bg-night text-white">
      <HeroVisual visual={visual} />
      <div className={`wrap relative flex flex-col justify-end ${tall ? "min-h-[600px] pb-6 pt-28 lg:min-h-[820px] lg:pb-12" : "min-h-[520px] pb-6 pt-24 lg:min-h-[640px] lg:pb-12"}`}>
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-auto text-[13px] text-white/60">
            {crumbs.map(([label, href], i) => (
              <span key={label}>{i > 0 && <span className="mx-1.5">/</span>}{href ? <Link href={href} className="hover:text-white">{label}</Link> : <span className="text-white">{label}</span>}</span>
            ))}
          </nav>
        )}
        <div className="max-w-4xl">
          {eyebrow && <p className="eyebrow-light">{eyebrow}</p>}
          <span className="metal-rule mt-5 block" aria-hidden />
          <h1 className={`mt-5 ${tall ? "display" : "text-[40px] font-extralight leading-[1.02] tracking-[-0.03em] sm:text-[52px] lg:text-[72px]"}`}>{title}</h1>
          {intro && <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/75 lg:mt-5 lg:text-[19px]">{intro}</p>}
        </div>
        {children && <div className="mt-8 lg:mt-12">{children}</div>}
      </div>
    </section>
  );
}

function HeroVisual({ visual }: { visual?: ServiceVisual }) {
  if (!visual) return null;
  if (visual.kind === "photo") {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={visual.src} srcSet={visual.srcSet} sizes="100vw" alt={visual.alt} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ objectPosition: visual.position }} />
        {/* Legibility scrim for the headline and search, not decoration. */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#07112a_0%,rgba(7,17,42,.82)_32%,rgba(7,17,42,.25)_62%,rgba(7,17,42,.35)_100%)] lg:bg-[linear-gradient(to_top,#07112a_0%,rgba(7,17,42,.55)_38%,rgba(7,17,42,0)_70%),linear-gradient(to_right,rgba(7,17,42,.75),rgba(7,17,42,0)_60%)]" />
      </>
    );
  }
  if (visual.kind === "art") {
    return <div className="absolute inset-x-0 top-10 -z-10 mx-auto max-w-[1200px] px-6 opacity-60 lg:left-auto lg:right-0 lg:top-24 lg:w-[62%]"><JetArt dark category={visual.category} className="aspect-[2.4]" label="" /></div>;
  }
  return null;
}

/** Visual block for a service: photo, line drawing or the member card. */
export function ServiceArt({ k, className = "" }: { k: SiteServiceKey; className?: string }) {
  const v = SERVICE_VISUALS[k];
  if (v.kind === "photo") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={v.src} alt={v.alt} loading="lazy" className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${className}`} style={{ objectPosition: v.position }} />;
  }
  if (v.kind === "art") return <div className={`grid h-full w-full place-items-center px-6 pb-16 ${className}`}><JetArt dark category={v.category} className="w-full" label="" /></div>;
  return (
    <div className={`grid h-full w-full place-items-center px-10 pb-20 ${className}`} aria-hidden>
      <div className="aspect-[1.586] w-full max-w-[260px] rounded-[12px] bg-navy p-[7%] shadow-[0_24px_50px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/15 transition duration-500 group-hover:-translate-y-1">
        <div className="flex h-full flex-col justify-between">
          <ExjetLockup height={10} className="text-white" />
          <div className="h-[20%] w-[14%] rounded-[4px] bg-metal" />
          <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-metal">Founding member</p>
        </div>
      </div>
    </div>
  );
}

/** The six services as image led tiles. "grid": 3 x 2 on desktop, swipe row on phones. */
export function ServiceTiles({ exclude, compact = false }: { exclude?: SiteServiceKey; compact?: boolean }) {
  const list = SITE_SERVICES.filter((s) => s.key !== exclude);
  return (
    <div className={compact ? "snap-row lg:grid lg:grid-cols-5 lg:gap-4" : "snap-row lg:grid lg:grid-cols-3 lg:gap-5"}>
      {list.map(({ key, label, href, line, icon: Icon }) => (
        <Link key={key} href={href} className={`tile group ${compact ? "aspect-[4/5] w-[62%] sm:w-[36%] lg:w-auto" : "aspect-[4/5] w-[80%] sm:w-[46%] lg:aspect-[5/6] lg:w-auto"}`}>
          <div className="absolute inset-0 -z-10"><ServiceArt k={key} /></div>
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(7,17,42,.92)_0%,rgba(7,17,42,.35)_45%,rgba(7,17,42,0)_70%)]" aria-hidden />
          <div className="mt-auto p-5 lg:p-7">
            <Icon size={compact ? 22 : 26} strokeWidth={1.5} className="text-white/80" aria-hidden />
            <p className={`mt-3 font-light tracking-[-0.015em] ${compact ? "text-[19px]" : "text-[24px] lg:text-[28px]"}`}>{label}</p>
            {!compact && <p className="mt-1 text-[14px] text-white/70">{line}</p>}
            <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90">{key === "membership" ? "From $25,000" : "Explore"} <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Hairline ledger of short facts with light display figures. */
export function Ledger({ items, tone = "light" }: { items: { figure: string; label: string }[]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 ${dark ? "divide-white/10" : "divide-platinum"} lg:divide-x`}>
      {items.map((x, i) => (
        <div key={x.label} className={`py-6 lg:px-8 lg:py-10 lg:first:pl-0 ${i < 2 ? `border-b ${dark ? "border-white/10" : "border-platinum"} lg:border-b-0` : ""} ${i % 2 === 0 ? "pr-4" : "pl-4 lg:pl-8"}`}>
          <p className={`text-[30px] font-extralight leading-none tracking-[-0.03em] lg:text-[44px] ${dark ? "text-white" : "text-ink"}`}>{x.figure}</p>
          <p className={`mt-3 text-[13px] leading-snug ${dark ? "text-white/60" : "text-graphite"}`}>{x.label}</p>
        </div>
      ))}
    </div>
  );
}

/** Numbered steps, large light numerals over a hairline. */
export function Steps({ steps }: { steps: { title: string; body?: string }[] }) {
  return (
    <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="border-t border-ink py-5 lg:py-7">
          <span className="text-[13px] font-medium tabular-nums text-palladium">0{i + 1}</span>
          <p className="mt-3 text-[20px] font-light tracking-[-0.01em] lg:mt-6 lg:text-[24px]">{s.title}</p>
          {s.body && <p className="muted mt-1.5 text-[14px] leading-relaxed">{s.body}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Closing call to action used at the foot of each main page. */
export function ClosingCta({ title = "Where are you flying next?", line = "No charge to request.", primary = ["/book", "Request a flight"], secondary = ["/membership", "Founding membership"] }: {
  title?: string; line?: string; primary?: [string, string]; secondary?: [string, string];
}) {
  return (
    <section className="wrap pt-12 lg:pt-24">
      <div className="border-t border-ink pt-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-10 lg:pt-14">
        <div>
          <h2 className="text-[34px] font-extralight leading-[1.05] tracking-[-0.03em] lg:text-[56px]">{title}</h2>
          <p className="muted mt-3 text-[15px]">{line}</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-0 lg:flex">
          <Link href={primary[0]} className="btn-primary btn-lg">{primary[1]} <ArrowRight size={16} /></Link>
          <Link href={secondary[0]} className="btn-secondary btn-lg">{secondary[1]}</Link>
        </div>
      </div>
    </section>
  );
}
