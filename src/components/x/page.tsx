import Link from "next/link";
import { XBookBox } from "@/components/x/XBookBox";
import { XSvcTabs } from "@/components/x/SvcTabs";
import { XI } from "@/components/x/icons";
import { SITE_SERVICES, type SiteServiceKey } from "@/lib/site-services";
import { MEMBERS_PAY_DIRECT, POINT_TO_POINT, POINT_TO_POINT_SHORT, SAVINGS, breakEvenHours, jetCardCost, memberCost, saved, usd0 } from "@/lib/member-savings";
import { SavingsCalc } from "@/components/x/SavingsCalc";
import { NETWORK_FINE, NETWORK_LINE, OPERATOR_NETWORK } from "@/lib/operator-network";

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


/** EXJET Membership (Dec 21 2026: "Focus heavily on Exjet membership"). The navy member
 *  band that sits on every page: home, service pages and content pages. */
export const MEMBER_BENEFITS: [string, string, string][] = [
  ["tix", "Wholesale operator rates", "Every trip priced at the operator rate."],
  ["tko", "Confirmed one ways", "Member access to every one way."],
  ["shield", "Rated operators", "285 ARGUS rated operators, 2,600+ jets."],
];
export function MemberCardArt({ since = "2027" }: { since?: string }) {
  return (
    <div className="x-mcard" aria-hidden>
      <div className="x-top"><XI n="wm" className="x-wm" style={{ color: "#C7CCD2" }} /><span className="x-cap" style={{ fontSize: 7.5, color: "#9BA6B3" }}>Member</span></div>
      <div className="x-chip" />
      <div className="x-bt"><span className="x-nm">EXJET MEMBER</span><span className="x-cap" style={{ fontSize: 7.5, color: "#9BA6B3" }}>Since {since}</span></div>
    </div>
  );
}
// Layout pass (Dec 22 2026, "detailed but not overwhelming"): the full band
// with figures and benefits shows once, on the home page. Every other page
// closes with the compact band: title, one line, two actions.
export function MemberBand({ title = `Save up to ${usd0(saved(100, SAVINGS.wholesaleLow))} on 100 hours.`, cap = "EXJET Membership", full = false }: { title?: string; cap?: string; full?: boolean }) {
  return (
    <section className="x-sec" aria-label="EXJET Membership"><div className="x-wrap">
      <div className={`x-mband${full ? "" : " x-mb-c"}`}>
        <div className="x-mb-copy">
          <div className="x-cap">{cap}</div>
          <h2>{title}</h2>
          <p className="x-mb-price">{SAVINGS.aircraft} at wholesale operator rates plus the <span className="x-num">{usd0(SAVINGS.fee)}</span> membership, against a {usd0(SAVINGS.jetCard)} an hour jet card.</p>
          {full && <><div className="x-mb-stats">
            {[50, 100].map((h) => <div key={h}><span className="x-num">{usd0(saved(h, SAVINGS.wholesaleLow))}</span><span>saved over {h} hours</span></div>)}
            <div><span className="x-num">{Math.ceil(breakEvenHours(SAVINGS.wholesaleLow)!)} to {Math.ceil(breakEvenHours(SAVINGS.wholesaleHigh)!)} h</span><span>to pay back the fee</span></div>
          </div>
          <ul className="x-mb-list">
            {MEMBER_BENEFITS.map(([i, t, d]) => <li key={t}><XI n={i} /><span><b>{t}.</b> {d}</span></li>)}
          </ul></>}
          <div className="x-actb">
            <Link href="/membership#apply" className="x-btn x-lt">Apply for membership</Link>
            <Link href="/membership#savings" className="x-btn x-ol">See your savings</Link>
          </div>
          {/* Dec 21 2026: "Need Exjet heavily focused on the membership but we do offer on demand charters". */}
          {full && <p className="x-mb-od">Not a member? <Link href="/#quote">Book on demand</Link>. Any jet, quoted per trip by Part 135 operators.</p>}
        </div>
        <div className="x-mb-card x-dsk"><MemberCardArt /></div>
      </div>
    </div></section>
  );
}


