import Link from "next/link";
import { ArrowRight } from "@/components/icons";

// Section: an optional index and caption, the title, one line of intro. Apple style spacing:
// 64 pt between sections on phones, 96 pt on desktop. The full list link sits at the right.
export function Section({ eyebrow, index, title, intro, href, hrefLabel, children, className = "" }: {
  eyebrow?: string; index?: number; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`reveal wrap py-20 lg:py-32 ${className}`}>
      <div className="mb-10 flex items-end justify-between gap-4 lg:mb-16">
        <div className="max-w-2xl">
          {(eyebrow || index) && (
            <p className="eyebrow flex items-center gap-3">
              {index != null && <span className="text-ink">{String(index).padStart(2, "0")}</span>}
              {index != null && eyebrow && <span className="h-px w-5 bg-rule" aria-hidden />}
              {eyebrow}
            </p>
          )}
          <h2 className="h2 mt-4">{title}</h2>
          <span className="coachline mt-6" aria-hidden />
          {intro && <p className="muted mt-6 text-[17px] leading-[1.6]">{intro}</p>}
        </div>
        {href && (
          <Link href={href} className="hidden h-11 shrink-0 items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:text-graphite lg:inline-flex">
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

// Page header for inner pages: a light neutral band, Apple style. The title is large and
// near black, one line of intro under it; navy stays for the header bar and primary actions.
export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-line bg-white">
      <div className="wrap pb-12 pt-14 lg:pb-20 lg:pt-28">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-4 text-[32px] font-light leading-[1.08] tracking-[-0.025em] text-ink sm:text-[42px] lg:text-[56px]">{title}</h1>
        <span className="coachline mt-6" aria-hidden />
        {intro && <p className="mt-6 max-w-2xl text-[17px] leading-[1.6] text-graphite lg:text-[19px]">{intro}</p>}
        {children}
      </div>
    </div>
  );
}


export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "border-line bg-mist text-charcoal", ok: "border-ok/20 bg-[#eef7f1] text-ok", warn: "border-warn/20 bg-[#fcf5e6] text-warn", bad: "border-bad/20 bg-[#fbefee] text-bad" }[tone];
  return <div className={`rounded-lg border px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
