import Link from "next/link";
import { q } from "@/lib/db";
import { dateTime, RFQ_STATUS, TRIP_TYPES, type Leg } from "@/lib/format";
import { categoryName } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { AdminTitle, Table, td, rfqTone } from "../_ui/Table";
import { requireAdmin } from "@/lib/session";

type Row = { ref: string; trip_type: keyof typeof TRIP_TYPES; legs: Leg[]; passengers: number; category: string | null; status: string; sla_due_at: string | null; created_at: string; email: string; quotes: number };

export default async function AdminRfqs({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const valid = status && status in RFQ_STATUS ? status : undefined;
  const rows = await q<Row>(
    `select r.ref, r.trip_type, r.legs, r.passengers, r.category, r.status, r.sla_due_at, r.created_at, u.email,
       (select count(*)::int from quotes qq where qq.rfq_id = r.id) as quotes
     from rfqs r join users u on u.id = r.user_id
     ${valid ? "where r.status = $1" : ""} order by r.created_at desc limit 200`, valid ? [valid] : []);
  const now = Date.now();
  return (
    <>
      <AdminTitle title="Charter requests" intro="Every request lands here and in the charter inbox. Quotes added here reach the client's trip page." />
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        <Link href="/admin/rfqs" className={`chip shrink-0 ${!valid ? "chip-on" : ""}`}>All</Link>
        {Object.entries(RFQ_STATUS).map(([k, v]) => (
          <Link key={k} href={`/admin/rfqs?status=${k}`} className={`chip shrink-0 ${valid === k ? "chip-on" : ""}`}>{v.label}</Link>
        ))}
      </div>
      <Table head={["Reference", "Route", "Trip", "Client", "Status", "Quotes", "Quote target"]} empty={!rows.length && "No requests yet."}>
        {rows.map((r) => {
          const overdue = r.sla_due_at && ["submitted", "sourcing"].includes(r.status) && new Date(r.sla_due_at).getTime() < now;
          return (
            <tr key={r.ref}>
              <td className={td}><Link href={`/admin/rfqs/${r.ref}`} className="font-semibold underline underline-offset-4">{r.ref}</Link><p className="muted text-[12px]">{dateTime(r.created_at)}</p></td>
              <td className={td}>{r.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}<p className="muted text-[12px]">{r.legs[0]?.date}</p></td>
              <td className={td}>{TRIP_TYPES[r.trip_type]}, {r.passengers} pax<p className="muted text-[12px]">{categoryName(r.category)}</p></td>
              <td className={td}>{r.email}</td>
              <td className={td}><StatusPill tone={rfqTone(r.status)}>{RFQ_STATUS[r.status]?.label ?? r.status}</StatusPill></td>
              <td className={td}>{r.quotes}</td>
              <td className={`${td} ${overdue ? "font-semibold text-bad" : ""}`}>{r.sla_due_at ? dateTime(r.sla_due_at) : ""}{overdue ? <p className="text-[12px]">Past target</p> : null}</td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
