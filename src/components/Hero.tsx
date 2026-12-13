import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { rateLabel } from "@/lib/pricing";
import { ServicesRow } from "./ServicesRow";
import { Slogan } from "./Slogan";

// Two layouts. Phones get an app screen: headline, service switch and a
// "Where to?" search pill on top, the G700 as a card below. Desktop gets the
// Blacklane hero: booking card on the left over the full bleed G700.
export function Hero() {
  return (
    <>
      {/* Phones and tablets */}
      <section className="border-b border-platinum lg:hidden">
        <div className="wrap pb-6 pt-5">
          <ServicesRow active="jet" className="mb-5" />
          <p className="label-caps"><Slogan /></p>
          <h1 className="h1 mt-2">Your aircraft, on demand.</h1>
          <p className="muted mt-2 text-[15px] leading-relaxed">Choose a route and a class. Certificated operators quote, and EXJET manages the rest.</p>
          <div className="mt-5"><MobileSearch /></div>
          <div className="relative mt-5 overflow-hidden rounded-lg border border-platinum">
            <picture>
              <source srcSet="/images/hero-g700-mobile.webp" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/hero-g700-mobile.webp" alt="Gulfstream G700 flying over turquoise water" fetchPriority="high" className="aspect-[4/3] w-full object-cover object-[50%_20%] sm:aspect-[16/9]" />
            </picture>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/75 to-transparent p-4 pt-10 text-white">
              <span><span className="block text-[13px] font-semibold">Gulfstream G700</span><span className="block text-[12px] text-white/75">Ultra long range · up to 16</span></span>
              <span className="code text-[12px]">{rateLabel("ultra-long-range")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Desktop */}
      <section className="relative isolate hidden overflow-hidden border-b border-platinum bg-ink lg:block">
        <picture className="absolute inset-0 -z-10 block h-full">
          <source srcSet="/images/hero-g700-1280.webp 1280w, /images/hero-g700-2000.webp 2000w" sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-g700-1280.webp" alt="Gulfstream G700 flying over turquoise water" className="h-full w-full object-cover object-[70%_30%]" />
        </picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
        <div className="wrap grid min-h-[720px] grid-cols-[440px_1fr] items-center gap-8 py-16">
          <div>
            <div className="mb-6 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80"><Slogan /></p>
              <span className="metal-rule mt-4 block" aria-hidden />
              <h1 className="h1 mt-4 text-white">Your aircraft, on demand.</h1>
              <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/75">
                Business aviation for executives. Choose a route and a class; certificated operators quote, and EXJET manages the rest.
              </p>
            </div>
            <ServicesRow active="jet" dark className="mb-4 rounded-lg bg-ink/55 px-1 pt-3 backdrop-blur-md" />
            <BookingWidget variant="card" />
          </div>
        </div>
      </section>
    </>
  );
}
