import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Section({ eyebrow, title, intro, href, hrefLabel, children, className = "" }: {
  eyebrow?: string; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`wrap py-10 lg:py-16 ${className}`}>
      <div className="mb-5 flex items-end justify-between gap-4 lg:mb-8">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="h2 mt-2">{title}</h2>
          {intro && <p className="muted mt-2 text-[14px] lg:text-[15px]">{intro}</p>}
        </div>
        {href && (
          <Link href={href} className="btn-secondary btn-sm hidden shrink-0 lg:inline-flex">
            {hrefLabel ?? "View all"} <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {children}
      {href && (
        <Link href={href} className="btn-secondary mt-5 w-full lg:hidden">
          {hrefLabel ?? "View all"} <ArrowRight size={16} />
        </Link>
      )}
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-grid border-b border-platinum">
      <div className="wrap py-7 lg:py-14">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.04em] sm:text-[32px] lg:text-[44px]">{title}</h1>
        {intro && <p className="muted mt-2 max-w-2xl text-[15px] leading-relaxed lg:mt-3 lg:text-[16px]">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "border-platinum bg-mist text-charcoal", ok: "border-ok/20 bg-[#eef7f1] text-ok", warn: "border-warn/20 bg-[#fcf5e6] text-warn", bad: "border-bad/20 bg-[#fbefee] text-bad" }[tone];
  return <div className={`rounded-lg border px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
