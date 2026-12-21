import { typeByName } from "@/content/aircraft-types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Gauge, Clock } from "@/components/icons";
import { CabinSeat } from "@/components/icons";
import { CATEGORIES, getCategory } from "@/lib/catalog";
import { listAircraft } from "@/lib/data";
import { AircraftCard } from "@/components/AircraftCard";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";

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

  return (
    <>
      <JsonLd data={breadcrumbs([["Charter categories", "/search"], [`${c.name} jets`, `/categories/${c.slug}`]])} />
      <div className="border-b border-line bg-mist/60">
        <div className="wrap py-12 lg:py-16">
          <Link href="/search" className="eyebrow hover:text-ink">Charter categories</Link>
          <h1 className="mt-2 text-[24px] lg:text-[31px] font-semibold tracking-[-0.01em]">{c.name} jets</h1>
          <p className="muted mt-3 max-w-2xl text-[17px]">{c.bestFor}.</p>
          <div className="mt-6 flex flex-wrap gap-3 text-[14px]">
            <span className="chip"><CabinSeat size={15} /> {c.seats}</span>
            <span className="chip"><Gauge size={15} /> {c.range}</span>
            <span className="chip"><Clock size={15} /> {c.bestFor}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/search?category=${c.slug}`} className="btn-primary">Search {c.name.toLowerCase()} jets <ArrowRight size={16} /></Link>
            <Link href={`/book?category=${c.slug}`} className="btn-secondary">Book this class</Link>
          </div>
        </div>
      </div>

      <div className="wrap py-12">
        <h2 className="h2">Types in this category</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {c.types.map((t) => { const ty = typeByName(t); return ty ? <Link key={t} href={`/aircraft/${ty.slug}`} className="chip">{t}</Link> : <span key={t} className="chip">{t}</span>; })}
        </div>

        <h2 className="h2 mt-12">Available in the marketplace</h2>
        {aircraft.length === 0 ? (
          <p className="muted mt-3">No aircraft listed in this category yet. <Link href={`/book?category=${c.slug}`} className="underline">Request a quote</Link> and we will source one.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {aircraft.map((a) => <AircraftCard key={a.id} a={a} />)}
          </div>
        )}

        <h2 className="h2 mt-16">Other categories</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((o) => (
            <Link key={o.slug} href={`/categories/${o.slug}`} className="card p-4 transition hover:ring-ink">
              <p className="font-semibold">{o.name}</p>
              <p className="muted text-[13px]">{o.seats}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
