import type { Metadata } from "next";
import { ServiceBrief } from "@/components/ServiceBrief";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  // Not shown on the site for now (EXJET, Dec 17 2026: Jet charter, one ways, membership only).
  robots: { index: false, follow: false },
  title: "Aircraft Management",
  description: "Aircraft management through EXJET: crew, maintenance oversight, charter revenue and the paperwork, run to an owner's standard.",
  alternates: { canonical: "/aircraft-management" },
};

// Management (EXJET, Dec 16 2026): the third service beside Charter and Sales. Short and
// assured; no figures or partners are named until EXJET supplies them.
export default async function AircraftManagement() {
  const user = await currentUser();
  return (
    <ServiceBrief serviceType="Aircraft management" k="management" headline="Your aircraft, kept to an owner's standard." topic="management" inbox="sales@exjet.com" submitLabel="Discuss your aircraft"
      facts={[
        { title: "Crew and operation", body: "Pilots, training and the daily running of the aircraft." },
        { title: "Airworthiness", body: "Maintenance planned and overseen, records kept in order." },
        { title: "Charter revenue", body: "Optional, on your terms, flown by certificated operators." },
      ]}
      fields={[
        { name: "aircraft", label: "Aircraft type" },
        { name: "base", label: "Base airport" },
        { name: "charter", label: "Charter revenue", type: "select", options: ["Interested", "Not for now", "Undecided"] },
      ]}
      note="Scope and fees are set out in a management agreement for each aircraft."
      defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
  );
}
