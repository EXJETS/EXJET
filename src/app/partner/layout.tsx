import { pageActor, requireMarketplace } from "@/lib/mkt/web";
import { StaffShell } from "@/components/staff/StaffShell";

export const dynamic = "force-dynamic";

export default async function PartnerLayout({ children }: { children: React.ReactNode }) {
  requireMarketplace();
  const a = await pageActor("/partner");
  return (
    <StaffShell title="Partner portal" who={a.email} links={[{ href: "/partner", label: "RFQs, bookings and payouts", icon: "portal", exact: true }]}>
      {children}
    </StaffShell>
  );
}
