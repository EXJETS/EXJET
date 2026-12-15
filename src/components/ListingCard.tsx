import Link from "next/link";
import type { ReactNode } from "react";
import type { CategorySlug } from "@/lib/catalog";
import { fitPhoto } from "@/lib/service-visuals";
import { JetArt } from "./JetArt";

// One listing card for charter tails, empty legs and aircraft sales lots. Apple style: a light
// neutral image well with the aircraft's own drawing when there is no photo, the name, two or
// three facts, and the figure that matters at the bottom. Navy only on the primary flag.
export function ListingCard({ href, photo, category, alt, flags, strip, eyebrow, title, facts, figureLabel, figure, aside, top }: {
  href: string; photo?: string | null; category?: CategorySlug; alt: string;
  flags?: ReactNode; strip?: ReactNode; eyebrow?: ReactNode; title: string;
  facts: [string, ReactNode][]; figureLabel: string; figure: ReactNode; aside?: ReactNode; top?: ReactNode;
}) {
  const fit = photo ? fitPhoto(photo, 16 / 10) : null;
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:shadow-[0_8px_24px_rgba(0,0,0,.06)]">
      <Link href={href} className="absolute inset-0 z-10" aria-label={title} />
      <div className="relative aspect-[16/10] overflow-hidden bg-mist">
        {fit ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fit.src} alt={alt} loading="lazy" className={`h-full w-full transition duration-700 group-hover:scale-[1.02] ${fit.fit === "cover" ? "object-cover" : "object-contain"}`} style={{ objectPosition: fit.position }} />
        ) : (
          <div className="grid h-full place-items-center px-6"><JetArt category={category} type={alt} className="w-full !bg-transparent" label={alt} /></div>
        )}
        {flags && <div className="absolute left-3 top-3 flex gap-1.5">{flags}</div>}
        {strip && <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-white/90 px-4 py-2.5 text-[13px] text-ink backdrop-blur">{strip}</div>}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 lg:px-6 lg:pb-6">
        {top}
        {eyebrow && <p className="caption truncate leading-normal">{eyebrow}</p>}
        <h3 className="mt-2 text-[17px] font-semibold leading-snug tracking-[-0.012em] text-ink">{title}</h3>
        <dl className={`mt-4 grid gap-x-4 gap-y-4 ${facts.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {facts.map(([cap, v]) => (
            <div key={cap} className="min-w-0">
              <dt className="caption">{cap}</dt>
              <dd className="mt-1.5 text-[14px] leading-snug text-ink num">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="min-h-6 flex-1" />
        <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
          <div className="min-w-0">
            <p className="caption">{figureLabel}</p>
            <p className="mt-1.5 text-[19px] font-semibold tracking-[-0.012em] text-ink num">{figure}</p>
          </div>
          {aside && <div className="shrink-0 pb-0.5 text-right text-[12px] text-graphite">{aside}</div>}
        </div>
      </div>
    </article>
  );
}

/** Small capsule on the top left of a listing image. */
export function Flag({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "navy" | "silver" }) {
  const t = tone === "navy" ? "bg-navy text-white" : tone === "silver" ? "bg-platinum text-ink" : "bg-white text-ink shadow-sm";
  return <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium ${t}`}>{children}</span>;
}
