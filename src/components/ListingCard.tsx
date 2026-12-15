import Link from "next/link";
import type { ReactNode } from "react";
import type { CategorySlug } from "@/lib/catalog";
import { fitPhoto } from "@/lib/service-visuals";
import { JetArt } from "./JetArt";

// One listing card for charter tails, empty legs and aircraft sales lots, built like the
// aircraft slide in the EXJET deck: the whole aircraft on top, then a caption, the
// aircraft name, a short rule, caption over value facts, and the figure that matters
// under a navy rule, as the total sits on the charter quote.
export function ListingCard({ href, photo, category, alt, flags, strip, eyebrow, title, facts, figureLabel, figure, aside, top }: {
  href: string; photo?: string | null; category?: CategorySlug; alt: string;
  flags?: ReactNode; strip?: ReactNode; eyebrow?: ReactNode; title: string;
  facts: [string, ReactNode][]; figureLabel: string; figure: ReactNode; aside?: ReactNode; top?: ReactNode;
}) {
  const fit = photo ? fitPhoto(photo, 16 / 10) : null;
  return (
    <article className="group relative flex w-full flex-col border border-line bg-white transition hover:border-navy/50">
      <Link href={href} className="absolute inset-0 z-10" aria-label={title} />
      <div className="relative aspect-[16/10] overflow-hidden bg-night">
        {fit ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fit.src} alt={alt} loading="lazy" className={`h-full w-full transition duration-700 group-hover:scale-[1.02] ${fit.fit === "cover" ? "object-cover" : "object-contain"}`} style={{ objectPosition: fit.position }} />
        ) : (
          <div className="grid h-full place-items-center px-6"><JetArt dark category={category} type={alt} className="w-full !bg-transparent" label={alt} /></div>
        )}
        {flags && <div className="absolute left-0 top-0 flex gap-px">{flags}</div>}
        {strip && <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-navy px-4 py-2.5 text-[12px] text-white">{strip}</div>}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 lg:px-6 lg:pb-6">
        {top}
        {eyebrow && <p className="caption truncate leading-normal">{eyebrow}</p>}
        <h3 className="mt-2 text-[18px] leading-snug tracking-[-0.01em] text-navy">{title}</h3>
        <span className="rule-short mt-3 text-navy" aria-hidden />
        <dl className={`mt-4 grid gap-x-4 gap-y-4 ${facts.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {facts.map(([cap, v]) => (
            <div key={cap} className="min-w-0">
              <dt className="caption">{cap}</dt>
              <dd className="mt-2 text-[13.5px] leading-snug text-navy num">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="min-h-5 flex-1" />
        <div className="rule-key flex items-end justify-between gap-3 pt-3">
          <div className="min-w-0">
            <p className="caption">{figureLabel}</p>
            <p className="mt-2 text-[19px] font-medium tracking-[-0.01em] text-navy num">{figure}</p>
          </div>
          {aside && <div className="shrink-0 pb-0.5 text-right text-[12px] text-graphite">{aside}</div>}
        </div>
      </div>
    </article>
  );
}

/** Squared flag on the top left of a listing image: tracked Inter caps, as the captions. */
export function Flag({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "navy" | "silver" }) {
  const t = tone === "navy" ? "bg-navy text-white" : tone === "silver" ? "bg-platinum text-navy" : "bg-white text-navy";
  return <span className={`inline-flex h-6 items-center px-2.5 text-[9.5px] font-medium uppercase tracking-[0.2em] ${t}`}>{children}</span>;
}
