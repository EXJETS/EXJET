import Link from "next/link";
import { JetArt } from "@/components/JetArt";
import { fitPhoto } from "@/lib/service-visuals";
import { CLASS_SPECS, usd } from "@/lib/pricing";
import type { CategorySlug } from "@/lib/catalog";

/** Aircraft class card (wireframe v3, Dec 16 2026): a night card, the whole aircraft fading
 *  into it, the class in large light type, the hourly rate beside it, and passengers, range and
 *  baggage as one quiet line under the image. */
export function ClassCard({ slug, name, types, href }: { slug: CategorySlug; name: string; types: string[]; href: string }) {
  const s = CLASS_SPECS[slug];
  const fit = s.photo ? fitPhoto(s.photo, 4 / 3) : null;
  return (
    <Link href={href} id={`class-${slug}`} className="group block h-full">
      <div className="relative overflow-hidden bg-night text-white">
        <div className="relative aspect-[4/3] overflow-hidden">
        {fit
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={fit.src} alt={`${name} jet`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" style={{ objectPosition: fit.position }} />
          : <div className="grid h-full place-items-center px-8"><JetArt dark category={slug} className="w-full" label={`${name} jet illustration`} /></div>}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,#06213e,rgba(6,33,62,0))]" aria-hidden />
        </div>
        <div className="px-6 pb-7 pt-2 lg:px-7">
          <p className="caption-light truncate leading-normal">{types.slice(0, 2).join(", ")}</p>
          <div className="mt-3 flex items-end justify-between gap-4">
            <h3 className="text-[30px] font-light leading-[1.02] tracking-[-0.03em] lg:text-[34px]">{name}</h3>
            <p className="shrink-0 text-right">
              <span className="block text-[17px] font-light num">{s.ratePerHour ? usd(s.ratePerHour) : "On request"}</span>
              {s.ratePerHour ? <span className="caption-light mt-1 block">Per hour</span> : null}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-b border-line py-4 text-[13px] text-graphite">
        <span className="num">{s.maxSeats} seats · {s.rangeNm.toLocaleString()} nm · {s.bags} bags</span>
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink">View</span>
      </div>
    </Link>
  );
}
