import Link from "next/link";
import { XBookBox, XFTabs } from "@/components/x/XBookBox";
import { XI } from "@/components/x/icons";
import { SITE_SERVICES, type SiteServiceKey } from "@/lib/site-services";

// Charter first page system (EXJET, Dec 20 2026: "Modernize the whole website
// pages based on private jet charter"). Every inner page builds from these so
// the site reads as one booking app: a navy head band, Michroma titles,
// hairline cards, and a charter search before the footer.

export type Crumb = [string, string?];

/** Navy head band for inner pages. Optional photo card (right on desktop, under the copy on phones). */
export function XHead({ cap, title, intro, crumbs, photo, aside, facts, children, actions }: {
  cap?: React.ReactNode; title: React.ReactNode; intro?: React.ReactNode; crumbs?: Crumb[];
  photo?: { src: string; srcSet?: string; alt: string; position?: string };
  aside?: React.ReactNode; facts?: Fact[];
  children?: React.ReactNode; actions?: React.ReactNode;
}) {
  const side = photo || aside;
  const copy = (
    <div>
      {crumbs && (
        <nav aria-label="Breadcrumb" className="x-crumb">
          {crumbs.map(([l, h], i) => <span key={l}>{i > 0 && <span aria-hidden>/</span>}{h ? <Link href={h}>{l}</Link> : <span aria-current="page">{l}</span>}</span>)}
        </nav>
      )}
      {cap && <div className="x-cap">{cap}</div>}
      <h1>{title}</h1>
      {intro && <p className="x-lede">{intro}</p>}
      {actions && <div className="x-hact">{actions}</div>}
    </div>
  );
  return (
    <div className={`x-mh x-head${side ? " x-hs" : ""}`}>
      <div className={`x-wrap${side ? " x-g" : ""}`}>
        {copy}
        {aside && !photo && <div className="x-hside">{aside}</div>}
        {photo && (
          <div className="x-hph">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.src} srcSet={photo.srcSet} sizes="(min-width:960px) 45vw, 100vw" alt={photo.alt} fetchPriority="high" style={photo.position ? { objectPosition: photo.position } : undefined} />
          </div>
        )}
      </div>
      {facts && <div className="x-wrap x-hkids"><XFacts items={facts} dark /></div>}
      {children && <div className="x-wrap x-hkids">{children}</div>}
    </div>
  );
}

export type Fact = { k: string; v: string };

/** Key facts as a hairline grid: two across on phones, up to four on desktop. */
export function XFacts({ items, dark = false }: { items: Fact[]; dark?: boolean }) {
  return <dl className={`x-fx x-fx${Math.min(items.length, 4)}${dark ? " x-dk" : ""}`}>{items.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl>;
}

/** The request panel used on every service page: what happens on the left, the form on the right. */
export function XRequest({ id = "request", cap, title, lead, points, fine, children }: {
  id?: string; cap?: string; title: string; lead?: React.ReactNode; points?: [string, string, string][]; fine?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <section className="x-sec" id={id}><div className="x-wrap x-mgrid">
      <div>
        {cap && <div className="x-cap x-capd">{cap}</div>}
        <h2 className="x-h2">{title}</h2>
        {lead && <p className="x-shp">{lead}</p>}
        {points && <ul className="x-ul" style={{ marginTop: 20 }}>{points.map(([i, b, t]) => <li key={b}><XI n={i} /><span><b>{b}</b> {t}</span></li>)}</ul>}
        {fine && <p className="x-fine">{fine}</p>}
      </div>
      <div className="x-apply">{children}</div>
    </div></section>
  );
}

/** One desk: the other services, closing every service page. */
export function OneDesk({ exclude, fine }: { exclude: SiteServiceKey | string; fine?: React.ReactNode }) {
  return (
    <section className="x-sec x-mist"><div className="x-wrap">
      <div className="x-sh"><div><div className="x-cap">EXJET</div><h2>One desk for all of it</h2></div></div>
      <ServiceCards exclude={exclude} />
      {fine && <p className="x-fine">{fine}</p>}
    </div></section>
  );
}

/** A section: caption, Michroma title, optional line and an All link. */
export function XSection({ cap, title, intro, href, label = "All", mist = false, id, children }: {
  cap?: string; title: string; intro?: string; href?: string; label?: string; mist?: boolean; id?: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className={`x-sec${mist ? " x-mist" : ""}`}>
      <div className="x-wrap">
        <div className="x-sh">
          <div>{cap && <div className="x-cap">{cap}</div>}<h2>{title}</h2>{intro && <p className="x-shp">{intro}</p>}</div>
          {href && <Link href={href} className="x-lnk">{label}<XI n="cr" style={{ width: 16, height: 16 }} /></Link>}
        </div>
        {children}
      </div>
    </section>
  );
}

const SVC_ICON: Record<string, string> = { charter: "plane", "empty-legs": "tko", membership: "gem", sale: "swap", group: "users", cargo: "box" };

/** The four services as hairline cards. */
export function ServiceCards({ exclude }: { exclude?: SiteServiceKey | string }) {
  const list = SITE_SERVICES.filter((s) => s.key !== exclude);
  return (
    <div className={`x-svc ${list.length >= 4 ? "x-s4" : "x-s3"}`}>
      {list.map((s) => (
        <Link key={s.key} href={s.href} className="x-sv"><span className="x-ic"><XI n={SVC_ICON[s.key] ?? "plane"} /></span><h3>{s.label}</h3><p>{s.line}</p></Link>
      ))}
    </div>
  );
}

/** The charter search before the footer on every content page. */
export function CharterBand({ title = "Where are you flying next?", line = "Any jet. Any airport. One total price." }: { title?: string; line?: string }) {
  return (
    <section className="x-bk x-band" aria-label="Charter a jet">
      <div className="x-wrap">
        <div className="x-cap">Jet charter</div>
        <h2>{title}</h2>
        <p className="x-bl">{line}</p>
        <XFTabs on="book" />
        <XBookBox />
        <div className="x-trust">
          <span><XI n="shield" />Part 135 operators only</span>
          <span><XI n="tix" />Total price, taxes included</span>
          <span className="x-dsk"><XI n="user" />Operator named before you pay</span>
        </div>
      </div>
    </section>
  );
}

/** A navy action band for non charter pages (sales). */
export function XActionBand({ cap, title, line, primary, secondary }: { cap?: string; title: string; line?: string; primary: [string, string]; secondary?: [string, string] }) {
  return (
    <section className="x-sec"><div className="x-wrap">
      <div className="x-act">
        <div>{cap && <div className="x-cap">{cap}</div>}<h2>{title}</h2>{line && <p>{line}</p>}</div>
        <div className="x-actb">
          <Link href={primary[0]} className="x-btn x-lt">{primary[1]}</Link>
          {secondary && <Link href={secondary[0]} className="x-btn x-ol">{secondary[1]}</Link>}
        </div>
      </div>
    </div></section>
  );
}

/** Short FAQ in the x style. */
export function XFaq({ items }: { items: { q: string; a: string }[] }) {
  return <div className="x-faq">{items.map((f) => <details key={f.q}><summary>{f.q}<XI n="cd" className="x-i x-cd" /></summary><p>{f.a}</p></details>)}</div>;
}
