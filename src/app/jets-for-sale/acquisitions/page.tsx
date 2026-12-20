import type { Metadata } from "next";
import { Search, Lock, ClipboardCheck } from "@/components/icons";
import { inboxAddress } from "@/lib/catalog";
import { PageHead } from "@/components/Section";
import { SalesNav } from "@/components/sales/SalesNav";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SALES_FEE } from "@/lib/sales-fee";

export const metadata: Metadata = {
  title: "Aircraft acquisitions",
  description: "Buyer briefs for business aircraft acquisitions. EXJET searches on and off market, in confidence.",
  alternates: { canonical: "/jets-for-sale/acquisitions" },
};

export default function AcquisitionsPage() {
  return (
    <>
      <PageHead eyebrow="Sales" title="Acquisitions" intro="One brief. Searched on and off market, in confidence." />
      <SalesNav at="/jets-for-sale/acquisitions" />
      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_1.4fr] lg:py-12">
        <div>
          <p className="eyebrow">How the search runs</p>
          <ul className="mt-4 space-y-5">
            {([[ClipboardCheck, "Brief", "Type, budget, timeline and mission."], [Search, "Search", "Listed, private and pre market aircraft."], [Lock, "Shortlist", "Records reviewed before you see a name."]] as const).map(([I, t, d]) => (
              <li key={t} className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center border border-line"><I size={18} className="text-ink" /></span><div><p className="font-display text-[12px] uppercase tracking-[0.14em]">{t}</p><p className="muted mt-1 text-[14px]">{d}</p></div></li>
            ))}
          </ul>
          <p className="mt-8 text-[14px] font-medium">{SALES_FEE.line}</p>
          <p className="muted mt-3 text-[13px]">Briefs go to the sales desk at {inboxAddress("sales")} and are kept private.</p>
        </div>
        <InquiryForm service="sales-acquisition" submitLabel="Send buyer brief" inboxLabel={inboxAddress("sales")}
          fields={[
            { name: "type", label: "Aircraft type or class", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range", "A specific type"] },
            { name: "model", label: "Preferred models (optional)" },
            { name: "budget", label: "Budget, USD", type: "select", options: ["Under $5M", "$5M to $15M", "$15M to $30M", "$30M to $50M", "Over $50M"] },
            { name: "timeline", label: "Timeline", type: "select", options: ["Within 3 months", "3 to 6 months", "6 to 12 months", "Exploring"] },
            { name: "mission", label: "Typical mission (optional)" },
            { name: "message", label: "Anything else (optional)", type: "textarea" },
          ]} />
      </div>
    </>
  );
}
