import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Upload, ClipboardCheck, Timer, Lock } from "@/components/icons";
import { inboxAddress } from "@/lib/catalog";
import { PageHead } from "@/components/Section";
import { SalesNav } from "@/components/sales/SalesNav";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SALES_FEE } from "@/lib/sales-fee";

export const metadata: Metadata = {
  title: "Sell your aircraft",
  description: "Sell a business aircraft through EXJET by timed auction or private sale. Records are reviewed before anything is shown.",
  alternates: { canonical: "/jets-for-sale/sell" },
};

export default function SellPage() {
  return (
    <>
      <PageHead eyebrow="Sales" title="Sell your aircraft" intro="Timed auction or private sale. Records reviewed first." />
      <SalesNav at="/jets-for-sale/sell" />
      <div className="x-wrap x-body">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="border border-line p-6">
            <Timer size={22} className="text-ink" />
            <h2 className="mt-4 font-semibold text-[15px] tracking-[-0.01em]">Timed auction</h2>
            <p className="muted mt-2 text-[14px]">A set closing time, public bids from verified bidders, with or without a reserve.</p>
          </div>
          <div className="border border-line p-6">
            <Lock size={22} className="text-ink" />
            <h2 className="mt-4 font-semibold text-[15px] tracking-[-0.01em]">Private sale</h2>
            <p className="muted mt-2 text-[14px]">Off market. Shown only to qualified buyers under NDA.</p>
          </div>
        </div>

        <ol className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-4">
          {([[Upload, "Submit", "Aircraft, records summary and photos."], [ClipboardCheck, "Review", "Ownership, mandate and records checked."], [Timer, "Launch", "Auction dates or private outreach agreed."], [ArrowRight, "Close", "Purchase agreement, pre buy, closing."]] as const).map(([I, t, d], i) => (
            <li key={t}><I size={18} className="text-ink" /><p className="mt-2 font-display text-[11px] uppercase tracking-[0.14em]">{i + 1}. {t}</p><p className="muted mt-1 text-[13px]">{d}</p></li>
          ))}
        </ol>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Start here</p>
            <p className="muted mt-3 text-[14px]">Send the basics and the sales desk replies from {inboxAddress("sales")}. Verified owners can also <Link href="/jets-for-sale/list" className="underline">submit a full listing</Link>.</p>
            <p className="mt-3 text-[14px] font-medium">{SALES_FEE.line}</p>
            <p className="muted mt-2 text-[13px]">Auction terms are confirmed before launch.</p>
          </div>
          <InquiryForm service="sell-aircraft" submitLabel="Submit aircraft" inboxLabel={inboxAddress("sales")}
            fields={[
              { name: "aircraft", label: "Year, make and model" },
              { name: "registration", label: "Registration (optional)" },
              { name: "total_time", label: "Total time, hours (optional)", type: "number" },
              { name: "format", label: "Sale format", type: "select", options: ["Timed auction", "Private sale", "Not sure yet"] },
              { name: "reserve", label: "Reserve", type: "select", options: ["With reserve", "No reserve", "Not sure yet"] },
              { name: "message", label: "Programs, upgrades, known items (optional)", type: "textarea" },
            ]} />
        </div>
      </div>
    </>
  );
}
