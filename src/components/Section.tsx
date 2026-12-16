import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JetArt } from "@/components/JetArt";

// Section: an optional index and caption, the title, one line of intro. Apple style spacing:
// 64 pt between sections on phones, 96 pt on desktop. The full list link sits at the right.
export function Section({ eyebrow, index, title, intro, href, hrefLabel, children, className = "" }: {
  eyebrow?: string; index?: number; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`reveal wrap py-20 lg:py-32 ${className}`}>
      {/* Wireframe v3: a running rule with the caption, a large index in Michroma, then the
          title in large light type. The full list link sits at the right on desktop. */}
      {(eyebrow || index || href) && (
        <div className="mb-8 flex items-center gap-4 lg:mb-12">
          <p className="eyebrow shrink-0">{eyebrow}</p>
          <span className="h-px flex-1 bg-line" aria-hidden />
          {href && (
            <Link href={href} className="hidden h-11 shrink-0 items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:text-graphite lg:inline-flex">
              {hrefLabel ?? "View all"} <ArrowRight size={14} />
            </Link>
          )}
        </div>
      )}
      <div className="mb-10 grid gap-6 lg:mb-16 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-12">
        {index != null && <span className="font-display text-[44px] leading-none text-navy/15 lg:text-[88px]" aria-hidden>{String(index).padStart(2, "0")}</span>}
        <div className="max-w-3xl">
          <h2 className="text-[36px] font-light leading-[1.04] tracking-[-0.035em] text-ink sm:text-[46px] lg:text-[60px]">{title}</h2>
          <span className="coachline mt-6" aria-hidden />
          {intro && <p className="muted mt-6 max-w-xl text-[16px] leading-[1.6] lg:text-[17px]">{intro}</p>}
        </div>
      </div>
      {children}
      {href && (
        <Link href={href} className="btn-secondary mt-6 w-full lg:hidden">
          {hrefLabel ?? "View all"} <ArrowRight size={16} />
        </Link>
      )}
    </section>
  );
}

// Page header for inner pages (wireframe v3, Dec 16 2026): a night band running into the header,
// large light white type, the coachline and one line. A faint aircraft line runs off the right edge.
export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden bg-night text-white">
      <div className="absolute -right-24 bottom-0 -z-10 w-[520px] max-w-[110%] opacity-[0.07] lg:-right-10 lg:w-[760px]" aria-hidden><JetArt dark category="heavy" className="aspect-[2.4] w-full" label="" /></div>
      <div className="wrap pb-14 pt-16 lg:pb-24 lg:pt-32">
        {eyebrow && <p className="eyebrow-light flex items-center gap-3"><span className="h-px w-8 bg-platinum/60" aria-hidden />{eyebrow}</p>}
        <h1 className="mt-5 max-w-4xl text-[40px] font-light leading-[1.03] tracking-[-0.035em] sm:text-[52px] lg:text-[72px]">{title}</h1>
        <span className="coachline-light mt-7" aria-hidden />
        {intro && <p className="mt-7 max-w-xl text-[16px] leading-[1.6] text-white/70 lg:text-[19px]">{intro}</p>}
        {children}
      </div>
    </div>
  );
}


export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "border-line bg-mist text-charcoal", ok: "border-ok/20 bg-[#eef7f1] text-ok", warn: "border-warn/20 bg-[#fcf5e6] text-warn", bad: "border-bad/20 bg-[#fbefee] text-bad" }[tone];
  return <div className={`rounded-lg border px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
