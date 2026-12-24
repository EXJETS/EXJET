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
    <div className="e-wrap e-legal">
      <nav aria-label="Legal documents" className="x-tabsl">
        {DOCS.map(([href, label]) => <Link key={href} href={href} aria-current={href === path ? "page" : undefined}>{label}</Link>)}
      </nav>
      <article className="e-ldoc">
        <p className="e-ldraft">Draft for attorney review · Version {TERMS_VERSION}</p>
        <p className="e-lintro">{intro}</p>
        {children}
        <ol className="e-lsecs">
          {sections.map((s, i) => (
            <li key={s.title} id={s.id}>
              <h2>{i + 1}. {s.title}</h2>
              {s.body.map((b, j) =>
                Array.isArray(b)
                  ? <ul key={j}>{b.map((x) => <li key={x}>{x}</li>)}</ul>
                  : <p key={j}>{b}</p>,
              )}
            </li>
          ))}
        </ol>
        <p className="e-lq">Questions about this document: <a href="mailto:charter@exjet.com" className="underline">charter@exjet.com</a>.</p>
      </article>
    </div>
    </>
  );
}
