import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { Slogan } from "./Slogan";
import { EditorialHero } from "./brand/Editorial";
import Link from "next/link";
import { G700_SRCSET } from "@/lib/service-visuals";

// Home hero: the whole G700 full bleed on night, the slogan as the headline, and the
// booking bar on a white panel. Phones get the "Where to?" pill instead.
export function Hero() {
  return (
    <EditorialHero
      eyebrow="Business aviation for executives"
      title={<Slogan />}
      intro="Charter, empty legs and aircraft sales. One desk."
      visual={{ kind: "photo", src: "/images/hero-g700-2000.webp", srcSet: G700_SRCSET, alt: "Gulfstream G700 flying over turquoise water" }}
    >
      <div role="tablist" aria-label="Book or buy" className="mb-3 flex gap-px">
        <span role="tab" aria-selected="true" className="bg-white px-4 py-2 font-display text-[10px] uppercase tracking-[0.16em] text-navy">Charter</span>
        <Link role="tab" aria-selected="false" href="/jets-for-sale" className="bg-white/10 px-4 py-2 font-display text-[10px] uppercase tracking-[0.16em] text-white/80 backdrop-blur hover:bg-white/20 hover:text-white">Aircraft sales</Link>
      </div>
      <MobileSearch />
      <div className="hidden text-ink lg:block"><BookingWidget variant="bar" /></div>
    </EditorialHero>
  );
}
