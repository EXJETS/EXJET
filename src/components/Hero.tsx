import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { Slogan } from "./Slogan";
import { EditorialHero } from "./brand/Editorial";
import { G700_SRCSET } from "@/lib/service-visuals";

// Home hero: the whole G700 full bleed on night, the slogan as the headline, and the
// booking bar on a white panel. Phones get the "Where to?" pill instead.
export function Hero() {
  return (
    <EditorialHero
      eyebrow="Business aviation for executives"
      title={<Slogan />}
      intro="Private jet charter, membership and aircraft sales. One desk."
      visual={{ kind: "photo", src: "/images/hero-g700-2000.webp", srcSet: G700_SRCSET, alt: "Gulfstream G700 flying over turquoise water" }}
    >
      <MobileSearch />
      <div className="hidden text-ink lg:block"><BookingWidget variant="bar" /></div>
    </EditorialHero>
  );
}
