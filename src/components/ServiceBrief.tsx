import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight } from "@/components/icons";
import { EditorialHero, ServiceTiles } from "@/components/brand/Editorial";
import { SERVICE_VISUALS } from "@/lib/service-visuals";
import { InquiryForm, type InquiryField } from "@/components/forms/InquiryForm";
import { ALL_SERVICES, type SiteServiceKey } from "@/lib/site-services";

// A short service page: headline, one line, three facts, one form.
// Used for Dry lease, Fractional and the public Empty legs page.
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";

export function ServiceBrief({ k, headline, facts, topic, inbox, submitLabel, fields, note, defaults, guide, serviceType, board, selected, hidden }: {
  k: SiteServiceKey; headline: string; facts: { title: string; body: string }[];
  topic: string; inbox: string; submitLabel: string; fields: InquiryField[]; note?: string; defaults?: Record<string, string>;
  /** The Insights article that explains this service. */
  guide?: { href: string; title: string };
  /** Plain search name for the service, used in structured data. */
  serviceType?: string;
  /** A listing board shown between the facts and the form. */
  board?: ReactNode;
  /** A line above the form naming what the member picked. */
  selected?: ReactNode;
  hidden?: Record<string, string>;
}) {
  const svc = ALL_SERVICES.find((s) => s.key === k)!;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Service",
      name: `EXJET ${svc.label}`, serviceType: serviceType ?? svc.label, description: svc.line,
      url: `${SITE}${svc.href}`, areaServed: "Worldwide",
      provider: { "@type": "Organization", name: "EXJET", url: SITE },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE}/services` },
        { "@type": "ListItem", position: 3, name: svc.label, item: `${SITE}${svc.href}` },
      ],
    },
  ];
  return (
    <>
      <EditorialHero size="md" eyebrow={svc.label} title={headline} intro={svc.line}
        crumbs={[["Home", "/"], ["Services", "/services"], [svc.label]]} visual={SERVICE_VISUALS[k]}>
        <a href="#request" className="btn-light btn-lg w-full sm:w-auto">{submitLabel} <ArrowDown size={16} /></a>
      </EditorialHero>

      <section className="wrap">
        <div className="grid sm:grid-cols-3 sm:divide-x sm:divide-platinum">
          {facts.map((f) => (
            <div key={f.title} className="border-b border-platinum py-6 last:border-b-0 sm:border-b-0 sm:px-8 sm:py-10 sm:first:pl-0">
              <p className="text-[19px] font-light leading-tight tracking-[-0.015em] lg:text-[24px]">{f.title}</p>
              <p className="muted mt-2 text-[13px] leading-snug">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {board}

      <section id="request" className="bg-mist scroll-mt-14 lg:scroll-mt-[72px]">
       <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_340px] lg:gap-16 lg:py-24">
        <div className="border border-platinum bg-white p-5 lg:p-10">
          <p className="eyebrow">{svc.label}</p>
          <h2 className="mt-3 text-[21px] leading-[1.2] lg:text-[28px] font-display tracking-[0.01em]">{submitLabel}</h2>
          {selected && <div className="mt-5 border-l-2 border-depart bg-mist px-4 py-3 text-[13px] text-ink">{selected}</div>}
          <div className="mt-6">
            <InquiryForm service={topic} submitLabel={submitLabel} inboxLabel={inbox} fields={fields} defaults={defaults ?? {}} hidden={hidden} />
          </div>
        </div>
        <aside>
          {guide && (
            <Link href={guide.href} className="group block border-t border-ink pt-5">
              <span className="eyebrow">Guide</span>
              <span className="mt-3 flex items-start justify-between gap-3 text-[20px] font-light leading-snug tracking-[-0.01em]">{guide.title}<ArrowUpRight size={18} className="mt-1 shrink-0 text-palladium group-hover:text-ink" /></span>
            </Link>
          )}
          <div className="mt-10 border-t border-ink pt-5">
            <p className="eyebrow">Direct line</p>
            <p className="mt-3 text-[15px] leading-relaxed text-graphite">A charter advisor replies by email. No charge to request.</p>
          </div>
        </aside>
       </div>
      </section>

      <section className="wrap py-12 lg:py-24">
        <p className="eyebrow">Also from EXJET</p>
        <h2 className="mt-3 text-[23px] leading-[1.2] lg:text-[31px] font-display tracking-[0.01em]">One desk for all of it</h2>
        <div className="mt-8"><ServiceTiles exclude={k} compact /></div>
      </section>
      {note && <p className="wrap muted -mt-6 pb-4 text-[12px] lg:-mt-14">{note}</p>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
