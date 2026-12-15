import Link from "next/link";
import { ArrowRight } from "@/components/icons";

// Section as a slide in the EXJET deck: an optional index, a tracked caption, the title in
// Inter Regular and the short rule. The link to the full list sits at the right on desktop.
export function Section({ eyebrow, index, title, intro, href, hrefLabel, children, className = "" }: {
  eyebrow?: string; index?: number; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`wrap py-12 lg:py-24 ${className}`}>
      <div className="mb-7 flex items-end justify-between gap-4 lg:mb-12">
        <div className="max-w-2xl">
          {(eyebrow || index) && (
            <p className="eyebrow flex items-center gap-3">
              {index != null && <span className="text-navy">{String(index).padStart(2, "0")}</span>}
              {index != null && eyebrow && <span className="h-px w-5 bg-rule" aria-hidden />}
              {eyebrow}
            </p>
          )}
          <h2 className="h2 mt-4">{title}</h2>
          <span className="rule-short mt-4 text-navy" aria-hidden />
          {intro && <p className="muted mt-4 text-[14px] lg:text-[15px]">{intro}</p>}
        </div>
        {href && (
          <Link href={href} className="hidden shrink-0 items-center gap-2 text-[12px] font-medium uppercase tracking-[0.18em] text-navy hover:text-navy-700 lg:inline-flex">
            {hrefLabel ?? "View all"} <ArrowRight size={14} />
          </Link>
        )}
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

// Page header for inner pages, as the deck's section slide: navy, a tracked caption,
// the title in Inter Regular, the short rule and one line.
export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-night text-white">
      <div className="wrap py-12 lg:pb-20 lg:pt-24">
        {eyebrow && <p className="eyebrow-light">{eyebrow}</p>}
        <h1 className="mt-4 text-[28px] leading-[1.18] tracking-[-0.02em] sm:text-[34px] lg:mt-5 lg:text-[46px]">{title}</h1>
        <span className="rule-short mt-5 text-platinum lg:mt-6" aria-hidden />
        {intro && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/70 lg:mt-5 lg:text-[18px]">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "border-line bg-mist text-charcoal", ok: "border-ok/20 bg-[#eef7f1] text-ok", warn: "border-warn/20 bg-[#fcf5e6] text-warn", bad: "border-bad/20 bg-[#fbefee] text-bad" }[tone];
  return <div className={`rounded-sm border px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
