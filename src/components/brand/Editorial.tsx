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
        className={`wrap relative pb-8 ${pm ? "mt-[var(--rise)] lg:mt-0" : visual?.kind === "art" ? "pt-2" : "pt-10"} ${bleed ? "lg:flex lg:flex-1 lg:flex-col lg:justify-end lg:pb-12 lg:pt-16" : split ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-x-14 lg:py-16" : "lg:py-20"}`}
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
            {eyebrow && <p className="eyebrow-light flex items-center gap-3"><span className="h-px w-8 bg-platinum/60" aria-hidden />{eyebrow}</p>}
            <h1 className={`mt-4 font-light tracking-[-0.035em] ${tall ? "text-[42px] leading-[1.02] sm:text-[56px] lg:text-[76px]" : "text-[38px] leading-[1.04] sm:text-[48px] lg:text-[60px]"}`}>{title}</h1>
            <span className="coachline-light mt-6" aria-hidden />
            {intro && <p className="mt-6 max-w-xl text-[16px] leading-[1.55] text-white/75 lg:text-[19px]">{intro}</p>}
          </div>
        </div>
        {split && visual && <FrameVisual visual={visual} />}
        {children && <div className={`mt-9 ${bleed ? "lg:mt-10" : split ? "lg:col-span-2 lg:mt-12" : "lg:mt-12"}`}>{children}</div>}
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

/** The services as the back of the EXJET business card: the aircraft on top, then a navy
 *  panel with the index, the service name, a tracked caption, the short rule and one line. */
export function ServiceTiles({ exclude, compact = false }: { exclude?: SiteServiceKey; compact?: boolean }) {
  const list = SITE_SERVICES.filter((s) => s.key !== exclude);
  return (
    <div className={`snap-row lg:grid ${list.length >= 4 ? "lg:grid-cols-4" : list.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"} ${compact ? "lg:gap-4" : "lg:gap-5"}`}>
      {list.map(({ key, label, href, line }, i) => (
        <Link key={key} href={href} className={`group flex flex-col bg-navy text-white ${compact ? "w-[72%] sm:w-[40%] lg:w-auto" : "w-[84%] sm:w-[46%] lg:w-auto"}`}>
          <div className="relative aspect-[16/10] overflow-hidden bg-night"><ServiceArt k={key} frame={1.6} /></div>
          <div className={`flex flex-1 flex-col ${compact ? "p-5" : "p-6 lg:p-7"}`}>
            <span className="caption-light">{String(i + 1).padStart(2, "0")}</span>
            <p className={`mt-4 font-semibold tracking-[-0.01em] ${compact ? "text-[16px]" : "text-[19px] lg:text-[21px]"}`}>{label}</p>
            <span className="rule-short mt-4 text-platinum" aria-hidden />
            {!compact && <p className="mt-4 flex-1 text-[14px] leading-relaxed text-white/70">{line}</p>}
            <span className="caption-light mt-6 inline-flex items-center gap-2 text-white">Explore <ArrowUpRight size={13} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Key figures, as slide four of the deck: a navy rule, the figure in Inter, one line under it. */
export function Ledger({ items, tone = "light" }: { items: { figure: string; label: string }[]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
      {items.map((x) => (
        <div key={x.label} className={`border-t-[1.5px] pt-5 lg:pt-6 ${dark ? "border-platinum/60" : "border-navy"}`}>
          <p className={`text-[28px] leading-none tracking-[-0.02em] lg:text-[40px] ${dark ? "text-white" : "text-ink"}`}>{x.figure}</p>
          <p className={`mt-3 text-[13px] leading-snug lg:mt-4 ${dark ? "text-white/65" : "text-graphite"}`}>{x.label}</p>
        </div>
      ))}
    </div>
  );
}

/** Numbered steps on the same navy rule, the index as a tracked caption. */
export function Steps({ steps }: { steps: { title: string; body?: string }[] }) {
  return (
    <ol className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="rule-key py-5 lg:py-6">
          <span className="caption">{String(i + 1).padStart(2, "0")}</span>
          <p className="mt-4 text-[19px] tracking-[-0.01em] text-ink lg:mt-6 lg:text-[22px]">{s.title}</p>
          {s.body && <p className="muted mt-2 text-[14px] leading-relaxed">{s.body}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Closing panel at the foot of each main page, as the deck's section slide: navy, the
 *  title, the short rule and two actions. */
export function ClosingCta({ title = "Where are you flying next?", line = "No charge to request.", primary = ["/search", "Search aircraft"], secondary = ["/empty-legs", "Confirmed one ways"] }: {
  title?: string; line?: string; primary?: [string, string]; secondary?: [string, string];
}) {
  return (
    <section className="wrap pt-12 lg:pt-24">
      <div className="bg-navy px-6 py-12 text-white sm:px-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-10 lg:px-16 lg:py-20">
        <div>
          <ExjetWordmark height={11} className="text-white" />
          <h2 className="mt-5 text-[26px] leading-[1.18] tracking-[-0.02em] lg:text-[40px]">{title}</h2>
          <span className="rule-short mt-5 text-platinum" aria-hidden />
          <p className="mt-4 text-[15px] text-white/70">{line}</p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-0 lg:flex">
          <Link href={primary[0]} className="btn-light btn-lg">{primary[1]} <ArrowRight size={16} /></Link>
          <Link href={secondary[0]} className="btn-outline-light btn-lg">{secondary[1]}</Link>
        </div>
      </div>
    </section>
  );
}
