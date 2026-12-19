import Link from "next/link";
import { TERMS_VERSION } from "@/lib/catalog";

export type LegalSection = { id?: string; title: string; body: (string | string[])[] };

const DOCS = [
  ["/legal/terms", "Terms of service"], ["/legal/marketplace", "Broker disclosure"], ["/legal/refunds", "Refund policy"], ["/legal/privacy", "Privacy policy"],
  ["/legal/cookies", "Cookie policy"], ["/legal/acceptable-use", "Acceptable use"], ["/legal/accessibility", "Accessibility"],
] as const;

export function LegalDoc({ title, path, intro, sections }: { title: string; path: string; intro: string; sections: LegalSection[] }) {
  return (
    <div className="wrap grid grid-cols-1 gap-10 py-10 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Legal documents" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <ul className="flex gap-2 overflow-x-auto no-scrollbar lg:flex-col lg:gap-1">
          {DOCS.map(([href, label]) => (
            <li key={href}><Link href={href} className={`block whitespace-nowrap rounded-lg px-3 py-2 text-[14px] font-medium ${href === path ? "bg-ink text-white" : "hover:bg-mist"}`}>{label}</Link></li>
          ))}
        </ul>
      </nav>
      <article className="max-w-[760px]">
        <p className="inline-flex rounded-sm bg-[#fbf1dc] px-3 py-1 text-[12px] font-semibold text-warn">Draft for attorney review · Version {TERMS_VERSION}</p>
        <h1 className="mt-4 text-[24px] lg:text-[28px] font-semibold tracking-[-0.01em]">{title}</h1>
        <p className="mt-2 text-[13px] text-palladium">Effective {TERMS_VERSION}. EXJET LLC, Fort Worth, Texas.</p>
        <p className="mt-6 text-[17px] leading-relaxed text-charcoal">{intro}</p>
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
  );
}
