import type { Metadata } from "next";
import { SERVICES } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { PageHead } from "@/components/Section";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact",
  description: "Contact EXJET. Private jet, airliner and air cargo charter requests go to charter@exjet.com. Aircraft sales go to sales@exjet.com.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const user = await currentUser();
  const topics = [
    ...SERVICES.map((s) => ({ value: s.slug, label: s.name })),
    { value: "membership", label: "Membership, $25,000 a year" },
    { value: "sales-acquisition", label: "Buying an aircraft" },
    { value: "jet-for-sale", label: "Selling an aircraft" },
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
          <div className="rounded-xl bg-mist p-5">
            <p className="text-[13px] text-graphite">Private jet, airliner and air cargo charter</p>
            <a href="mailto:charter@exjet.com" className="font-semibold underline">charter@exjet.com</a>
          </div>
          <div className="rounded-xl bg-mist p-5">
            <p className="text-[13px] text-graphite">Aircraft sales</p>
            <a href="mailto:sales@exjet.com" className="font-semibold underline">sales@exjet.com</a>
          </div>
          <p className="muted text-[13px]">Dallas Fort Worth, Texas</p>
        </aside>
      </div>
    </>
  );
}
