import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InquiryForm, type InquiryField } from "@/components/forms/InquiryForm";
import { SITE_SERVICES, type SiteServiceKey } from "@/lib/site-services";

// A short service page: headline, one line, three facts, one form.
// Used for Dry lease, Fractional and the public Empty legs page.
export function ServiceBrief({ k, headline, facts, topic, inbox, submitLabel, fields, note, defaults }: {
  k: SiteServiceKey; headline: string; facts: { title: string; body: string }[];
  topic: string; inbox: string; submitLabel: string; fields: InquiryField[]; note?: string; defaults?: Record<string, string>;
}) {
  const svc = SITE_SERVICES.find((s) => s.key === k)!;
  const Icon = svc.icon;
  const others = SITE_SERVICES.filter((s) => s.key !== k);
  return (
    <>
      <section className="border-b border-platinum bg-ink text-white">
        <div className="wrap py-8 lg:py-20">
          <nav aria-label="Breadcrumb" className="text-[13px] text-white/60">
            <Link href="/" className="hover:text-white">Home</Link> <span className="mx-1">/</span> <Link href="/services" className="hover:text-white">Services</Link> <span className="mx-1">/</span> <span className="text-white">{svc.label}</span>
          </nav>
          <Icon size={40} strokeWidth={1.25} className="mt-6 text-white" aria-hidden />
          <h1 className="h1 mt-4 text-white">{headline}</h1>
          <p className="mt-3 max-w-xl text-[15px] text-white/75 lg:text-[17px]">{svc.line}</p>
        </div>
      </section>

      <section className="border-b border-platinum">
        <div className="wrap grid gap-x-6 sm:grid-cols-3 sm:divide-x sm:divide-platinum">
          {facts.map((f) => (
            <div key={f.title} className="border-b border-platinum py-4 last:border-b-0 sm:border-b-0 sm:px-5 sm:py-6 sm:first:pl-0">
              <p className="text-[14px] font-semibold">{f.title}</p>
              <p className="muted mt-1 text-[13px]">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="request" className="wrap grid scroll-mt-20 gap-8 py-10 lg:grid-cols-[1fr_320px] lg:py-16">
        <div>
          <p className="eyebrow">{svc.label}</p>
          <h2 className="h2 mt-2">{submitLabel}</h2>
          <div className="mt-6">
            <InquiryForm service={topic} submitLabel={submitLabel} inboxLabel={inbox} fields={fields} defaults={defaults ?? {}} />
          </div>
        </div>
        <aside className="space-y-2">
          <p className="eyebrow">Also from EXJET</p>
          {others.map(({ key, label, href, icon: I }) => (
            <Link key={key} href={href} className="card card-hover group flex items-center justify-between gap-3 p-4">
              <span className="flex items-center gap-2.5 text-[14px] font-semibold"><I size={20} strokeWidth={1.5} className="text-navy" aria-hidden />{label}</span>
              <ArrowUpRight size={16} className="text-palladium group-hover:text-ink" />
            </Link>
          ))}
        </aside>
      </section>
      {note && <p className="wrap muted pb-10 text-[12px]">{note}</p>}
    </>
  );
}
