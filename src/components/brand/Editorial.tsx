import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { JetArt } from "@/components/JetArt";
import { ExjetWordmark } from "@/components/BrandMark";
import { SITE_SERVICES, type SiteServiceKey } from "@/lib/site-services";
import { PHOTO_META, SERVICE_VISUALS, fitPhoto, type ServiceVisual } from "@/lib/service-visuals";

// EXJET editorial system (Dec 2026 redesign). Night grounds, full bleed
// aircraft photography, light display type, metal rules and hairline ledgers.
// Every page builds from these parts so the site reads as one.

/**
 * Hero. The whole aircraft is always in view: phones show the photo in full at
 * the top with the copy below it on the water; desktop home runs the G700 full
 * bleed at the photo's own proportions (copy over open water, bottom left);
 * service pages pair the copy with the photo, uncropped, on the right.
 */
export function EditorialHero({ eyebrow, title, intro, visual, crumbs, children, size = "lg" }: {
  eyebrow?: React.ReactNode; title: React.ReactNode; intro?: React.ReactNode; visual?: ServiceVisual;
  crumbs?: [string, string?][]; children?: React.ReactNode; size?: "lg" | "md";
}) {
  const tall = size === "lg";
  const photo = visual?.kind === "photo" ? visual : undefined;
  const bleed = tall && !!photo;
  const split = !bleed && (visual?.kind === "photo" || visual?.kind === "art");
  // Phone: how far the copy may rise onto the water below the aircraft.
  const pm = photo ? PHOTO_META[PHOTO_META[photo.src]?.mobile ?? photo.src] : undefined;
  const rise = pm ? (Math.min(0.34, Math.max(0, 1 - pm.box[3] - 0.08)) / (pm.w / pm.h)) * 100 : 0;
  return (
    <section className={`relative isolate overflow-hidden bg-night text-white ${bleed ? "lg:flex lg:aspect-[5/3] lg:max-h-[1080px] lg:min-h-[700px] lg:flex-col" : ""}`}>
      <PhoneVisual visual={visual} />
      {bleed && photo && <BleedVisual photo={photo} />}
      <div
        className={`wrap relative pb-6 ${pm ? "mt-[var(--rise)] lg:mt-0" : visual?.kind === "art" ? "pt-2" : "pt-10"} ${bleed ? "lg:flex lg:flex-1 lg:flex-col lg:justify-end lg:pb-12 lg:pt-16" : split ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-x-14 lg:py-16" : "lg:py-20"}`}
        style={pm ? ({ "--rise": `-${rise.toFixed(1)}vw` } as React.CSSProperties) : undefined}
      >
        <div>
          {crumbs && (
            <nav aria-label="Breadcrumb" className="mb-6 text-[13px] text-white/60 lg:mb-10">
              {crumbs.map(([label, href], i) => (
                <span key={label}>{i > 0 && <span className="mx-1.5">/</span>}{href ? <Link href={href} className="hover:text-white">{label}</Link> : <span className="text-white">{label}</span>}</span>
              ))}
            </nav>
          )}
          <div className="max-w-4xl">
            {eyebrow && <p className="eyebrow-light">{eyebrow}</p>}
            <span className="metal-rule mt-5 block" aria-hidden />
            <h1 className={`mt-5 ${tall ? "display" : "font-semibold text-[26px] leading-[1.2] tracking-[-0.01em] sm:text-[32px] lg:text-[42px]"}`}>{title}</h1>
            {intro && <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/75 lg:mt-5 lg:text-[19px]">{intro}</p>}
          </div>
        </div>
        {split && visual && <FrameVisual visual={visual} />}
        {children && <div className={`mt-8 ${bleed ? "lg:mt-10" : split ? "lg:col-span-2 lg:mt-12" : "lg:mt-12"}`}>{children}</div>}
      </div>
    </section>
  );
}

/** Phones: the photo in full at its own proportions, fading into night below the aircraft. */
function PhoneVisual({ visual }: { visual?: ServiceVisual }) {
  if (!visual) return null;
  if (visual.kind === "photo") {
    const src = PHOTO_META[visual.src]?.mobile ?? visual.src;
    const m = PHOTO_META[src];
    return (
      <div className="relative lg:hidden" style={{ aspectRatio: m ? `${m.w} / ${m.h}` : "4 / 3" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={visual.alt} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        {/* Legibility fade for the copy, below the aircraft only. */}
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(to_top,#06213e_8%,rgba(6,33,62,.7)_45%,rgba(6,33,62,0))]" aria-hidden />
      </div>
    );
  }
  if (visual.kind === "art") return <div className="wrap pt-8 opacity-70 lg:hidden"><JetArt dark category={visual.category} className="aspect-[2.4]" label="" /></div>;
  return null;
}

/** Desktop home: full bleed at the photo's proportions, anchored to the aircraft. */
function BleedVisual({ photo }: { photo: Extract<ServiceVisual, { kind: "photo" }> }) {
  return (
    <div className="absolute inset-0 -z-10 hidden lg:block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} srcSet={photo.srcSet} sizes="100vw" alt="" aria-hidden fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: photo.position ?? "100% 0%" }} />
      {/* Scrim over open water only: bottom half and the left third. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#06213e_0%,rgba(6,33,62,.72)_24%,rgba(6,33,62,0)_50%),linear-gradient(to_right,rgba(6,33,62,.55),rgba(6,33,62,0)_36%)]" />
    </div>
  );
}

/** Desktop service heroes: the photo uncropped in a framed panel, or the line drawing. */
function FrameVisual({ visual }: { visual: ServiceVisual }) {
  if (visual.kind === "photo") {
    const m = PHOTO_META[visual.src];
    return (
      <div className="hidden overflow-hidden rounded-lg ring-1 ring-white/10 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={visual.src} srcSet={visual.srcSet} sizes="55vw" alt="" aria-hidden className="block h-auto w-full" style={{ aspectRatio: m ? `${m.w} / ${m.h}` : undefined }} />
      </div>
    );
  }
  if (visual.kind === "art") return <div className="hidden opacity-80 lg:block"><JetArt dark category={visual.category} className="aspect-[2.4] w-full" label="" /></div>;
  return null;
}

/** Visual block for a service: photo, line drawing or the member card. Photos never cut the aircraft. */
export function ServiceArt({ k, className = "", frame = 1.25 }: { k: SiteServiceKey; className?: string; frame?: number }) {
  const v = SERVICE_VISUALS[k];
  if (v.kind === "photo") {
    const f = fitPhoto(v.src, frame, frame < 1.4);
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={f.src} alt={v.alt} loading="lazy"
        className={`h-full w-full transition duration-700 group-hover:scale-[1.03] ${f.fit === "cover" ? "object-cover" : "object-contain [mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)]"} ${className}`}
        style={{ objectPosition: f.position }} />
    );
  }
  if (v.kind === "art") return <div className={`grid h-full w-full place-items-center px-6 pb-16 ${className}`}><JetArt dark category={v.category} className="w-full" label="" /></div>;
  return (
    <div className={`grid h-full w-full place-items-center px-10 pb-20 ${className}`} aria-hidden>
      <div className="aspect-[1.586] w-full max-w-[260px] rounded-[12px] bg-navy p-[7%] shadow-[0_24px_50px_-20px_rgba(0,0,0,.8)] ring-1 ring-silver/25 transition duration-500 group-hover:-translate-y-1">
        <div className="flex h-full flex-col justify-between">
          <ExjetWordmark height={9} className="text-silver" />
          <div className="h-[20%] w-[14%] rounded-[4px] bg-metal" />
          <p className="font-display text-[7px] uppercase tracking-[0.22em] text-silver">Founding member</p>
        </div>
      </div>
    </div>
  );
}

/** The services as squared panels: drawing or photo on night, an index numeral,
 *  the name in Michroma and one line. Swipe row on phones, three across on desktop. */
export function ServiceTiles({ exclude, compact = false }: { exclude?: SiteServiceKey; compact?: boolean }) {
  const list = SITE_SERVICES.filter((s) => s.key !== exclude);
  return (
    <div className={compact ? "snap-row lg:grid lg:grid-cols-3 lg:gap-4" : "snap-row lg:grid lg:grid-cols-3 lg:gap-6"}>
      {list.map(({ key, label, href, line, icon: Icon }, i) => (
        <Link key={key} href={href} className={`group flex flex-col border border-line bg-white transition hover:border-ink/40 ${compact ? "w-[70%] sm:w-[40%] lg:w-auto" : "w-[82%] sm:w-[46%] lg:w-auto"}`}>
          <div className="relative aspect-[16/10] overflow-hidden bg-night">
            <ServiceArt k={key} frame={1.6} />
            <span className="absolute left-0 top-0 bg-navy px-2.5 py-1.5 font-display uppercase text-[10px] tracking-[0.18em] text-silver">{String(i + 1).padStart(2, "0")}</span>
          </div>
          <div className="flex flex-1 flex-col p-5 lg:p-6">
            <div className="flex items-center gap-3"><Icon size={20} className="text-navy" aria-hidden /><span className="h-px flex-1 bg-platinum" aria-hidden /></div>
            <p className={`mt-4 font-display uppercase tracking-[0.08em] ${compact ? "text-[12px]" : "text-[13px] lg:text-[14px]"}`}>{label}</p>
            {!compact && <p className="muted mt-2 flex-1 text-[14px]">{line}</p>}
            <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">Explore <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Hairline ledger of short facts with light display figures. */
export function Ledger({ items, tone = "light" }: { items: { figure: string; label: string }[]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 ${dark ? "divide-white/10" : "divide-line"} lg:divide-x`}>
      {items.map((x, i) => (
        <div key={x.label} className={`py-6 lg:px-8 lg:py-10 lg:first:pl-0 ${i < 2 ? `border-b ${dark ? "border-white/10" : "border-line"} lg:border-b-0` : ""} ${i % 2 === 0 ? "pr-4" : "pl-4 lg:pl-8"}`}>
          <p className={`text-[30px] font-extralight leading-none tracking-[-0.03em] lg:text-[44px] ${dark ? "text-white" : "text-ink"}`}>{x.figure}</p>
          <p className={`mt-3 text-[13px] leading-snug ${dark ? "text-white/60" : "text-graphite"}`}>{x.label}</p>
        </div>
      ))}
    </div>
  );
}

/** Numbered steps, large light numerals over a hairline. */
export function Steps({ steps }: { steps: { title: string; body?: string }[] }) {
  return (
    <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="border-t border-ink py-5 lg:py-7">
          <span className="text-[13px] font-medium tabular-nums text-palladium">0{i + 1}</span>
          <p className="mt-3 text-[20px] font-light tracking-[-0.01em] lg:mt-6 lg:text-[24px]">{s.title}</p>
          {s.body && <p className="muted mt-1.5 text-[14px] leading-relaxed">{s.body}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Closing call to action used at the foot of each main page. */
export function ClosingCta({ title = "Where are you flying next?", line = "No charge to request.", primary = ["/search", "Search aircraft"], secondary = ["/jets-for-sale", "Aircraft sales"] }: {
  title?: string; line?: string; primary?: [string, string]; secondary?: [string, string];
}) {
  return (
    <section className="wrap pt-12 lg:pt-24">
      <div className="border-t border-ink pt-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-10 lg:pt-14">
        <div>
          <h2 className="text-[24px] leading-[1.2] lg:text-[36px] font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="muted mt-3 text-[15px]">{line}</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-0 lg:flex">
          <Link href={primary[0]} className="btn-primary btn-lg">{primary[1]} <ArrowRight size={16} /></Link>
          <Link href={secondary[0]} className="btn-secondary btn-lg">{secondary[1]}</Link>
        </div>
      </div>
    </section>
  );
}
