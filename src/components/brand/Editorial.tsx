import { XActionBand, CharterBand, ServiceCards, XHead } from "@/components/x/page";
import { XI } from "@/components/x/icons";
import type { SiteServiceKey } from "@/lib/site-services";
import type { ServiceVisual } from "@/lib/service-visuals";

// EXJET page parts, now in the charter first x system (EXJET, Dec 20 2026:
// "Modernize the whole website pages based on private jet charter"). The
// names stay so every page that used the earlier editorial look moves at once.

/** Head band. A photo shows as a card beside the copy on desktop and under it on phones. */
export function EditorialHero({ eyebrow, title, intro, visual, crumbs, children }: {
  eyebrow?: React.ReactNode; title: React.ReactNode; intro?: React.ReactNode; visual?: ServiceVisual;
  crumbs?: [string, string?][]; children?: React.ReactNode; size?: "lg" | "md";
}) {
  const photo = visual?.kind === "photo" ? { src: visual.src, srcSet: visual.srcSet, alt: visual.alt, position: visual.position } : undefined;
  return <XHead cap={eyebrow} title={title} intro={intro} crumbs={crumbs} photo={photo}>{children}</XHead>;
}

/** The services as hairline cards. */
export function ServiceTiles({ exclude }: { exclude?: SiteServiceKey | string; compact?: boolean }) {
  return <ServiceCards exclude={exclude} />;
}

/** Key figures on hairline cards. */
export function Ledger({ items, tone = "light" }: { items: { figure: string; label: string }[]; tone?: "light" | "dark" }) {
  return <div className={`x-led${tone === "dark" ? " x-dk" : ""}`}>{items.map((x) => <div key={x.label}><b className="x-num">{x.figure}</b><span>{x.label}</span></div>)}</div>;
}

const STEP_ICONS = ["search", "shield", "tix", "plane", "user", "check", "mail"];

/** Numbered steps as cards. */
export function Steps({ steps }: { steps: { title: string; body?: string; icon?: string }[] }) {
  return (
    <ol className={`x-how${steps.length >= 4 ? " x-h4" : ""}`}>
      {steps.map((s, i) => <li key={s.title}><span className="x-ic"><XI n={s.icon ?? STEP_ICONS[i % STEP_ICONS.length]} /></span><small>{String(i + 1).padStart(2, "0")}</small><h3>{s.title}</h3>{s.body && <p>{s.body}</p>}</li>)}
    </ol>
  );
}

/** Foot of each content page: the charter search, or an action band when the page is not about charter. */
export function ClosingCta({ title, line, primary, secondary }: {
  title?: string; line?: string; primary?: [string, string]; secondary?: [string, string];
}) {
  if (!primary || primary[0] === "/search" || primary[0] === "/book") return <CharterBand title={title} line={line} />;
  return <XActionBand title={title ?? "Talk to the desk"} line={line} primary={primary} secondary={secondary} />;
}
