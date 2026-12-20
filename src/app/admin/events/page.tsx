import { q } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { AdminTitle, Table, td } from "../_ui/Table";
import { requireAdmin } from "@/lib/session";

type Ev = { id: string; kind: string; ref: string | null; actor: string | null; payload: Record<string, unknown>; created_at: string };

export default async function AdminEvents({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requireAdmin();
  const { kind } = await searchParams;
  const rows = await q<Ev>(`select * from events ${kind ? "where kind like $1" : ""} order by created_at desc limit 300`, kind ? [`${kind}%`] : []);
  return (
    <>
      <AdminTitle title="Audit log" intro="Every action on the platform, newest first." />
      <form className="flex gap-2">
        <input name="kind" defaultValue={kind ?? ""} placeholder="Filter by event, for example rfq or kyc" className="field h-10 max-w-sm" />
        <button className="btn-secondary btn-sm h-10">Filter</button>
      </form>
      <Table head={["When", "Event", "Reference", "By", "Details"]} empty={!rows.length && "No events."}>
        {rows.map((e) => (
          <tr key={e.id}>
            <td className={`${td} whitespace-nowrap`}>{dateTime(e.created_at)}</td>
            <td className={`${td} font-mono text-[13px]`}>{e.kind}</td>
            <td className={td}>{e.ref}</td>
            <td className={td}>{e.actor}</td>
            <td className={`${td} max-w-[280px] break-all font-mono text-[12px] text-graphite`}>{Object.keys(e.payload ?? {}).length ? JSON.stringify(e.payload) : ""}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
