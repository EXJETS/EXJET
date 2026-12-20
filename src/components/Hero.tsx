import { BookingWidget } from "./BookingWidget";
import { MobileSearch } from "./MobileSearch";
import { EditorialHero } from "./brand/Editorial";
import Link from "next/link";
import { G700_SRCSET } from "@/lib/service-visuals";

// Home hero (wireframe v3, Dec 16 2026): the G700 full bleed with large light type, and the
// booking panel set into the foot of the hero as a white card. The panel opens on Charter,
// with Confirmed one ways beside it; phones get the "Where to?" field, desktop the full bar.
export function Hero() {
  return (
    <EditorialHero
      eyebrow="Private aviation, made to measure"
      title="Private jet charter, tailored to you."
      intro="Jet charter, membership and aircraft sales. One desk."
      visual={{ kind: "photo", src: "/images/hero-g700-2000.webp", srcSet: G700_SRCSET, alt: "Gulfstream G700 flying over turquoise water" }}
    >
      <div className="bg-white px-5 pb-5 pt-1 text-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,.75)] ring-1 ring-black/5 lg:px-8 lg:pb-7 lg:pt-2">
        <div role="tablist" aria-label="Charter or confirmed one ways" className="flex gap-7 border-b border-line">
          <span role="tab" aria-selected="true" className="-mb-px inline-flex h-12 items-center border-b-2 border-navy text-[11px] font-medium uppercase tracking-[0.2em] text-ink">Charter</span>
          <Link role="tab" aria-selected="false" href="/empty-legs" className="-mb-px inline-flex h-12 items-center border-b-2 border-transparent text-[11px] font-medium uppercase tracking-[0.2em] text-graphite hover:text-ink">One ways</Link>
          <Link href="/jets-for-sale" className="-mb-px ml-auto hidden h-12 items-center text-[11px] font-medium uppercase tracking-[0.2em] text-graphite hover:text-ink sm:inline-flex">Sales</Link>
        </div>
        <div className="mt-4 lg:mt-6">
          <MobileSearch />
          <div className="hidden lg:block"><BookingWidget variant="bar" /></div>
        </div>
      </div>
    </EditorialHero>
  );
}
