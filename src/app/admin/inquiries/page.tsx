import { q } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { getService } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { AdminTitle, Table, td } from "../_ui/Table";
import { setInquiryStatus } from "../actions";
import { requireAdmin } from "@/lib/session";

type Inq = { id: string; ref: string; service: string; name: string; email: string; phone: string | null; company: string | null; details: Record<string, string>; inbox: string; status: string; created_at: string };

export default async function AdminInquiries() {
  await requireAdmin();
  const rows = await q<Inq>("select * from inquiries order by (status = 'closed'), created_at desc limit 200");
  return (
    <>
      <AdminTitle title="Service inquiries" intro="Charter questions, aircraft sales and partner inquiries. Each one also goes to its inbox." />
      <Table head={["Reference", "Service", "Contact", "Details", "Status"]} empty={!rows.length && "No inquiries yet."}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className={td}><span className="font-semibold">{r.ref}</span><p className="muted text-[12px]">{dateTime(r.created_at)}</p></td>
            <td className={td}>{getService(r.service)?.name ?? (r.service === "membership" ? "Membership" : r.service)}<p className="muted text-[12px]">{r.inbox}</p></td>
            <td className={td}>{r.name}{r.company ? `, ${r.company}` : ""}<p className="muted break-all text-[12px]">{r.email}{r.phone ? `, ${r.phone}` : ""}</p></td>
            <td className={`${td} max-w-[320px] text-[13px]`}>
              {Object.entries(r.details).filter(([k, v]) => v && !k.startsWith("_")).map(([k, v]) => <p key={k}><span className="muted">{k.replace(/_/g, " ")}:</span> {String(v)}</p>)}
            </td>
            <td className={td}>
              <StatusPill tone={r.status === "new" ? "warn" : r.status === "closed" ? "neutral" : "dark"}>{r.status.replace("_", " ")}</StatusPill>
              <form action={setInquiryStatus} className="mt-2 flex gap-1">
                <input type="hidden" name="id" value={r.id} />
                <select name="status" defaultValue={r.status} className="field h-9 text-[13px]" aria-label="Status">
                  <option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option>
                </select>
                <button className="btn-secondary btn-sm">Save</button>
              </form>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
