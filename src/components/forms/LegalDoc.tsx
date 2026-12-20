import Link from "next/link";
import type { ReactNode } from "react";
import { TERMS_VERSION } from "@/lib/catalog";
import { XHead } from "@/components/x/page";

export type LegalSection = { id?: string; title: string; body: (string | string[])[] };

const DOCS = [
  ["/legal/terms", "Terms of service"], ["/legal/marketplace", "Broker disclosure"], ["/legal/refunds", "Refund policy"], ["/legal/privacy", "Privacy policy"], ["/legal/privacy-choices", "Your privacy choices"], ["/legal/membership", "Membership terms"],
  ["/legal/cookies", "Cookie policy"], ["/legal/acceptable-use", "Acceptable use"], ["/legal/accessibility", "Accessibility"],
] as const;

export function LegalDoc({ title, path, intro, sections, children }: { title: string; path: string; intro: string; sections: LegalSection[]; children?: ReactNode }) {
  return (
    <>
    <XHead cap="Legal" title={title} intro={`Effective ${TERMS_VERSION}. EXJET LLC, Fort Worth, Texas.`} />
    <div className="x-wrap x-body grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Legal documents" className="x-tabsl min-w-0 lg:sticky lg:top-24 lg:self-start">
        {DOCS.map(([href, label]) => <Link key={href} href={href} aria-current={href === path ? "page" : undefined}>{label}</Link>)}
      </nav>
      <article className="max-w-[760px]">
        <p className="inline-flex rounded-sm bg-[#fbf1dc] px-3 py-1 text-[12px] font-semibold text-warn">Draft for attorney review · Version {TERMS_VERSION}</p>
        <p className="mt-6 text-[17px] leading-relaxed text-charcoal">{intro}</p>
        {children}
        <ol className="mt-4 space-y-8">
          {sections.map((s, i) => (
            <li key={s.title} id={s.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-[-0.04em]">{i + 1}. {s.title}</h2>
              {s.body.map((b, j) =>
                Array.isArray(b)
                  ? <ul key={j} className="mt-3 list-disc space-y-1.5 pl-6 text-[15px] leading-relaxed text-charcoal">{b.map((x) => <li key={x}>{x}</li>)}</ul>
                  : <p key={j} className="mt-3 text-[15px] leading-relaxed text-charcoal">{b}</p>,
              )}
            </li>
          ))}
        </ol>
        <p className="mt-12 border-t border-line pt-6 text-[14px] text-graphite">Questions about this document: <a href="mailto:charter@exjet.com" className="underline">charter@exjet.com</a>.</p>
      </article>
    </div>
    </>
  );
}
