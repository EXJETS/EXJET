import { SearchWidget } from "./SearchWidget";

// Homepage hero. The G700 sits top right on desktop, so copy and search sit
// on the left over a soft gradient. Phones get a portrait crop with the jet
// at the top and the search card below it.
export function Hero() {
  return (
    <section className="relative isolate">
      <picture className="absolute inset-0 -z-10 block">
        <source media="(max-width: 767px)" srcSet="/images/hero-g700-mobile.webp" />
        <source media="(min-width: 768px)" srcSet="/images/hero-g700-1280.webp 1280w, /images/hero-g700-2000.webp 2000w" sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero-g700-1280.webp" alt="Gulfstream G700 flying over turquoise water" fetchPriority="high"
          className="h-full w-full object-cover object-[50%_0%] md:object-[62%_30%]" />
      </picture>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-black/10 to-black/60 md:bg-gradient-to-r md:from-black/55 md:via-black/20 md:to-transparent" />
      <div className="wrap flex min-h-[640px] flex-col justify-end pb-6 pt-56 md:min-h-[680px] md:justify-center md:pb-16 md:pt-16 lg:min-h-[720px]">
        <div className="max-w-xl text-white">
          <p className="eyebrow text-white/80">Private jet charter marketplace</p>
          <h1 className="h1 mt-3">Find the jet. Book the trip.</h1>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-white/85">
            Search light jets to VIP airliners, compare certificated operators and track every trip in one place.
          </p>
        </div>
        <div className="mt-6 max-w-3xl md:mt-8">
          <SearchWidget />
        </div>
      </div>
    </section>
  );
}
