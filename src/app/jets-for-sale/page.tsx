import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ShieldCheck, FileText, ClipboardCheck } from "lucide-react";
import { listSales } from "@/lib/data";
import { categoryName } from "@/lib/catalog";
import { money } from "@/lib/format";
import { PageHead } from "@/components/Section";
import { Photo } from "@/components/Photo";
import { SampleBadge } from "@/components/Badges";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Jets for sale",
  description: "Verified business jets for sale. Every listing on EXJET is checked for proof of ownership, a sales mandate and maintenance records before it goes live.",
  alternates: { canonical: "/jets-for-sale" },
};

export default async function JetsForSalePage() {
  const listings = await listSales("live");
  return (
    <>
      <PageHead eyebrow="Aircraft sales" title="Jets for sale" intro="Approved types only. Each listing is checked for proof of ownership, a signed mandate and maintenance records before it goes live.">
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/jets-for-sale/list" className="btn-primary"><Plus size={16} /> List your aircraft</Link>
          <Link href="/services/sales-acquisition" className="btn-secondary">Start an acquisition search</Link>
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
              <div key={t as string} className="flex items-center gap-3 rounded-2xl bg-mist p-4">
                <I size={22} strokeWidth={1.6} />
                <div><p className="text-[14px] font-semibold">{t as string}</p><p className="muted text-[13px]">{d as string}</p></div>
              </div>
            );
          })}
        </div>

        {listings.length === 0 ? (
          <p className="muted">No live listings right now.</p>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <Link key={l.id} href={`/jets-for-sale/${l.slug}`} className="group block">
                <div className="relative overflow-hidden rounded-2xl ring-1 ring-platinum">
                  <Photo src={l.photos[0]} alt={`${l.year ?? ""} ${l.type}`} label="Exterior" />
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
