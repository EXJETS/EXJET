import Link from "next/link";
import { Jet } from "@/components/e/Jet";
import { CATEGORIES } from "@/lib/catalog";
import { CLASS_SPECS, usd } from "@/lib/pricing";
import { routes } from "@/content/routes";
import { fromPrice, className } from "@/lib/destinations";
import { articles, HIDDEN_ARTICLE_SLUGS } from "@/content/articles";
import { SAVINGS, saved, breakEvenHours } from "@/lib/member-savings";
import { ANNUAL_FEE, MID_FEE, MID_TOTAL, MID_YEARS, TERM_FEE, TERM_TOTAL, TERM_YEARS } from "@/lib/membership";
import { XI } from "@/components/x/icons";
import { XCONC } from "@/components/x/nav";
import { FLEET } from "@/components/x/cards";
import { SITE_SERVICES, CONCIERGE_SHOWN } from "@/lib/site-services";

// Home sections of the Dec 24 2026 rebuild ("Fix the graphic design and wireframe from scratch").
// Order: search, proof, membership, concierge, one ways, aircraft, aircraft sales, routes, reading.
// Dec 25 2026: search, proof, the four services, membership, one ways, aircraft, aircraft sales, routes, reading.

const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const iata = (c: string) => (c.length === 4 && c.startsWith("K") ? c.slice(1) : c);

export function SecHead({ cap, title, intro, href, label = "View all" }: { cap: string; title: string; intro?: string; href?: string; label?: string }) {
  return (
    <div className="e-sh">
      <div><div className="e-cap">{cap}</div><h2>{title}</h2>{intro && <p>{intro}</p>}</div>
      {href && <Link href={href} className="e-lnk">{label}<XI n="cr" style={{ width: 16, height: 16 }} /></Link>}
    </div>
  );
}

export function More({ href, label }: { href: string; label: string }) {
  return <div className="e-more"><Link href={href} className="e-lnk">{label}<XI n="cr" style={{ width: 16, height: 16 }} /></Link></div>;
}

export function Proof() {
  const P: [string, string][] = [["285", "ARGUS rated operators"], ["2,600+", "jets in the network"], ["Part 135", "certificated operators only"], CONCIERGE_SHOWN ? ["1 request", "jet, hotel, car and driver"] : [usd0(ANNUAL_FEE), "membership, a year"]];
  return <div className="e-wrap"><div className="e-proof">{P.map(([b, s]) => <div key={s}><b>{b}</b><span>{s}</span></div>)}</div></div>;
}

const SVC4: Record<string, [string, string, string]> = {
  charter: ["plane", "/#quote", "Request a quote"],
  "empty-legs": ["tko", "/empty-legs", "See one ways"],
  membership: ["gem", "/membership", "See the plans"],
  sale: ["swap", "/jets-for-sale", "Buy or sell"],
  chauffeur: ["car", "/services#chauffeur", "How it works"],
  door: ["pin", "/services#door-to-door", "How it works"],
};
/** The services (Dec 30 2026), one tile each, three across on desktop and two on tablet. */
export function FourServices() {
  const list = SITE_SERVICES.filter((s) => s.key in SVC4);
  const short: Record<string, string> = { membership: `Wholesale operator rates, every confirmed one way and up to $5,000 a year of damage cover. From ${usd0(TERM_FEE)} a year.` };
  return (
    <section className="e-sec e-svc4s" aria-label="Services"><div className="e-wrap">
      <div className="e-svc4">
        {list.map((s) => {
          const [icon, href, cta] = SVC4[s.key];
          return (
            <Link key={s.key} href={href} className="e-s4">
              <span className="e-ic"><XI n={icon} /></span>
              <h3>{s.label}</h3>
              <p>{short[s.key] ?? s.line}</p>
              <span className="e-lnk">{cta}<XI n="cr" style={{ width: 16, height: 16 }} /></span>
            </Link>
          );
        })}
      </div>
    </div></section>
  );
}

export function MemberSplit() {
  const top = saved(100, SAVINGS.wholesaleLow);
  return (
    <section className="e-sec"><div className="e-wrap e-split">
      <Jet src="/images/bombardier-challenger-3500-water.webp" alt="Bombardier Challenger 3500 over open water" />
      <div>
        <div className="e-cap">Membership</div>
        <h2>Fly at wholesale operator rates.</h2>
        <p className="e-lead">Members pay operators directly at wholesale rates, see every confirmed one way first, get on and off market aircraft intelligence, and have up to $5,000 a year of incidental damage covered.</p>
        <div className="e-plans">
          <div className="e-plan"><div><b>{usd0(ANNUAL_FEE)}</b><span>A year, paid at signing</span></div><em>1 year</em></div>
          <div className="e-plan"><div><b>{usd0(MID_FEE)} a year</b><span>Paid as {usd0(MID_TOTAL)} at signing</span></div><em>{MID_YEARS} years</em></div>
          <div className="e-plan"><div><b>{usd0(TERM_FEE)} a year</b><span>Paid as {usd0(TERM_TOTAL)} at signing</span></div><em>{TERM_YEARS} years</em></div>
        </div>
        <div className="e-save"><b>Save up to {usd0(top)} on 100 hours.</b><span>{SAVINGS.aircraft}, member against a {usd0(SAVINGS.jetCard)} an hour jet card. Break even after {(breakEvenHours(SAVINGS.wholesaleLow) ?? 0).toFixed(1)} to {(breakEvenHours(SAVINGS.wholesaleHigh) ?? 0).toFixed(1)} hours.</span></div>
        <div className="e-acts"><Link href="/membership#apply" className="e-btn">Apply for membership</Link><Link href="/membership#savings" className="e-lnk">See the savings<XI n="cr" style={{ width: 16, height: 16 }} /></Link></div>
      </div>
    </div></section>
  );
}

