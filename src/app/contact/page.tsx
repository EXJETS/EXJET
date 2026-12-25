import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { MemberBand } from "@/components/x/page";
import type { Metadata } from "next";
import { currentUser } from "@/lib/session";
import { PageHead } from "@/components/Section";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { DESKS, inboxAddress } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact",
  description: "Contact EXJET in Dallas Fort Worth. Charter, confirmed one ways and membership: charter@exjet.com. Aircraft sales and acquisitions: sales@exjet.com.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const user = await currentUser();
  const topics = [
    { value: "private-jet-charter", label: "Jet charter" },
    { value: "empty-legs", label: "Confirmed one ways" },
    { value: "membership", label: "Membership" },
    ...(CONCIERGE_SHOWN ? [
      { value: "bundle", label: "Concierge: trip bundle" },
      { value: "hotel", label: "Concierge: hotel" },
      { value: "car-rental", label: "Concierge: rental car" },
      { value: "chauffeur", label: "Concierge: chauffeur" },
    ] : []),
    { value: "sales-acquisition", label: "Aircraft sales & acquisitions" },
    { value: "partnership", label: "Operator or partner inquiry" },
    { value: "general", label: "Something else" },
  ];
  return (
    <>
      <PageHead eyebrow="Contact" title="Talk to the flight desk." intro="Charter, one ways, membership or aircraft sales. Routed to the right desk, with a reference." />
      <div className="x-wrap x-pg x-mgrid">
        <InquiryForm topics={topics} submitLabel="Send message"
          defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        <aside className="x-apply" style={{ position: "static" }}>
          <div className="x-cap">Flight desk</div>
          <dl className="x-kv" style={{ marginTop: 12 }}>
            {DESKS.filter((d) => CONCIERGE_SHOWN || !d.label.startsWith("Concierge")).map((d) => <div key={d.label}><dt>{d.label}</dt><dd><a href={`mailto:${inboxAddress(d.inbox)}`}>{inboxAddress(d.inbox)}</a></dd></div>)}
            <div><dt>Based in</dt><dd>Dallas Fort Worth, Texas</dd></div>
          </dl>
        </aside>
      </div>
      <MemberBand />
    </>
  );
}
