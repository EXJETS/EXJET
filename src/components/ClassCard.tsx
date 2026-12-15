import Link from "next/link";
import { JetArt } from "@/components/JetArt";
import { fitPhoto } from "@/lib/service-visuals";
import { CLASS_SPECS, usd } from "@/lib/pricing";
import type { CategorySlug } from "@/lib/catalog";

/** Aircraft class card, after the deck's aircraft slide: the whole aircraft, the class,
 *  a short rule, passengers, range and baggage over hairlines, and the hourly rate under
 *  a navy rule. */
export function ClassCard({ slug, name, types, href }: { slug: CategorySlug; name: string; types: string[]; href: string }) {
  const s = CLASS_SPECS[slug];
  const fit = s.photo ? fitPhoto(s.photo, 4 / 3) : null;
  const rows: [string, string][] = [["Passengers", `Up to ${s.maxSeats}`], ["Range", `${s.rangeNm.toLocaleString()} nm`], ["Baggage", `${s.bags} bags`]];
  return (
    <Link href={href} id={`class-${slug}`} className="group flex h-full flex-col border border-line bg-white transition hover:border-navy/50">
      <div className="aspect-[4/3] overflow-hidden bg-night">
        {fit
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={fit.src} alt={`${name} jet`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" style={{ objectPosition: fit.position }} />
          : <div className="grid h-full place-items-center px-8"><JetArt dark category={slug} className="w-full" label={`${name} jet illustration`} /></div>}
      </div>
      <div className="flex flex-1 flex-col p-5 lg:p-6">
        <p className="caption truncate leading-normal">{types.slice(0, 2).join(", ")} or similar</p>
        <h3 className="mt-2 text-[21px] tracking-[-0.015em] text-navy">{name}</h3>
        <span className="rule-short mt-3 text-navy" aria-hidden />
        <dl className="mt-4 divide-y divide-line border-y border-line">
          {rows.map(([c, v]) => (
            <div key={c} className="flex items-center justify-between py-2.5"><dt className="caption">{c}</dt><dd className="text-[13.5px] text-navy num">{v}</dd></div>
          ))}
        </dl>
        <div className="min-h-5 flex-1" />
        <div className="flex items-end justify-between">
          <div>
            <p className="caption">{s.ratePerHour ? "From, per hour" : "Price"}</p>
            <p className="mt-2 text-[19px] font-medium tracking-[-0.01em] text-navy num">{s.ratePerHour ? usd(s.ratePerHour) : "On request"}</p>
          </div>
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-navy underline decoration-rule underline-offset-[6px] group-hover:decoration-navy">View aircraft</span>
        </div>
      </div>
    </Link>
  );
}
