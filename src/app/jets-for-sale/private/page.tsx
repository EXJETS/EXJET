import type { Metadata } from "next";
import { Lock, FileSignature, ClipboardCheck, Mail } from "@/components/icons";
import { OFF_MARKET } from "@/content/sales-record";
import { categoryName, inboxAddress } from "@/lib/catalog";
import { PageHead } from "@/components/Section";
import { JetArt } from "@/components/JetArt";
import { Flag } from "@/components/ListingCard";
import { SalesNav } from "@/components/sales/SalesNav";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SALES_FEE } from "@/lib/sales-fee";

export const metadata: Metadata = {
  title: "Private aircraft sales",
  description: "Off market business aircraft for qualified buyers. Specifications, records and price after an NDA.",
  alternates: { canonical: "/jets-for-sale/private" },
};

export default function PrivateSalesPage() {
  const a = OFF_MARKET[0];
  return (
    <>
      <PageHead eyebrow="Sales" title="Private sales" intro="Off market aircraft. Shown to qualified buyers only." />
      <SalesNav at="/jets-for-sale/private" />
      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1.1fr_1fr] lg:py-12">
        <div>
          {a && (
            <article className="border border-line">
              <div className="relative grid aspect-[16/9] place-items-center bg-night px-10">
                <JetArt dark category={a.category} type={a.type} className="w-full !bg-transparent" label={`${a.year} ${a.type}`} />
                <div className="absolute left-0 top-0 flex gap-px"><Flag tone="navy">Off market</Flag></div>
              </div>
              <div className="p-5 lg:p-7">
                <h2 className="font-semibold text-[18px] tracking-[-0.01em] lg:text-[22px]">{a.year} {a.type}</h2>
                <p className="mt-1.5 text-[14px] text-graphite">{categoryName(a.category)} · Offered by EXJET</p>
                <dl className="mt-5 border-t border-line text-[14px]">
                  {[["Specifications", "After NDA"], ["Records", "After NDA"], ["Price", "After NDA"], ["Viewing", "By appointment"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-line py-2.5"><dt className="text-graphite">{k}</dt><dd className="flex items-center gap-1.5 font-medium"><Lock size={13} className="text-palladium" />{v}</dd></div>
                  ))}
                </dl>
              </div>
            </article>
          )}
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {([[Mail, "Inquire", "Send the form or write to the sales desk."], [FileSignature, "Sign the NDA", "Sent by the desk to qualified buyers."], [ClipboardCheck, "Review", "Specifications, records and price."]] as const).map(([I, t, d], i) => (
              <li key={t} className="border-t-2 border-navy pt-3"><I size={18} className="text-ink" /><p className="mt-2 font-display text-[11px] uppercase tracking-[0.14em]">{i + 1}. {t}</p><p className="muted mt-1 text-[13px]">{d}</p></li>
            ))}
          </ol>
        </div>
        <div>
          <p className="eyebrow">Request details</p>
          <p className="muted mt-2 text-[14px]">Sales desk: {inboxAddress("sales")}</p>
          <p className="mt-2 text-[14px] font-medium">{SALES_FEE.line}</p>
          <div className="mt-4">
            <InquiryForm service="jet-for-sale" submitLabel="Request details" inboxLabel={inboxAddress("sales")}
              hidden={{ aircraft: a ? `${a.year} ${a.type}` : "Private sale" }}
              fields={[{ name: "buyer", label: "Buying as", type: "select", options: ["Principal", "Representative of the buyer", "Broker"] }, { name: "message", label: "Message", type: "textarea" }]} />
          </div>
        </div>
      </div>
    </>
  );
}
