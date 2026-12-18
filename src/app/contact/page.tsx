import type { Metadata } from "next";
import { currentUser } from "@/lib/session";
import { PageHead } from "@/components/Section";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact",
  description: "Contact EXJET in Dallas Fort Worth. Jet, group and cargo charter: charter@exjet.com.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const user = await currentUser();
  const topics = [
    { value: "private-jet-charter", label: "Jet charter" },
    { value: "empty-legs", label: "Confirmed one ways" },
    { value: "group-charter", label: "Group charter" },
    { value: "cargo-charter", label: "Cargo charter" },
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
          <div className="rounded-lg bg-mist p-5">
            <p className="text-[13px] text-graphite">Charter, group and cargo</p>
            <a href="mailto:charter@exjet.com" className="font-semibold underline">charter@exjet.com</a>
          </div>
          <p className="muted text-[13px]">Dallas Fort Worth, Texas</p>
        </aside>
      </div>
    </>
  );
}
