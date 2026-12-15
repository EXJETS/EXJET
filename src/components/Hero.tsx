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
      <div role="tablist" aria-label="Charter, empty legs or aircraft sales" className="flex gap-px">
        <span role="tab" aria-selected="true" className="doc-title whitespace-nowrap bg-white px-4 py-3 text-[9.5px] text-navy lg:px-5">Charter</span>
        <Link role="tab" aria-selected="false" href="/empty-legs" className="doc-title whitespace-nowrap bg-navy/70 px-4 py-3 text-[9.5px] text-white/75 backdrop-blur hover:text-white lg:px-5">Empty legs</Link>
        <Link role="tab" aria-selected="false" href="/jets-for-sale" className="doc-title whitespace-nowrap bg-navy/70 px-4 py-3 text-[9.5px] text-white/75 backdrop-blur hover:text-white lg:px-5"><span className="sm:hidden">Sales</span><span className="hidden sm:inline">Aircraft sales</span></Link>
      </div>
      <MobileSearch />
      <div className="hidden text-ink lg:block"><BookingWidget variant="bar" /></div>
    </EditorialHero>
  );
}
