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
    { value: "sales-acquisition", label: "Aircraft sales & acquisitions" },
    { value: "partnership", label: "Operator or partner inquiry" },
    { value: "general", label: "Something else" },
  ];
  return (
    <>
      <PageHead eyebrow="Contact" title="Talk to EXJET" intro="Routed to the right desk, with a reference." />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_320px]">
        <InquiryForm topics={topics} submitLabel="Send message"
          defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        <aside className="space-y-4">
          {DESKS.map((d) => (
            <div key={d.inbox} className="rounded-lg bg-mist p-5">
              <p className="text-[13px] text-graphite">{d.label}</p>
              <a href={`mailto:${inboxAddress(d.inbox)}`} className="font-semibold underline">{inboxAddress(d.inbox)}</a>
            </div>
          ))}
          <p className="muted text-[13px]">Dallas Fort Worth, Texas</p>
        </aside>
      </div>
    </>
  );
}
