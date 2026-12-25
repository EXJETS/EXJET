import type { Metadata } from "next";
import { staffActor } from "@/lib/mkt/web";
import { StagingNote } from "@/components/mkt/Fictional";
import { StaffShell } from "@/components/staff/StaffShell";
import { approvalCounts } from "@/lib/mkt/approval";

export const metadata: Metadata = { title: "EXJET operations", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ROLE: Record<string, string> = { admin: "Admin", ops: "Operations", finance: "Finance" };

export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const a = await staffActor("/ops");
  const { pending } = await approvalCounts();
  const links = [
    { href: "/ops", label: "Overview", icon: "dash", exact: true },
    { href: "/ops/accounts", label: "Account approvals", icon: "accounts", badge: pending },
    { href: "/ops/requests", label: "Requests and quotes", icon: "requests" },
    { href: "/ops/inbound", label: "Quote inbox", icon: "inbox" },
    { href: "/ops/bookings", label: "Bookings", icon: "bookings" },
    { href: "/ops/finance", label: "EXPAY and finance", icon: "finance" },
    { href: "/ops/directory", label: "Operators and aircraft", icon: "directory" },
    { href: "/ops/partners", label: "Ground and hospitality", icon: "partners" },
    { href: "/ops/sink", label: "Email sink", icon: "sink" },
  ];
  return (
    <StaffShell title="Operations" who={`${a.email} · ${ROLE[a.role] ?? a.role}`} links={links}
      note={<StagingNote>Data is fictional or imported for testing. Email goes to a sink, payments use the EXPAY sandbox, and nothing reaches a real operator, traveler or bank.</StagingNote>}>
      {children}
    </StaffShell>
  );
}
