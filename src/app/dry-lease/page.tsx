import type { Metadata } from "next";
import { ServiceBrief } from "@/components/ServiceBrief";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  // Not shown on the site for now (EXJET, Dec 14 2026).
  robots: { index: false, follow: false },
  title: "Business Jet Dry Lease",
  description: "Dry lease a business jet through EXJET. The aircraft alone, under your operational control, quoted by aircraft and term.",
  alternates: { canonical: "/dry-lease" },
};

export default async function DryLease() {
  const user = await currentUser();
  return (
    <ServiceBrief guide={{ href: "/insights/what-is-a-dry-lease", title: "What is a dry lease" }} serviceType="Aircraft dry lease" k="dry-lease" headline="Dry lease" topic="dry-lease" inbox="sales@exjet.com" submitLabel="Request a dry lease"
      facts={[
        { title: "Aircraft only", body: "No crew supplied." },
        { title: "Your operation", body: "The lessee holds operational control." },
        { title: "Your terms", body: "Quoted by aircraft and period." },
      ]}
      fields={[
        { name: "aircraft_class", label: "Aircraft class", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range"] },
        { name: "term", label: "Term", type: "select", options: ["Under 6 months", "6 to 12 months", "Over 12 months"] },
        { name: "base", label: "Base airport" },
      ]}
      note="Lessee crew, maintenance and insurance requirements are set out in the lease."
      defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
  );
}
