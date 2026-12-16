// Shared traveler UI for the marketplace: one phone-first look across trips,
// chauffeur, stays, empty legs and rewards. White and platinum surfaces, charcoal
// type, big photos, one action bar at the bottom of the screen on phones.
import Link from "next/link";
import { fitPhoto } from "@/lib/service-visuals";
import { ChevronLeft, Trophy } from "@/components/icons";
import { BoardingPass, JetChauffeur, JetProfile, JetStay } from "@/components/icons";

/** Page column: phone width first, wider on desktop. Leaves room for the tab bar and action bar. */
export function AppPage({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={`mx-auto w-full px-4 pb-44 pt-2 sm:px-6 lg:pb-16 lg:pt-8 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>{children}</div>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="-ml-2 inline-flex h-11 items-center gap-1 rounded-sm px-2 text-[15px] font-medium text-charcoal hover:bg-mist">
      <ChevronLeft size={20} aria-hidden /> {children}
    </Link>
  );
}

export function PageTitle({ title, sub, aside }: { title: React.ReactNode; sub?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mt-4 flex items-start justify-between gap-3 lg:mt-6">
      <div className="min-w-0">
        <h1 className="text-[34px] font-light leading-[1.05] tracking-[-0.032em] lg:text-[44px]">{title}</h1>
        <span className="coachline mt-5" aria-hidden />
        {sub && <p className="mt-5 text-[15px] text-graphite">{sub}</p>}
      </div>
      {aside}
    </div>
  );
}

/** Section heading with generous space above it. */
export function SectionHead({ title, sub, id }: { title: string; sub?: string; id?: string }) {
  return (
    <div className="mb-4 mt-12 border-t border-line pt-6">
      <h2 id={id} className="text-[24px] font-light tracking-[-0.025em] lg:text-[28px]">{title}</h2>
      {sub && <p className="mt-1.5 text-[14px] text-graphite">{sub}</p>}
    </div>
  );
}

/** Soft surface used for grouped content. No heavy borders. */
export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-lg bg-white p-4 ring-1 ring-line sm:p-5 ${className}`}>{children}</div>;
}

/** Big photo card in the Airbnb and Turo style: photo on top, price visible, short facts. */
export function PhotoCard({ photo, alt, badge, title, sub, price, priceNote, children, href, representative, kind }: {
  photo?: string | null; alt?: string; badge?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode;
  price?: React.ReactNode; priceNote?: React.ReactNode; children?: React.ReactNode; href?: string; representative?: boolean; kind?: PlaceholderKind;
}) {
  const media = (
    <div className={`relative overflow-hidden bg-mist ${photo ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[16/9]"}`}>
      {photo ? <img src={photo} alt={alt ?? ""} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: fitPhoto(photo, 4 / 3).position }} /> : <Placeholder kind={kind} />}
      {badge && <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">{badge}</div>}
      {photo && representative && <span className="absolute bottom-3 left-3 rounded-sm bg-white/90 px-2.5 py-1 text-[11px] font-medium text-charcoal backdrop-blur">Representative photo</span>}
    </div>
  );
  const body = (
    <div className="mt-4 flex items-start justify-between gap-3 border-b border-line pb-4">
      <div className="min-w-0">
        <p className="truncate text-[24px] font-light leading-[1.15] tracking-[-0.025em]">{title}</p>
        {sub && <p className="mt-1 text-[14px] text-graphite">{sub}</p>}
      </div>
      {price && (
        <div className="shrink-0 text-right">
          <p className="text-[22px] font-light tracking-[-0.02em]">{price}</p>
          {priceNote && <p className="text-[12px] text-graphite">{priceNote}</p>}
        </div>
      )}
    </div>
  );
  return (
    <article>
      {href ? <Link href={href} className="block">{media}{body}</Link> : <>{media}{body}</>}
      {children}
    </article>
  );
}

/** Quiet artwork for listings that have no photo yet: platinum gradient and the name. Never a stand-in for a real property. */
const ICONS = { stay: JetStay, event: BoardingPass, sport: Trophy, car: JetChauffeur, jet: JetProfile } as const;
export type PlaceholderKind = keyof typeof ICONS;
export function kindIcon(kind?: string | null): PlaceholderKind {
  if (!kind) return "stay";
  if (/f1|event|hospitality/.test(kind)) return "event";
  if (/sport/.test(kind)) return "sport";
  return "stay";
}
export function Placeholder({ kind = "stay" }: { label?: string; kind?: PlaceholderKind }) {
  const Icon = ICONS[kind];
  return (
    <div className="relative grid h-full w-full place-items-center bg-mist">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-white/80 shadow-sm ring-1 ring-line"><Icon size={26} className="text-charcoal" aria-hidden /></span>
      <span className="absolute bottom-3 right-3 text-[11px] font-medium text-palladium">Partner photo to come</span>
    </div>
  );
}

/** "Wed, Dec 23" from a YYYY-MM-DD date. */
export function dayLabel(d?: string | Date | null) {
  if (!d) return "";
  const iso = d instanceof Date ? d.toISOString() : String(d);
  const x = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  // Same format as dateShort: "Thu, Dec 24, 2026".
  return Number.isNaN(+x) ? String(d) : x.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** Progress shown as one line and a thin bar instead of a row of chips. */
export function Progress({ steps, step }: { steps: string[]; step: number }) {
  return (
    <div className="mt-5" aria-label="Progress">
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="font-semibold text-ink">{steps[step]}</span>
        <span className="text-graphite">Step {step + 1} of {steps.length}</span>
      </div>
      <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((s, i) => <span key={s} title={s} className={`h-1 rounded-full ${i <= step ? "bg-ink" : "bg-platinum"}`} />)}
      </div>
    </div>
  );
}

