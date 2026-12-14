import type { ReactNode } from "react";
import { Slogan } from "@/components/Slogan";

// Sign in and account pages share one frame: the aircraft and the promise on
// the left on desktop, a short navy band on phones, the form on white.
export function AuthShell({ eyebrow, title, intro, children, aside }: { eyebrow: string; title: string; intro: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="lg:grid lg:min-h-[calc(100svh-76px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="relative hidden overflow-hidden bg-night lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero-g700-1280.webp" alt="Gulfstream G700 in flight" className="absolute inset-0 h-full w-full object-cover object-[60%_50%] opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-night/10" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white xl:p-16">
          <span className="block h-px w-10 bg-silver" />
          <p className="mt-6 font-display text-[30px] leading-[1.15] tracking-[0.01em] xl:text-[36px]"><Slogan /></p>
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/70">Charter, empty legs and aircraft sales for executives. One desk, Dallas Fort Worth.</p>
        </div>
      </div>
      <div className="bg-navy px-5 py-8 text-white lg:hidden">
        <p className="eyebrow-light">{eyebrow}</p>
        <span className="mt-4 block h-px w-8 bg-silver" />
        <h1 className="mt-4 font-display text-[24px] leading-tight tracking-[0.01em]">{title}</h1>
        <p className="mt-2 text-[14px] text-white/70">{intro}</p>
      </div>
      <div className="px-5 py-8 lg:flex lg:items-center lg:px-16 lg:py-16 xl:px-24">
        <div className="w-full max-w-[440px]">
          <div className="hidden lg:block">
            <p className="eyebrow">{eyebrow}</p>
            <span className="mt-4 block h-px w-8 bg-ink" />
            <h1 className="mt-5 font-display text-[28px] leading-tight tracking-[0.01em]">{title}</h1>
            <p className="muted mt-2 mb-8 text-[15px]">{intro}</p>
          </div>
          {children}
          {aside}
        </div>
      </div>
    </div>
  );
}
