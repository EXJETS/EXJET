import type { Metadata } from "next";
import { inboxAddress } from "@/lib/catalog";
import { Steps } from "@/components/brand/Editorial";
import { OneDesk, XHead, XRequest, XSection } from "@/components/x/page";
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
      <XHead cap="Aircraft sales & acquisitions" title="Acquisitions" intro="One brief. Searched on and off market, in confidence."
        facts={[{ k: SALES_FEE.flatLabel, v: "Flat fee" }, { k: SALES_FEE.pctLabel, v: "Of the price, whichever is greater" }, { k: "In confidence", v: "Records before names" }]} />
      <SalesNav at="/jets-for-sale/acquisitions" />
      <XSection cap="Acquisitions" title="How the search runs">
        <Steps steps={[
          { icon: "mail", title: "Brief", body: "Type, budget, timeline and mission." },
          { icon: "search", title: "Search", body: "Listed, private and pre market aircraft." },
          { icon: "shield", title: "Shortlist", body: "Records reviewed before you see a name." },
        ]} />
      </XSection>
      <XRequest id="brief" cap="Buyer brief" title="Tell us what to find" lead={`Briefs go to the sales desk at ${inboxAddress("sales")} and are kept private.`} fine={SALES_FEE.line}>
        <div className="x-cap">Buyer brief</div>
        <h3 className="x-fh">Your aircraft</h3>
        <div style={{ marginTop: 16 }}>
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
      </XRequest>
      <OneDesk exclude="sale" />
    </>
  );
}