/**
 * The one main action for the screen. Phones: pinned above the tab bar.
 * Desktop: sits inline at the end of the content.
 */
export function ActionBar({ children, label, note, flush }: { children: React.ReactNode; label?: React.ReactNode; note?: React.ReactNode; flush?: boolean }) {
  return (
    <div className={`${flush ? "pb-safe bottom-0" : "bottom-[calc(57px+env(safe-area-inset-bottom))]"} fixed inset-x-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur-md lg:static lg:mt-8 lg:rounded-lg lg:border lg:px-5`}>
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        {(label || note) && (
          <div className="min-w-0">
            {label && <p className="truncate text-[17px] font-semibold">{label}</p>}
            {note && <p className="truncate text-[12px] text-graphite">{note}</p>}
          </div>
        )}
        <div className="flex shrink-0 gap-2">{children}</div>
      </div>
    </div>
  );
}

/** A collapsible row that opens in place, used for terms, extras and forms. */
export function Disclosure({ title, sub, children, open = false, icon }: { title: React.ReactNode; sub?: React.ReactNode; children: React.ReactNode; open?: boolean; icon?: React.ReactNode }) {
  return (
    <details open={open} className="group rounded-lg bg-white ring-1 ring-line [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3">
        {icon && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mist text-charcoal">{icon}</span>}
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{title}</span>
          {sub && <span className="block text-[13px] text-graphite">{sub}</span>}
        </span>
        <span aria-hidden className="text-[20px] leading-none text-palladium transition group-open:rotate-45">+</span>
      </summary>
      <div className="border-t border-line px-4 pb-4 pt-3">{children}</div>
    </details>
  );
}

/** Label and value rows for prices and facts. */
export function Rows({ rows, total }: { rows: { label: React.ReactNode; value: React.ReactNode; muted?: boolean }[]; total?: { label: React.ReactNode; value: React.ReactNode } }) {
  return (
    <dl className="text-[15px]">
      {rows.map((r, i) => (
        <div key={i} className="flex items-start justify-between gap-4 py-1.5">
          <dt className={r.muted ? "text-graphite" : ""}>{r.label}</dt>
          <dd className="shrink-0 text-right">{r.value}</dd>
        </div>
      ))}
      {total && (
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <dt className="text-[17px] font-semibold">{total.label}</dt>
          <dd className="text-[20px] font-semibold tracking-tight">{total.value}</dd>
        </div>
      )}
    </dl>
  );
}

/** Horizontal, swipeable row of cards on phones; a grid on desktop. */
export function CardRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&>*]:w-[82%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-auto">
      {children}
    </div>
  );
}

/** Representative photo for an aircraft, by model family or size. Always labelled as representative where shown. */
/** Neutral platinum image for a jet with no photo of its own maker. */
export const JET_PLACEHOLDER = "/images/jet-placeholder.svg";

/** A repo photo only when it shows that exact model, so a Falcon never wears a Gulfstream picture. */
export function makerPhoto(manufacturer: string, model?: string | null, category?: string | null): string | null {
  const url = jetPhoto(`${manufacturer} ${model ?? ""}`, category);
  const who = `${manufacturer} ${model ?? ""}`.toLowerCase();
  // A photo shows only its own model, never another type that looks alike.
  const own: [RegExp, RegExp][] = [
    [/g700|hero-g700/, /g ?700/],
    [/g550/, /g ?550/],
    [/g450/, /g ?450/],
    [/challenger-3500/, /challenger 3500/],
    [/global-8000/, /global 8000/],
    [/phenom-300/, /phenom 300/],
    [/citation-xls/, /citation xls(\+| plus)/],
    [/falcon-2000/, /falcon 2000(s|lxs)?(?![a-z0-9])/],
    [/bbj/, /bbj max|737 max/],
  ];
  const hit = own.find(([u]) => u.test(url));
  return hit && hit[1].test(who) ? url : null;
}

export function jetPhoto(model?: string | null, category?: string | null) {
  const m = `${model ?? ""} ${category ?? ""}`.toLowerCase();
  // A class with no model named shows that class's own photo.
  const byClass: Record<string, string> = { light: "/images/embraer-phenom-300-water.webp", midsize: "/images/cessna-citation-xls-mountains.webp", heavy: "/images/gulfstream-g450-coast.webp", "ultra-long-range": "/images/gulfstream-g550-hills.webp", vip: "/images/boeing-bbj-clouds.webp" };
  if (!model && byClass[m.trim()]) return byClass[m.trim()];
  if (/phenom 300/.test(m)) return "/images/embraer-phenom-300-water.webp";
  if (/g ?550/.test(m)) return "/images/gulfstream-g550-hills.webp";
  if (/g ?450/.test(m)) return "/images/gulfstream-g450-coast.webp";
  if (/citation xls(\+| plus)/.test(m)) return "/images/cessna-citation-xls-mountains.webp";
  if (/falcon 2000(s|lxs)?(?![a-z0-9])/.test(m)) return "/images/dassault-falcon-2000-mountains.webp";
  if (/bbj max|737 max/.test(m)) return "/images/boeing-bbj-clouds.webp";
  if (/global|ultra|long/.test(m)) return "/images/bombardier-global-8000-coast.webp";
  if (/gulfstream|\bg\d{3}|heavy|large/.test(m) && !/challenger|bombardier/.test(m)) return "/images/gulfstream-g700-water.webp";
  if (/challenger|midsize|citation|praetor|legacy|light/.test(m)) return "/images/bombardier-challenger-3500-water.webp";
  return "/images/hero-g700-800.webp";
}
