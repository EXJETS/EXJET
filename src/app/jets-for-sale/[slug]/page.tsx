import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, CheckCircle2, CircleDashed } from "@/components/icons";
import { getSale } from "@/lib/data";
import { categoryName, type CategorySlug } from "@/lib/catalog";
import { money } from "@/lib/format";
import { currentUser } from "@/lib/session";
import { Photo } from "@/components/Photo";
import { SampleBadge } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SALES_FEE } from "@/lib/sales-fee";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = await getSale((await params).slug);
  if (!l || l.status !== "live") return { title: "Listing not found" };
  return { title: `${l.year} ${l.type} for sale`, description: `${l.year} ${l.type} for sale on EXJET. Verified ownership, mandate and maintenance records.`, alternates: { canonical: `/jets-for-sale/${l.slug}` } };
}

export default async function SaleDetail({ params }: { params: Promise<{ slug: string }> }) {
  const l = await getSale((await params).slug);
  if (!l || l.status !== "live") notFound();
  const user = await currentUser();
  const title = `${l.year ?? ""} ${l.type}`.trim();
  const specs: [string, string][] = [
    ["Category", categoryName(l.category)],
    ["Year", l.year ? String(l.year) : "On request"],
    ["Serial number", l.serial ?? "On request"],
    ["Total time", l.total_time_hours != null ? `${l.total_time_hours.toLocaleString()} hours` : "On request"],
    ["Landings", l.landings != null ? l.landings.toLocaleString() : "On request"],
    ["Engine program", l.engine_program ?? "On request"],
    ["Location", l.location ?? "On request"],
  ];

  return (
    <div className="wrap py-8">
      <Link href="/jets-for-sale" className="inline-flex items-center gap-1 text-[14px] font-medium text-graphite hover:text-ink"><ChevronLeft size={16} /> Jets for sale</Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-[23px] lg:text-[28px] font-semibold tracking-[-0.01em]">{title}</h1>
        {l.sample && <SampleBadge />}
      </div>
      <p className="muted mt-1">{categoryName(l.category)}{l.location ? ` · ${l.location}` : ""}</p>
      {l.sample && <div className="mt-4"><Notice tone="warn">This is placeholder data for the test version. It is not a real aircraft offer.</Notice></div>}

      <div className="mt-6 grid gap-2 overflow-hidden rounded-lg lg:grid-cols-[2fr_1fr]">
        <Photo src={l.photos[0]} alt={`${title} exterior`} category={l.category as CategorySlug} label="Exterior" ratio="aspect-[16/10]" />
        <div className="hidden grid-rows-2 gap-2 lg:grid">
          <Photo src={l.photos[1]} alt={`${title} cabin`} label="Cabin" ratio="h-full" />
          <Photo src={l.photos[2]} alt={`${title} cockpit`} label="Cockpit" ratio="h-full" />
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <section>
            <h2 className="h2">Specifications</h2>
            <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {specs.map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-line py-3 text-[15px]"><dt className="muted">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </section>
          {l.inspections.length > 0 && (
            <section>
              <h2 className="h2">Inspections</h2>
              <ul className="mt-4 space-y-2">
                {l.inspections.map((i) => (
                  <li key={i.name} className="flex items-center justify-between rounded-lg bg-mist px-4 py-3 text-[15px]">
                    <span className="flex items-center gap-2">{/complied|current|done|complete/i.test(i.status) ? <CheckCircle2 size={17} className="text-ok" /> : <CircleDashed size={17} />} {i.name}</span>
                    <span className="muted text-[14px]">{i.status}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {l.description && (
            <section>
              <h2 className="h2">About this aircraft</h2>
              <p className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-charcoal">{l.description}</p>
            </section>
          )}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card mb-4 p-5">
            <p className="muted text-[13px]">Asking price</p>
            <p className="text-2xl font-semibold">{l.price_on_request || !l.price_cents ? "Price on request" : money(l.price_cents)}</p>
            <p className="muted mt-2 text-[13px]">Specification sheet, records and photos are shared after a request, subject to the seller&apos;s approval.</p>
            <p className="muted mt-2 text-[13px]">Buyer fee: {SALES_FEE.short}</p>
          </div>
          <InquiryForm service="sales-acquisition" hidden={{ listing: l.slug, aircraft: title, intent: "Buy an aircraft" }} submitLabel="Request details" inboxLabel="sales@exjet.com"
            defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        </aside>
      </div>
    </div>
  );
}
