import Link from "next/link";
import { q, one } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { AdminTitle, Table, td } from "./_ui/Table";
import { requireAdmin } from "@/lib/session";
import { StatusPill } from "@/components/Badges";

type Ev = { id: string; kind: string; ref: string | null; actor: string | null; created_at: string };

export default async function AdminDashboard() {
  await requireAdmin();
  const c = await one<{ open: number; overdue: number; kyc: number; listings: number; outbox: number; inquiries: number }>(`
    select
      (select count(*)::int from rfqs where status in ('submitted','sourcing','quoted','accepted')) as open,
      (select count(*)::int from rfqs where status in ('submitted','sourcing') and sla_due_at < now()) as overdue,
      (select count(*)::int from users where kyc_status = 'submitted') as kyc,
      (select count(*)::int from sale_listings where status = 'pending') as listings,
      (select count(*)::int from outbox where status <> 'sent') as outbox,
      (select count(*)::int from inquiries where status = 'new') as inquiries`);
  // What is connected for go live. Names only, never values.
  const env = (k: string) => !!process.env[k];
  const checks: [string, boolean, string][] = [
    ["Database", env("DATABASE_URL"), "Postgres keeps every request, account and quote."],
    ["Email delivery", env("RESEND_API_KEY"), "Sends RFQs to the desk, codes and confirmations to clients."],
    ["Text messages", env("TWILIO_ACCOUNT_SID") && env("TWILIO_AUTH_TOKEN") && env("TWILIO_FROM"), "Phone codes and trip texts."],
    ["Session secret", env("SESSION_SECRET"), "Signs client sign ins."],
    ["Desk admins", env("ADMIN_EMAILS"), "Who can open this desk."],
    ["Site address", env("APP_BASE_URL") || env("NEXT_PUBLIC_SITE_URL"), "Links in emails and search results."],
  ];
  const events = await q<Ev>("select id, kind, ref, actor, created_at from events order by created_at desc limit 12");
  const tiles = [
    { label: "Open charter requests", value: c?.open ?? 0, href: "/admin/rfqs" },
    { label: "Past the 2 hour quote target", value: c?.overdue ?? 0, href: "/admin/rfqs?status=sourcing", alert: (c?.overdue ?? 0) > 0 },
    { label: "New service inquiries", value: c?.inquiries ?? 0, href: "/admin/inquiries" },
    { label: "Identity checks to review", value: c?.kyc ?? 0, href: "/admin/kyc" },
    { label: "Sale listings to review", value: c?.listings ?? 0, href: "/admin/listings" },
    { label: "Emails not sent", value: c?.outbox ?? 0, href: "/admin/outbox" },
  ];
  return (
    <>
      <AdminTitle title="Dashboard" intro="Everything that needs the desk right now." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="card p-5 hover:ring-ink">
            <p className={`text-[34px] font-semibold leading-none ${t.alert ? "text-bad" : ""}`}>{t.value}</p>
            <p className="muted mt-2 text-[14px]">{t.label}</p>
          </Link>
        ))}
      </div>
      <div>
        <h2 className="h3 mb-3">Go live</h2>
        <Table head={["Service", "Status", "What it does"]}>
          {checks.map(([name, ok, what]) => (
            <tr key={name}>
              <td className={`${td} font-semibold`}>{name}</td>
              <td className={td}><StatusPill tone={ok ? "ok" : "warn"}>{ok ? "Connected" : "Not set"}</StatusPill></td>
              <td className={`${td} muted`}>{what}</td>
            </tr>
          ))}
        </Table>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h3">Recent activity</h2>
          <Link href="/admin/events" className="text-[14px] font-semibold underline underline-offset-4">Full audit log</Link>
        </div>
        <Table head={["When", "Event", "Reference", "By"]} empty={!events.length && "No activity yet."}>
          {events.map((e) => (
            <tr key={e.id}>
              <td className={td}>{dateTime(e.created_at)}</td>
              <td className={`${td} font-mono text-[13px]`}>{e.kind}</td>
              <td className={td}>{e.ref && e.ref.startsWith("EXJ") ? <Link className="underline" href={`/admin/rfqs/${e.ref}`}>{e.ref}</Link> : e.ref}</td>
              <td className={td}>{e.actor}</td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}