/** Membership savings against a jet card (Dec 21 2026: "Focus heavily on savings with the membership"). */
export function SavingsTable() {
  return (
    <div className="x-tw">
      <table className="x-cmp x-savt">
        <thead><tr><th scope="col">Hours</th><th scope="col">Jet card</th><th scope="col">Member at {usd0(SAVINGS.wholesaleLow)}</th><th scope="col">Member at {usd0(SAVINGS.wholesaleHigh)}</th><th scope="col" className="x-me">You save</th></tr></thead>
        <tbody>{SAVINGS.hours.map((h) => (
          <tr key={h}><td className="x-num" data-label="Hours">{h} hours</td><td className="x-num" data-label="Jet card">{usd0(jetCardCost(h))}</td><td className="x-num" data-label={`Member at ${usd0(SAVINGS.wholesaleLow)}`}>{usd0(memberCost(h, SAVINGS.wholesaleLow))}</td><td className="x-num" data-label={`Member at ${usd0(SAVINGS.wholesaleHigh)}`}>{usd0(memberCost(h, SAVINGS.wholesaleHigh))}</td>
            <td className="x-me x-num" data-label="You save">{usd0(saved(h, SAVINGS.wholesaleHigh))} to {usd0(saved(h, SAVINGS.wholesaleLow))}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}
export const SAVINGS_FINE = `What EXJET saw on the charter market over the past year, not a quote: ${SAVINGS.aircraft}, wholesale operator rates of ${usd0(SAVINGS.wholesaleLow)} to ${usd0(SAVINGS.wholesaleHigh)} an hour plus the ${usd0(SAVINGS.fee)} membership, against a jet card at ${usd0(SAVINGS.jetCard)} an hour. Rates vary by aircraft, route and date; your quote names the actual rate. Hourly rates are subject to the 7.5% federal excise tax (FET) on U.S. flights. Compare like for like: both sides should include FET, fuel and positioning. ${POINT_TO_POINT} ${MEMBERS_PAY_DIRECT}`;
const be3 = (rate: number) => breakEvenHours(rate, SAVINGS.jetCard, SAVINGS.fee3)!.toFixed(1);
export function MemberSavings({ id = "savings", mist = false }: { id?: string; mist?: boolean }) {
  const lo = Math.ceil(breakEvenHours(SAVINGS.wholesaleLow)!), hi = Math.ceil(breakEvenHours(SAVINGS.wholesaleHigh)!);
  return (
    <XSection id={id} mist={mist} cap="Savings" title={`Save up to ${usd0(saved(100, SAVINGS.wholesaleLow))} on 100 hours.`}
      intro={`${SAVINGS.aircraft}, member against a ${usd0(SAVINGS.jetCard)} an hour jet card. The 1 year membership pays for itself after ${lo} to ${hi} flight hours. On the 3 year plan, at ${usd0(SAVINGS.fee3)} a year paid as ${usd0(SAVINGS.fee3 * 3)} at signing, it takes ${be3(SAVINGS.wholesaleLow)} to ${be3(SAVINGS.wholesaleHigh)} hours a year.`}>
      <div className="x-savs">
        {SAVINGS.hours.map((h) => (
          <div key={h} className="x-savc"><span className="x-sav-k">{h} hours</span><span className="x-num x-savn">{usd0(saved(h, SAVINGS.wholesaleLow))}</span><span className="x-sav-k">saved, from {usd0(saved(h, SAVINGS.wholesaleHigh))}</span></div>
        ))}
      </div>
      <SavingsTable />
      <div className="x-savbox"><div className="x-cap" style={{ color: "var(--ink2)" }}>Your savings</div><SavingsCalc /></div>
      <p className="x-note">{SAVINGS_FINE}</p>
    </XSection>
  );
}

/** Operator network proof (Dec 21 2026). Rated figures only; EXJET does not own or operate the jets. */
export function OperatorProof({ id = "operators", mist = false }: { id?: string; mist?: boolean }) {
  const items = [
    { figure: OPERATOR_NETWORK.ratedLabel, label: "ARGUS rated U.S. operators" },
    { figure: OPERATOR_NETWORK.usJetsLabel, label: "Approved type jets" },
    { figure: "Gold+", label: "ARGUS rating of every operator counted" },
    { figure: "Part 135", label: "Every U.S. charter flight" },
  ];
  return (
    <XSection id={id} mist={mist} cap="Operator network" title={`${OPERATOR_NETWORK.ratedLabel} ARGUS rated operators. ${OPERATOR_NETWORK.usJetsLabel} jets.`} intro={NETWORK_LINE}>
      <div className="x-led">{items.map((x) => <div key={x.label}><b className="x-num">{x.figure}</b><span>{x.label}</span></div>)}</div>
      <p className="x-note">{NETWORK_FINE}</p>
    </XSection>
  );
}

/** One desk: the other services, closing every service page. */
export function OneDesk({ exclude, fine }: { exclude: SiteServiceKey | string; fine?: React.ReactNode }) {
  return (
    <>
    {exclude !== "membership" && <MemberBand />}
    <section className="x-sec x-mist"><div className="x-wrap">
      <div className="x-sh"><div><div className="x-cap">EXJET</div><h2>One desk for all of it</h2></div></div>
      <ServiceCards exclude={exclude} />
      {fine && <p className="x-fine">{fine}</p>}
    </div></section>
    </>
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

const SVC_ICON: Record<string, string> = { charter: "plane", "empty-legs": "tko", membership: "gem", concierge: "bed", bundle: "bell", sale: "swap", group: "users", cargo: "box" };

/** The services as hairline cards. */
export function ServiceCards({ exclude }: { exclude?: SiteServiceKey | string }) {
  const list = SITE_SERVICES.filter((s) => s.key !== exclude);
  return (
    <div className={`x-svc ${list.length >= 6 ? "x-s6" : list.length === 5 ? "x-s5" : list.length === 4 ? "x-s4" : "x-s3"}`}>
      {list.map((s) => (
        <Link key={s.key} href={s.href} className="x-sv"><span className="x-ic"><XI n={SVC_ICON[s.key] ?? "plane"} /></span><h3>{s.label}</h3><p>{s.line}</p></Link>
      ))}
    </div>
  );
}

/** The charter search before the footer on every content page. */
export function CharterBand({ title = "Where are you flying next?", line = "Any jet. Any airport. One total price." }: { title?: string; line?: string }) {
  return (
    <>
    <MemberBand />
    <section className="x-bk x-band" aria-label="Charter a jet">
      <div className="x-wrap">
        <div className="x-cap">Jet charter</div>
        <h2>{title}</h2>
        <p className="x-bl">{line}</p>
        <XSvcTabs on="jets" />
        <XBookBox />
        <div className="x-trust">
          <span><XI n="shield" />Part 135 operators only</span>
          <span><XI n="tix" />{POINT_TO_POINT_SHORT}</span>
          <span className="x-dsk"><XI n="user" />Operator named before you pay</span>
        </div>
      </div>
    </section>
    </>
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
