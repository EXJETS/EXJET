import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft, Clock, Ruler, Plane } from "lucide-react";
import { routes, getRoute } from "@/content/routes";
import { CATEGORIES } from "@/lib/catalog";
import { searchHref } from "@/lib/content-helpers";

export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = getRoute((await params).slug);
  if (!r) return {};
  return {
    title: `Private jet ${r.from.city} to ${r.to.city}`,
    description: `Charter a private jet from ${r.from.city} (${r.from.code}) to ${r.to.city} (${r.to.code}). About ${r.flightTime}, ${r.distanceNm.toLocaleString()} nm. Compare aircraft on EXJET.`,
    alternates: { canonical: `/routes/${r.slug}` },
  };
}

function categorySlug(label: string) {
  return CATEGORIES.find((c) => c.name.toLowerCase() === label.toLowerCase() || c.slug === label.toLowerCase())?.slug;
}

export default async function RoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRoute((await params).slug);
  if (!r) notFound();
  const others = routes.filter((x) => x.slug !== r.slug).slice(0, 6);
  return (
    <div className="wrap py-10">
      <Link href="/routes" className="inline-flex items-center gap-1 text-[14px] font-medium text-graphite hover:text-ink"><ChevronLeft size={16} /> Routes</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="eyebrow">Private jet charter</p>
          <h1 className="mt-2 text-[32px] font-semibold leading-tight tracking-[-0.02em] md:text-[44px]">{r.from.city} to {r.to.city}</h1>
          <p className="muted mt-2 text-[15px]">{r.from.airport} ({r.from.code}) to {r.to.airport} ({r.to.code})</p>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-charcoal">{r.blurb}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-mist p-4"><Ruler size={18} /><p className="mt-2 text-xl font-semibold">{r.distanceNm.toLocaleString()} nm</p><p className="muted text-[13px]">Approximate distance</p></div>
            <div className="rounded-2xl bg-mist p-4"><Clock size={18} /><p className="mt-2 text-xl font-semibold">{r.flightTime}</p><p className="muted text-[13px]">Typical in a super midsize</p></div>
            <div className="rounded-2xl bg-mist p-4"><Plane size={18} /><p className="mt-2 text-xl font-semibold">{r.typicalCategories.length}</p><p className="muted text-[13px]">Categories that fit</p></div>
          </div>
          <h2 className="h2 mt-12">Aircraft that fit this trip</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {r.typicalCategories.map((c) => {
              const slug = categorySlug(c);
              return slug ? <Link key={c} href={`/categories/${slug}`} className="chip">{c}</Link> : <span key={c} className="chip">{c}</span>;
            })}
          </div>
          <p className="muted mt-6 text-[13px]">Flight times are typical estimates and change with winds, aircraft and routing. The operator confirms the schedule in your quote.</p>
        </div>
        <aside className="card self-start p-6 lg:sticky lg:top-24">
          <p className="text-lg font-semibold">Fly {r.from.code} to {r.to.code}</p>
          <p className="muted mt-1 text-[14px]">Pick a date and passengers, then compare aircraft and request quotes.</p>
          <Link href={searchHref(r.from.code, r.to.code)} className="btn-primary mt-5 w-full">Search this route <ArrowRight size={16} /></Link>
          <Link href={searchHref(r.to.code, r.from.code)} className="btn-secondary mt-3 w-full">Search the return</Link>
        </aside>
      </div>
      <h2 className="h3 mt-16">More routes</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((o) => (
          <Link key={o.slug} href={`/routes/${o.slug}`} className="flex items-center justify-between rounded-xl px-4 py-3 ring-1 ring-platinum hover:ring-ink">
            <span className="font-medium">{o.from.city} to {o.to.city}</span><span className="muted text-[13px]">{o.from.code} to {o.to.code}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