export function ConciergeBlock() {
  const [b, ...rest] = XCONC;
  return (
    <section className="e-sec"><div className="e-wrap">
      <SecHead cap="Concierge" title="Everything around the flight." intro="One desk arranges the jet, the hotel, the rental car and the driver. Ask for one, or the whole trip." href="/concierge" label="Concierge" />
      <div className="e-conc">
        <Link href={b.href} className="e-bun">
          <div className="e-bt"><span className="e-ic"><XI n={b.icon} /></span><h3>Trip bundle</h3><p>{b.line}</p><span className="e-lnk e-wh">Build a bundle<XI n="cr" style={{ width: 16, height: 16 }} /></span></div>
          <div className="e-bimg"><img src="/images/gulfstream-g700-water.webp" alt="" loading="lazy" /></div>
        </Link>
        <div className="e-rows">
          {rest.map((c) => (
            <Link key={c.href} href={c.href} className="e-row1"><span className="e-ic"><XI n={c.icon} /></span><span className="e-tx"><b>{c.label}</b><span className="e-sub">{c.line}</span></span><XI n="cr" /></Link>
          ))}
        </div>
      </div>
    </div></section>
  );
}

export function ClassCards() {
  return (
    <div className="e-cls">
      {FLEET.map((slug) => {
        const cat = CATEGORIES.find((k) => k.slug === slug)!;
        const s = CLASS_SPECS[slug];
        return (
          <Link key={slug} href={`/categories/${slug}`} className="e-cl">
            <Jet src={s.photo ?? "/images/cessna-citation-xls-mountains.webp"} alt={`${cat.short}, ${cat.types[0]}`} round={false} />
            <div className="e-bd"><h3>{cat.short}</h3><span>{s.maxSeats} seats · {s.rangeNm.toLocaleString("en-US")} nm</span><b>{s.ratePerHour ? `From ${usd(s.ratePerHour)} an hour` : "Priced per trip"}</b></div>
          </Link>
        );
      })}
    </div>
  );
}

export function SalesBand() {
  return (
    <section className="e-band">
      <Jet src="/images/gulfstream-g550-hills.webp" alt="Gulfstream G550 over green hills" />
      <div className="e-bt">
        <div className="e-cap">Aircraft sales and acquisitions</div>
        <h2>Buy or sell, on and off market.</h2>
        <p>Private searches and private sales of approved types. $150,000 or 2%, whichever is greater.</p>
        <div className="e-acts"><Link href="/jets-for-sale/acquisitions" className="e-btn e-lt">Start a buyer brief</Link><Link href="/jets-for-sale/sell" className="e-btn e-gh">Sell your aircraft</Link></div>
      </div>
    </section>
  );
}

export function RouteList({ n = 6 }: { n?: number }) {
  const dallas = routes.filter((r) => /dallas/i.test(r.from.city));
  const list = (dallas.length >= 3 ? dallas : routes).slice(0, n);
  return (
    <div className="e-routes">
      {list.map((r) => {
        const p = fromPrice(r.from.code, r.to.code);
        return (
          <Link key={r.slug} href={`/routes/${r.slug}`} className="e-rt">
            <span><b>{r.from.city} → {r.to.city}</b><span>{iata(r.from.code)} to {iata(r.to.code)} · {r.flightTime.replace(/^about /, "")}{p.total ? ` · ${className(p.cls)}` : ""}</span></span>
            <em>{p.total ? `from ${usd(p.total)}` : "Quote"}</em>
          </Link>
        );
      })}
    </div>
  );
}

const ART_PHOTO: Record<string, string> = {
  Costs: "gulfstream-g700-water", Membership: "bombardier-challenger-3500-water", Guides: "cessna-citation-xls-mountains",
  Aircraft: "dassault-falcon-2000-mountains", Destinations: "gulfstream-g450-coast", Safety: "bombardier-challenger-3500-water", Industry: "gulfstream-g550-hills", Ownership: "gulfstream-g550-hills",
};
export function Reading() {
  const want = ["private-jet-charter-cost-per-hour", "is-a-private-jet-membership-worth-it", "confirmed-one-ways-vs-empty-legs"];
  const hidden = new Set<string>(HIDDEN_ARTICLE_SLUGS as readonly string[]);
  const list = want.map((s) => articles.find((a) => a.slug === s)).filter((a): a is NonNullable<typeof a> => !!a && !hidden.has(a.slug));
  return (
    <div className="e-arts">
      {list.map((a) => (
        <Link key={a.slug} href={`/insights/${a.slug}`} className="e-art">
          <Jet src={`/images/${ART_PHOTO[a.category] ?? "gulfstream-g450-coast"}.webp`} alt="" />
          <div><div className="e-cap">{a.category}</div><h3>{a.title}</h3></div>
        </Link>
      ))}
    </div>
  );
}
