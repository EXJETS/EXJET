import { BookingWidget } from "./BookingWidget";

// Blacklane style hero: the booking card is the first thing you touch.
// Desktop puts the card on the left over the G700; phones show the jet on
// top and the card below it.
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-platinum bg-ink">
      <picture className="absolute inset-x-0 top-0 -z-10 block h-[300px] md:inset-0 md:h-full">
        <source media="(max-width: 767px)" srcSet="/images/hero-g700-mobile.webp" />
        <source media="(min-width: 768px)" srcSet="/images/hero-g700-1280.webp 1280w, /images/hero-g700-2000.webp 2000w" sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero-g700-1280.webp" alt="Gulfstream G700 flying over turquoise water" fetchPriority="high"
          className="h-full w-full object-cover object-[50%_10%] md:object-[70%_30%]" />
      </picture>
      <div className="absolute inset-x-0 top-0 -z-10 h-[300px] bg-gradient-to-b from-black/10 via-black/20 to-ink md:inset-0 md:h-full md:bg-gradient-to-r md:from-black/80 md:via-black/35 md:to-transparent" />

      <div className="wrap grid gap-8 pb-10 pt-40 md:min-h-[720px] md:grid-cols-[440px_1fr] md:items-center md:py-16">
        <div>
          <div className="mb-6 text-white">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-medium backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3fb67a]" /> Global Access On-Demand.
            </p>
            <h1 className="h1 mt-4 text-white">Your private jet, on demand.</h1>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/75">
              Pick your route, choose an aircraft class and see an estimate in seconds. Certificated operators quote the rest.
            </p>
          </div>
          <BookingWidget variant="card" showServices />
        </div>
      </div>
    </section>
  );
}
