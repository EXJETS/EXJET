import type { ReactNode } from "react";
import { ExjetLockup } from "@/components/BrandMark";
import { Jet } from "@/components/e/Jet";

// Sign in and account pages share one frame: the aircraft and the promise on
// the left on desktop, a short navy band on phones, the form on white.
export function AuthShell({ eyebrow, title, intro, children, aside }: { eyebrow: string; title: string; intro: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="lg:grid lg:min-h-[calc(100svh-84px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="relative hidden overflow-hidden bg-night lg:block">
        {/* Dec 25 2026: the whole G700 in one 16:10 frame, the promise below it. */}
        <div className="relative flex h-full flex-col justify-center gap-10 p-12 text-white xl:p-16">
          <Jet src="/images/gulfstream-g700-water.webp" alt="Gulfstream G700 in flight" />
          <ExjetLockup width={300} />
          <p className="mt-8 max-w-sm text-[14px] leading-relaxed text-white/70">Aircraft sourcing, confirmed one ways, chauffeur service, aircraft sales and door to door coordination for executives. One desk, Dallas Fort Worth.</p>
        </div>
      </div>
      <div className="bg-navy px-5 py-8 text-white lg:hidden">
        <p className="eyebrow-light">{eyebrow}</p>
        <span className="mt-4 block h-px w-8 bg-silver" />
        <h1 className="mt-4 font-semibold text-[24px] leading-tight tracking-[-0.01em]">{title}</h1>
        <p className="mt-2 text-[14px] text-white/70">{intro}</p>
      </div>
      <div className="px-5 py-8 lg:flex lg:items-center lg:px-16 lg:py-16 xl:px-24">
        <div className="w-full max-w-[440px]">
          <div className="hidden lg:block">
            <p className="eyebrow">{eyebrow}</p>
            <span className="mt-4 block h-px w-8 bg-ink" />
            <h1 className="mt-5 font-semibold text-[28px] leading-tight tracking-[-0.01em]">{title}</h1>
            <p className="muted mt-2 mb-8 text-[15px]">{intro}</p>
          </div>
          {children}
          {aside}
        </div>
      </div>
    </div>
  );
}
