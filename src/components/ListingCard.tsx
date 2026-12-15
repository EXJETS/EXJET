import Link from "next/link";
import type { ReactNode } from "react";
import type { IconType } from "@/components/icons";
import type { CategorySlug } from "@/lib/catalog";
import { fitPhoto } from "@/lib/service-visuals";
import { JetArt } from "./JetArt";

// One listing card for the whole site, used for charter tails and for aircraft
// sales lots, so both read the same: whole aircraft on top, a status strip on
// the image, the aircraft in Michroma, three facts, then the figure that matters.
export function ListingCard({ href, photo, category, alt, flags, strip, eyebrow, title, facts, figureLabel, figure, aside }: {
  href: string; photo?: string | null; category?: CategorySlug; alt: string;
  flags?: ReactNode; strip?: ReactNode; eyebrow?: ReactNode; title: string;
  facts: [IconType, ReactNode][]; figureLabel: string; figure: ReactNode; aside?: ReactNode;
}) {
  const fit = photo ? fitPhoto(photo, 16 / 10) : null;
  return (
    <article className="group relative flex flex-col border border-line bg-white transition hover:border-ink/40">
      <Link href={href} className="absolute inset-0 z-10" aria-label={title} />
      <div className="relative aspect-[16/10] overflow-hidden bg-night">
        {fit ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fit.src} alt={alt} loading="lazy" className={`h-full w-full transition duration-700 group-hover:scale-[1.02] ${fit.fit === "cover" ? "object-cover" : "object-contain"}`} style={{ objectPosition: fit.position }} />
        ) : (
          <div className="grid h-full place-items-center px-6"><JetArt dark category={category} type={alt} className="w-full !bg-transparent" label={alt} /></div>
        )}
        {flags && <div className="absolute left-0 top-0 flex gap-px">{flags}</div>}
        {strip && <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-night/90 px-3 py-2 text-[12px] text-white backdrop-blur-sm">{strip}</div>}
      </div>
      <div className="flex flex-1 flex-col p-4 lg:p-5">
        {eyebrow && <p className="label-caps truncate">{eyebrow}</p>}
        <h3 className="mt-1.5 font-semibold text-[14px] leading-snug tracking-[-0.01em] lg:text-[15px]">{title}</h3>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-graphite">
          {facts.map(([Icon, v], i) => <li key={i} className="inline-flex items-center gap-1.5"><Icon size={14} className="text-navy" />{v}</li>)}
        </ul>
        <div className="min-h-4 flex-1" />
        <div className="flex items-end justify-between gap-3 border-t border-line pt-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.12em] text-palladium">{figureLabel}</p>
            <p className="code mt-0.5 text-[17px] font-semibold text-ink">{figure}</p>
          </div>
          {aside && <div className="shrink-0 text-right text-[12px] text-graphite">{aside}</div>}
        </div>
      </div>
    </article>
  );
}

/** Squared flag that sits on the top left of a listing image. */
export function Flag({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "navy" | "silver" }) {
  const t = tone === "navy" ? "bg-navy text-white" : tone === "silver" ? "bg-silver text-navy" : "bg-white text-navy";
  return <span className={`inline-flex h-6 items-center px-2 font-display text-[9px] uppercase tracking-[0.16em] ${t}`}>{children}</span>;
}
