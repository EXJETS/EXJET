import type { Metadata } from "next";
import Link from "next/link";
import { inboxAddress } from "@/lib/catalog";
import { Steps } from "@/components/brand/Editorial";
import { OneDesk, XHead, XRequest, XSection } from "@/components/x/page";
import { XI } from "@/components/x/icons";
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
      <XHead cap="Aircraft sales & acquisitions" title="Sell your aircraft" intro="Private sale or timed auction. Records reviewed first."
        facts={[{ k: SALES_FEE.flatLabel, v: "Flat fee" }, { k: SALES_FEE.pctLabel, v: "Of the price, whichever is greater" }, { k: "Under NDA", v: "Shown to qualified buyers" }]} />
      <SalesNav at="/jets-for-sale/sell" />
      <XSection cap="Sell" title="Two ways to sell">
        <div className="x-cards x-c3">
          <div className="x-card"><span className="x-ic"><XI n="shield" /></span><h3>Private sale</h3><p>Off market. Shown only to qualified buyers under NDA.</p></div>
          <div className="x-card"><span className="x-ic"><XI n="clock" /></span><h3>Timed auction</h3><p>A set closing time, bids from verified bidders, with or without a reserve.</p></div>
        </div>
      </XSection>
      <XSection cap="Sell" title="How it works">
        <Steps steps={[
          { icon: "mail", title: "Submit", body: "Aircraft, records summary and photos." },
          { icon: "shield", title: "Review", body: "Ownership, mandate and records checked." },
          { icon: "clock", title: "Launch", body: "Private outreach or auction dates agreed." },
          { icon: "check", title: "Close", body: "Purchase agreement, pre buy, closing." },
        ]} />
      </XSection>
      <XRequest id="submit" cap="Start here" title="Submit your aircraft"
        lead={<>The sales desk replies from {inboxAddress("sales")}. Verified owners can also <Link href="/jets-for-sale/list">submit a full listing</Link>.</>}
        fine={<>{SALES_FEE.line} Auction terms are confirmed before launch.</>}>
        <div className="x-cap">Seller</div>
        <h3 className="x-fh">Your aircraft</h3>
        <div style={{ marginTop: 16 }}>
          <InquiryForm service="sell-aircraft" submitLabel="Submit aircraft" inboxLabel={inboxAddress("sales")}
            fields={[
              { name: "aircraft", label: "Year, make and model" },
              { name: "registration", label: "Registration (optional)" },
              { name: "total_time", label: "Total time, hours (optional)", type: "number" },
              { name: "format", label: "Sale format", type: "select", options: ["Private sale", "Timed auction", "Not sure yet"] },
              { name: "reserve", label: "Reserve", type: "select", options: ["With reserve", "No reserve", "Not sure yet"] },
              { name: "message", label: "Programs, upgrades, known items (optional)", type: "textarea" },
            ]} />
        </div>
      </XRequest>
      <OneDesk exclude="sale" />
    </>
  );
}
