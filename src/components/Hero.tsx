import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { EditorialHero } from "./brand/Editorial";
import Link from "next/link";
import { G700_SRCSET } from "@/lib/service-visuals";

// Home hero: the whole G700 full bleed, a plain service headline (the tagline lives once, in
// the header lockup), a segmented control for the three services and the booking bar.
// Phones get the "Where to?" pill instead.
export function Hero() {
  return (
    <EditorialHero
      eyebrow="Business aviation for executives"
      title="Private jet charter, booked in minutes."
      intro="Search, compare and book like a flight. Empty legs and aircraft sales from the same desk."
      visual={{ kind: "photo", src: "/images/hero-g700-2000.webp", srcSet: G700_SRCSET, alt: "Gulfstream G700 flying over turquoise water" }}
    >
      <div role="tablist" aria-label="Charter, empty legs or aircraft sales" className="inline-flex rounded-full bg-black/35 p-1 backdrop-blur">
        <span role="tab" aria-selected="true" className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-white px-5 text-[15px] font-medium text-ink lg:h-10">Charter</span>
        <Link role="tab" aria-selected="false" href="/empty-legs" className="inline-flex h-11 items-center whitespace-nowrap rounded-full px-5 text-[15px] font-medium text-white/85 hover:text-white lg:h-10">Empty legs</Link>
        <Link role="tab" aria-selected="false" href="/jets-for-sale" className="inline-flex h-11 items-center whitespace-nowrap rounded-full px-5 text-[15px] font-medium text-white/85 hover:text-white lg:h-10"><span className="sm:hidden">Sales</span><span className="hidden sm:inline">Aircraft sales</span></Link>
      </div>
      <MobileSearch />
      <div className="hidden text-ink lg:block"><BookingWidget variant="bar" /></div>
    </EditorialHero>
  );
}
