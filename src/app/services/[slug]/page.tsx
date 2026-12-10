import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ArrowRight } from "lucide-react";
import { SERVICES, getService, inboxAddress } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SERVICE_ICONS } from "@/lib/content-helpers";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return { title: s.name, description: `${s.tagline} ${s.summary}`.slice(0, 160), alternates: { canonical: `/services/${s.slug}` } };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const user = await currentUser();
  const Icon = SERVICE_ICONS[s.slug];
  const others = SERVICES.filter((x) => x.slug !== s.slug).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.summary,
    provider: { "@type": "Organization", name: "EXJET" }, areaServed: "Worldwide",
  };

  return (
    <>
      <div className="border-b border-platinum bg-mist/60">
        <div className="wrap grid gap-8 py-12 md:grid-cols-[1.2fr_1fr] md:py-16">
          <div>
            <Link href="/services" className="eyebrow hover:text-ink">Services</Link>
            <div className="mt-4 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-white ring-1 ring-platinum"><Icon size={24} strokeWidth={1.6} /></span>
              <h1 className="text-[34px] font-semibold tracking-[-0.02em] md:text-[44px]">{s.name}</h1>
            </div>
            <p className="mt-4 text-xl leading-snug text-charcoal">{s.tagline}</p>
            <p className="muted mt-3 max-w-xl text-[16px] leading-relaxed">{s.summary}</p>
          </div>
          <ul className="space-y-3 self-center">
            {s.points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px]"><Check size={18} className="mt-0.5 shrink-0" /> {p}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div>
          {s.slug === "charter" ? (
            <div className="card p-6 sm:p-8">
              <h2 className="h2">Search the marketplace</h2>
              <p className="muted mt-2 text-[16px]">Charter is booked through the marketplace. Pick your route, dates and passengers, browse aircraft, and request quotes from certificated operators.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/search" className="btn-primary">Search jets <ArrowRight size={16} /></Link>
                <Link href="/how-it-works" className="btn-secondary">How booking works</Link>
              </div>
            </div>
          ) : (
            <>
              <h2 className="h2">Send a request</h2>
              <p className="muted mb-5 mt-2 text-[15px]">Your request goes to {inboxAddress(s.inbox)} with a reference number.</p>
              <InquiryForm service={s.slug} fields={s.fields} inboxLabel={inboxAddress(s.inbox)}
                defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
            </>
          )}
        </div>
        <aside>
          <p className="eyebrow">Other services</p>
          <ul className="mt-3 divide-y divide-platinum">
            {others.map((o) => (
              <li key={o.slug}><Link href={`/services/${o.slug}`} className="flex items-center justify-between py-3 text-[15px] font-medium hover:text-graphite">{o.name} <ArrowRight size={15} /></Link></li>
            ))}
          </ul>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
