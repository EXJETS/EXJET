import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export function Section({ eyebrow, title, intro, href, hrefLabel, children, className = "" }: {
  eyebrow?: string; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`wrap py-12 lg:py-24 ${className}`}>
      <div className="mb-6 flex items-end justify-between gap-4 lg:mb-10">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="h2 mt-3">{title}</h2>
          {intro && <p className="muted mt-2 text-[14px] lg:text-[15px]">{intro}</p>}
        </div>
        {href && (
          <Link href={href} className="hidden shrink-0 items-center gap-1.5 text-[14px] font-medium text-ink underline decoration-metal underline-offset-[6px] hover:decoration-ink lg:inline-flex">
            {hrefLabel ?? "View all"} <ArrowRight size={16} />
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

// Page header used on every inner page: night ground, light display type,
// metal rule. Same pattern as the home and service heroes.
export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-night text-white">
      <div className="wrap py-10 lg:pb-20 lg:pt-24">
        {eyebrow && <p className="eyebrow-light">{eyebrow}</p>}
        <span className="metal-rule mt-5 block" aria-hidden />
        <h1 className="mt-5 text-[24px] leading-[1.2] sm:text-[28px] lg:text-[41px] font-display tracking-[0.01em]">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/70 lg:mt-5 lg:text-[18px]">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "border-platinum bg-mist text-charcoal", ok: "border-ok/20 bg-[#eef7f1] text-ok", warn: "border-warn/20 bg-[#fcf5e6] text-warn", bad: "border-bad/20 bg-[#fbefee] text-bad" }[tone];
  return <div className={`rounded-lg border px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
