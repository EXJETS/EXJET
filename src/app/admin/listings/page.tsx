import Link from "next/link";
import { q } from "@/lib/db";
import { dateShort, money } from "@/lib/format";
import { categoryName } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { AdminTitle } from "../_ui/Table";
import { reviewListing } from "../actions";
import { requireAdmin } from "@/lib/session";

type L = { id: string; slug: string; type: string; category: string; year: number | null; serial: string | null; total_time_hours: number | null; location: string | null;
  price_cents: string | null; price_on_request: boolean; seller_role: string | null; documents: { kind: string; file: string }[]; status: string; sample: boolean; created_at: string; email: string | null };

const REQUIRED = [["ownership", "Proof of ownership"], ["mandate", "Mandate or representative agreement"], ["maintenance", "Maintenance records"]] as const;

export default async function AdminListings() {
  await requireAdmin();
  const rows = await q<L>(`select l.*, u.email from sale_listings l left join users u on u.id = l.submitted_by
    order by array_position(array['pending','live','sold','rejected'], l.status), l.created_at desc limit 200`);
  return (
    <>
      <AdminTitle title="Sale listings" intro="A listing goes live only with proof of ownership, a mandate and maintenance records on file." />
      {!rows.length && <p className="muted card p-8 text-center">No listings yet.</p>}
      <div className="space-y-3">
        {rows.map((l) => {
          const kinds = new Set(l.documents.map((d) => d.kind));
          const complete = REQUIRED.every(([k]) => kinds.has(k));
          return (
            <div key={l.id} className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/jets-for-sale/${l.slug}`} className="h3 underline-offset-4 hover:underline">{l.year} {l.type}</Link>
                  <StatusPill tone={l.status === "pending" ? "warn" : l.status === "live" ? "ok" : "neutral"}>{l.status}</StatusPill>
                  {l.sample && <StatusPill>Sample</StatusPill>}
                </div>
                <p className="muted mt-1 text-[14px]">{categoryName(l.category)} · {l.location ?? "Location not given"} · {l.total_time_hours ? `${l.total_time_hours.toLocaleString()} hours` : "Hours not given"} · {l.price_on_request ? "Price on request" : money(l.price_cents)}</p>
                <p className="muted text-[13px]">Submitted {dateShort(l.created_at)}{l.email ? ` by ${l.email}` : ""}{l.seller_role ? ` (${l.seller_role})` : ""}</p>
                <ul className="mt-3 flex flex-wrap gap-2 text-[13px]">
                  {REQUIRED.map(([k, label]) => (
                    <li key={k} className={`rounded-sm px-3 py-1 ${kinds.has(k) ? "bg-[#e7f3ec] text-ok" : "bg-[#f8e6e5] text-bad"}`}>{label}: {kinds.has(k) ? "on file" : "missing"}</li>
                  ))}
                </ul>
              </div>
              <form action={reviewListing} className="flex shrink-0 gap-2">
                <input type="hidden" name="id" value={l.id} />
                {l.status !== "live" && <button name="decision" value="live" disabled={!complete && !l.sample} className="btn-primary btn-sm" title={complete ? "" : "Documents missing"}>Approve</button>}
                {l.status === "live" && <button name="decision" value="sold" className="btn-secondary btn-sm">Mark sold</button>}
                {l.status !== "rejected" && <button name="decision" value="rejected" className="btn-secondary btn-sm">Reject</button>}
              </form>
            </div>
          );
        })}
      </div>
    </>
  );
}
