import type { Metadata } from "next";
import { SERVICES } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { PageHead } from "@/components/Section";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact",
  description: "Contact EXJET. Charter and ACMI requests go to charter@exjet.com. Sales, leasing, fractional, parts, insurance and AI go to sales@exjet.com.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const user = await currentUser();
  const topics = [
    ...SERVICES.map((s) => ({ value: s.slug, label: s.name })),
    { value: "jet-for-sale", label: "A jet for sale" },
    { value: "partnership", label: "Operator or partner inquiry" },
    { value: "general", label: "Something else" },
  ];
  return (
    <>
      <PageHead eyebrow="Contact" title="Talk to EXJET" intro="Send a message and it goes straight to the right desk with a reference number." />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_320px]">
        <InquiryForm topics={topics} submitLabel="Send message"
          defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
        <aside className="space-y-4">
          <div className="rounded-2xl bg-mist p-5">
            <p className="text-[13px] text-graphite">Charter and ACMI</p>
            <a href="mailto:charter@exjet.com" className="font-semibold underline">charter@exjet.com</a>
          </div>
          <div className="rounded-2xl bg-mist p-5">
            <p className="text-[13px] text-graphite">Sales, leasing, fractional, parts, insurance and AI</p>
            <a href="mailto:sales@exjet.com" className="font-semibold underline">sales@exjet.com</a>
          </div>
          <p className="muted text-[13px]">Dallas Fort Worth, Texas</p>
        </aside>
      </div>
    </>
  );
}
