import type { ReactNode } from "react";

// One frame for full page states: not found, error, empty. Code in Michroma,
// a hairline, one sentence and at most two actions.
export function StatePanel({ code, title, body, children }: { code: string; title: string; body: string; children?: ReactNode }) {
  return (
    <div className="wrap grid min-h-[62vh] place-items-center py-20">
      <div className="w-full max-w-lg border-t border-ink pt-8">
        <p className="eyebrow">{code}</p>
        <h1 className="mt-4 font-semibold text-[24px] leading-tight tracking-[-0.01em] lg:text-[30px]">{title}</h1>
        <p className="muted mt-3 text-[15px] leading-relaxed">{body}</p>
        {children && <div className="mt-8 flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}
