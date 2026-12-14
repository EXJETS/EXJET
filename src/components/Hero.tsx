import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { Slogan } from "./Slogan";
import { EditorialHero } from "./brand/Editorial";

// Home hero: the G700 full bleed on night, the slogan as the headline, and the
// booking bar on a white panel. Phones get the "Where to?" pill instead.
export function Hero() {
  return (
    <EditorialHero
      eyebrow="Business aviation for executives"
      title={<Slogan />}
      intro="Private jet charter, membership and aircraft sales. One desk."
      visual={{ kind: "photo", src: "/images/hero-g700-1280.webp", srcSet: "/images/hero-g700-800.webp 800w, /images/hero-g700-1280.webp 1280w, /images/hero-g700-2000.webp 2000w", alt: "Gulfstream G700 flying over turquoise water", position: "68% 40%" }}
    >
      <MobileSearch />
      <div className="hidden text-ink lg:block"><BookingWidget variant="bar" /></div>
    </EditorialHero>
  );
}
