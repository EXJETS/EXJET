import { MemberBand, XHead, XSection } from "@/components/x/page";
import { typeByName } from "@/content/aircraft-types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/catalog";
import { listAircraft } from "@/lib/data";
import { AircraftCard } from "@/components/AircraftCard";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { RangeMap } from "@/components/x/RangeMap";
import { rangeForCategory } from "@/lib/range-load";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCategory((await params).slug);
  if (!c) return {};
  return {
    title: `${c.name} jet charter`,
    description: `Charter a ${c.short.toLowerCase()}: ${c.seats}, ${c.range.toLowerCase()}. Compare ${c.types.slice(0, 3).join(", ")} and more on EXJET.`,
    alternates: { canonical: `/categories/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCategory((await params).slug);
  if (!c) notFound();
  const aircraft = await listAircraft({ category: c.slug });
  const others = CATEGORIES.filter((x) => x.slug !== c.slug);
  const pool = rangeForCategory(c.slug).sort((a, b) => a.rangeNm - b.rangeNm);
  // Four rings spread across the class, shortest to longest.
  const pick = pool.length <= 4 ? pool.map((r) => r.id) : [0, 1, 2, 3].map((k) => pool[Math.round((k * (pool.length - 1)) / 3)].id);

  return (
    <>
      <JsonLd data={breadcrumbs([["Charter categories", "/fleet"], [`${c.name} jets`, `/categories/${c.slug}`]])} />
      {/* Layout pass, Dec 22 2026: same head and section template as every other page. */}
      <XHead
        crumbs={[["Charter categories", "/fleet"], [`${c.name} jets`]]}
        cap="Charter category"
        title={`${c.name} jets`}
        intro={`${c.bestFor}.`}
        facts={[{ k: "Seats", v: c.seats }, { k: "Range", v: c.range }, { k: "Types", v: String(c.types.length) }]}
        actions={<><Link href={`/book?category=${c.slug}`} className="x-btn x-lt">Charter a {c.name.toLowerCase()} jet</Link><Link href={`/search?category=${c.slug}`} className="x-btn x-ol">Search this class</Link></>}
      />

      <XSection cap="Aircraft" title="Types in this category">
        <div className="x-chips">
          {c.types.map((t) => { const ty = typeByName(t); return ty ? <Link key={t} href={`/aircraft/${ty.slug}`} className="chip">{t}</Link> : <span key={t} className="chip">{t}</span>; })}
        </div>
      </XSection>

      <XSection cap="Range" title={`How far ${c.name.toLowerCase()} jets fly`} intro="Pick the airport, passengers and bags, then any type in the class." id="range">
        <RangeMap pool={pool.map((r) => r.id)} initial={pick} />
      </XSection>

      {aircraft.length > 0 && (
        <XSection cap="Available" title="Listed aircraft">
          <div className="x-cards">
            {aircraft.map((a) => <AircraftCard key={a.id} a={a} />)}
          </div>
        </XSection>
      )}

      <XSection cap="Compare" title="Other categories" href="/fleet" label="The fleet">
        <div className="x-cards">
          {others.map((o) => (
            <Link key={o.slug} href={`/categories/${o.slug}`} className="x-card">
              <h3>{o.name}</h3>
              <p>{o.seats}</p>
            </Link>
          ))}
        </div>
      </XSection>
      <MemberBand />
    </>
  );
}
