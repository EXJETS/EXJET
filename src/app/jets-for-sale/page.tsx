import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ShieldCheck, FileText, ClipboardCheck, Lock, CircleCheck } from "lucide-react";
import { OFF_MARKET, SOLD } from "@/content/sales-record";
import { listSales } from "@/lib/data";
import { categoryName } from "@/lib/catalog";
import { money } from "@/lib/format";
import { PageHead } from "@/components/Section";
import { Photo } from "@/components/Photo";
import { SampleBadge } from "@/components/Badges";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Jets for sale",
  description: "Business jets for sale through EXJET, including off market aircraft for qualified buyers. Marketplace listings are checked for ownership, mandate and records.",
  alternates: { canonical: "/jets-for-sale" },
};

export default async function JetsForSalePage() {
  const listings = await listSales("live");
  return (
    <>
      <PageHead eyebrow="Aircraft sales" title="Jets for sale" intro="Verified ownership and records on every listing.">
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/jets-for-sale/list" className="btn-light btn-lg"><Plus size={16} /> List your aircraft</Link>
          <Link href="/contact" className="btn-outline-light btn-lg">Start an acquisition search</Link>
        </div>
      </PageHead>

      <div className="wrap py-10">
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            [ShieldCheck, "Ownership verified", "Registration and title checked"],
            [FileText, "Mandate on file", "Seller is the owner or holds a mandate"],
            [ClipboardCheck, "Records reviewed", "Times, inspections and programs"],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof ShieldCheck;
            return (
              <div key={t as string} className="flex items-center gap-3 rounded-lg bg-mist p-4">
                <I size={16} />
                <div><p className="text-[14px] font-semibold">{t as string}</p><p className="muted text-[13px]">{d as string}</p></div>
              </div>
            );
          })}
        </div>

        {OFF_MARKET.length > 0 && (
          <section className="mb-10" aria-labelledby="off-market">
            <h2 id="off-market" className="eyebrow">Off market</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {OFF_MARKET.map((a) => (
                <div key={a.type + a.year} className="card flex flex-col p-6">
                  <Lock size={18} className="text-navy" aria-hidden />
                  <h3 className="mt-4 text-[18px] font-semibold">{a.year} {a.type}</h3>
                  <p className="muted mt-1 text-[14px]">{categoryName(a.category)} · Not publicly marketed</p>
                  <p className="mt-3 flex-1 text-[14px] text-charcoal">Specifications, records and price to qualified buyers under NDA.</p>
                  <Link href="/contact" className="btn-secondary mt-5">Request details</Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {SOLD.length > 0 && (
          <section className="mb-10" aria-labelledby="sold">
            <h2 id="sold" className="eyebrow">Recently sold by EXJET</h2>
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              {SOLD.map((a) => (
                <article key={a.type + a.year} className="card p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[18px] font-semibold">{a.year} {a.type}</h3>
                      <p className="muted mt-1 text-[14px]">{categoryName(a.category)}{a.tail ? ` · ${a.tail}` : ""}{a.serial ? ` · S/N ${a.serial}` : ""}</p>
                    </div>
                    <span className="chip shrink-0"><CircleCheck size={15} className="text-navy" aria-hidden /> Sold{a.soldUsd ? ` · ${money(a.soldUsd * 100)}` : ""}</span>
                  </div>
                  {a.specs && (
                    <dl className="mt-5 grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
                      {a.specs.map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-3 border-b border-platinum py-1.5 sm:block sm:border-0 sm:py-0">
                          <dt className="muted">{k}</dt><dd className="font-medium text-charcoal">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {a.equipment && <p className="muted mt-4 text-[13px]">{a.equipment.join(" · ")}</p>}
                  <p className="muted mt-4 text-[12px]">Specifications as listed at the time of sale.</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <h2 className="eyebrow mb-3">Marketplace listings</h2>
        {listings.length === 0 ? (
          <p className="muted">No live listings right now.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <Link key={l.id} href={`/jets-for-sale/${l.slug}`} className="group block">
                <div className="relative overflow-hidden rounded-lg ring-1 ring-platinum">
                  <Photo src={l.photos[0]} alt={`${l.year ?? ""} ${l.type}`} label="Exterior" ratio="aspect-[16/10]" />
                  {l.sample && <div className="absolute left-3 top-3"><SampleBadge /></div>}
                </div>
                <div className="mt-3 space-y-1">
                  <h2 className="text-[16px] font-semibold">{l.year} {l.type}</h2>
                  <p className="muted text-[14px]">{categoryName(l.category)}{l.location ? ` · ${l.location}` : ""}</p>
                  <p className="text-[13px] text-charcoal">
                    {l.total_time_hours != null ? `${l.total_time_hours.toLocaleString()} hrs TT` : ""}
                    {l.landings != null ? ` · ${l.landings.toLocaleString()} landings` : ""}
                  </p>
                  <p className="pt-1 text-[15px] font-semibold">{l.price_on_request || !l.price_cents ? "Price on request" : money(l.price_cents)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </>
  );
}
