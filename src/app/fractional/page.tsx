import type { Metadata } from "next";
import { ServiceBrief } from "@/components/ServiceBrief";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  // Not shown on the site for now (EXJET, Dec 14 2026).
  robots: { index: false, follow: false },
  title: "Fractional Jet Ownership",
  description: "Fractional ownership of a business jet through EXJET. A share sized to your annual hours, light jet to ultra long range.",
  alternates: { canonical: "/fractional" },
};

export default async function Fractional() {
  const user = await currentUser();
  return (
    <ServiceBrief guide={{ href: "/insights/how-fractional-jet-ownership-works", title: "How fractional ownership works" }} serviceType="Fractional aircraft ownership" k="fractional" headline="Fractional" topic="fractional" inbox="sales@exjet.com" submitLabel="Discuss a share"
      facts={[
        { title: "Sized to your hours", body: "Share set by annual flying." },
        { title: "Your aircraft class", body: "Light jet to ultra long range." },
        { title: "One desk", body: "Acquisition through the sales desk." },
      ]}
      fields={[
        { name: "annual_hours", label: "Hours a year", type: "select", options: ["Under 50", "50 to 100", "100 to 200", "Over 200"] },
        { name: "aircraft_class", label: "Aircraft class", type: "select", options: ["Light", "Midsize", "Super midsize", "Heavy", "Ultra long range", "Not sure"] },
        { name: "home_airport", label: "Home airport" },
      ]}
      defaults={user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {}} />
  );
}
