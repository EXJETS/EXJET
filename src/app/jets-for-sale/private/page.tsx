import type { Metadata } from "next";
import { OFF_MARKET } from "@/content/sales-record";
import { categoryName, inboxAddress } from "@/lib/catalog";
import { Steps } from "@/components/brand/Editorial";
import { OneDesk, XHead, XRequest, XSection } from "@/components/x/page";
import { XI } from "@/components/x/icons";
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
      <XHead cap="Aircraft sales & acquisitions" title="Private sales" intro="Off market aircraft. Shown to qualified buyers only."
        facts={[{ k: SALES_FEE.flatLabel, v: "Flat fee" }, { k: SALES_FEE.pctLabel, v: "Of the price, whichever is greater" }, { k: "Under NDA", v: "Specifications, records, price" }]} />
      <SalesNav at="/jets-for-sale/private" />
      {a && (
        <XSection cap="Off market" title={`${a.year} ${a.type}`} intro={`${categoryName(a.category)} · Offered by EXJET`}>
          <div className="x-cards x-c3">
            <div className="x-card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--night)", display: "grid", placeItems: "center", padding: "0 32px" }}>
                <JetArt dark category={a.category} type={a.type} className="w-full !bg-transparent" label={`${a.year} ${a.type}`} />
                <div style={{ position: "absolute", left: 0, top: 0 }}><Flag tone="navy">Off market</Flag></div>
              </div>
              <dl className="x-spec" style={{ margin: "0 20px 8px", borderTop: 0 }}>
                {[["Specifications", "After NDA"], ["Records", "After NDA"], ["Price", "After NDA"], ["Viewing", "By appointment"]].map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd><XI n="shield" />{v}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </XSection>
      )}
      <XSection cap="Private sales" title="How it works">
        <Steps steps={[
          { icon: "mail", title: "Inquire", body: "Send the form or write to the sales desk." },
          { icon: "shield", title: "Sign the NDA", body: "Sent by the desk to qualified buyers." },
          { icon: "search", title: "Review", body: "Specifications, records and price." },
        ]} />
      </XSection>
      <XRequest id="details" cap="Request details" title="Request details" lead={`Sales desk: ${inboxAddress("sales")}`} fine={SALES_FEE.line}>
        <div className="x-cap">Buyer</div>
        <h3 className="x-fh">Your details</h3>
        <div style={{ marginTop: 16 }}>
          <InquiryForm service="jet-for-sale" submitLabel="Request details" inboxLabel={inboxAddress("sales")}
            hidden={{ aircraft: a ? `${a.year} ${a.type}` : "Private sale" }}
            fields={[{ name: "buyer", label: "Buying as", type: "select", options: ["Principal", "Representative of the buyer", "Broker"] }, { name: "message", label: "Message", type: "textarea" }]} />
        </div>
      </XRequest>
      <OneDesk exclude="sale" />
    </>
  );
}
