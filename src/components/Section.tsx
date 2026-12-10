import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Section({ eyebrow, title, intro, href, hrefLabel, children, className = "" }: {
  eyebrow?: string; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`wrap py-12 md:py-16 ${className}`}>
      <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="h2 mt-2">{title}</h2>
          {intro && <p className="muted mt-2 text-[16px]">{intro}</p>}
        </div>
        {href && (
          <Link href={href} className="hidden shrink-0 items-center gap-1 text-[15px] font-semibold sm:inline-flex">
            {hrefLabel ?? "View all"} <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-platinum bg-mist/60">
      <div className="wrap py-10 md:py-14">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-2 text-[32px] font-semibold leading-tight tracking-[-0.02em] md:text-[44px]">{title}</h1>
        {intro && <p className="muted mt-3 max-w-2xl text-[17px] leading-relaxed">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "bg-mist text-charcoal", ok: "bg-[#e7f3ec] text-ok", warn: "bg-[#fbf1dc] text-warn", bad: "bg-[#f8e6e5] text-bad" }[tone];
  return <div className={`rounded-xl px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
