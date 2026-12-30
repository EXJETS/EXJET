import Link from "next/link";
import { staffActor } from "@/lib/mkt/web";
import { operatorDirectory, eligibilitySummary } from "@/lib/mkt/operators";
import { Flash, H, T, Back, ts } from "../_ui/bits";
import { approveOperatorAction } from "../actions";

export default async function OpsDirectory({ searchParams }: { searchParams: Promise<{ q?: string; p?: string; approved?: string; ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops/directory");
  const page = Math.max(0, Number(sp.p ?? 0) || 0);
  const [{ rows, total }, elig] = await Promise.all([
    operatorDirectory(actor, { search: sp.q?.trim() || undefined, onlyApproved: sp.approved === "1", limit: 50, offset: page * 50 }),
    eligibilitySummary(actor),
  ]);
  const qs = (p: number) => `/ops/directory?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.approved ? { approved: sp.approved } : {}), p: String(p) })}`;
  const here = qs(page);
  const byStatus = elig.reduce<Record<string, number>>((a, r) => { a[r.eligibility_status] = (a[r.eligibility_status] ?? 0) + r.n; return a; }, {});
  return (
    <div>
      <Flash sp={sp} />
      <H>Aircraft eligibility</H>
      <p className="mb-2 text-[13px] text-graphite">Rule: year 2000 or newer, with exceptions for Bombardier Global, Gulfstream GIV and newer, Falcon 900 and Falcon 2000. Ineligible aircraft stay in the database but never appear in traveler search or RFQs. Directory records do not prove availability.</p>
      <p className="mb-2 text-[13px]">{Object.entries(byStatus).map(([k, n]) => `${k.replace(/_/g, " ")}: ${n.toLocaleString()}`).join(" · ") || "No aircraft imported."}</p>
      <T head={["Kind", "Status", "Basis", "Aircraft"]} rows={elig.map((r) => [r.kind, r.eligibility_status.replace(/_/g, " "), (r.basis ?? "").replace(/_/g, " "), r.n.toLocaleString()])} />

      <H>Operators ({total.toLocaleString()})</H>
      <form className="mb-3 flex flex-wrap items-center gap-2" role="search">
        <input name="q" defaultValue={sp.q} className="field h-9! w-64 text-[13px]" placeholder="Name or certificate" aria-label="Search operators" />
        <label className="flex items-center gap-1 text-[13px]"><input type="checkbox" name="approved" value="1" defaultChecked={sp.approved === "1"} /> Approved for RFQ only</label>
        <button className="btn-secondary btn-sm">Search</button>
      </form>
      <T head={["Operator", "Country", "Certificate", "Source", "Aircraft (eligible)", "Quote desk", "RFQ", ""]} rows={rows.map((o) => [
        <span key="n">{o.trade_name ?? o.legal_name}{o.trade_name && o.trade_name !== o.legal_name ? <span className="block text-[11px] text-graphite">{o.legal_name}</span> : null}{o.fictional ? <span className="block text-[11px] text-graphite">Fictional staging record</span> : null}</span>,
        o.country ?? "", <span key="c">{o.certificate ?? "None"}<span className="block text-[11px] text-graphite">{o.cert_status ?? "unverified"}</span></span>,
        <span key="s">{o.source ?? ""}<span className="block text-[11px] text-graphite">{o.last_checked_at ? `checked ${ts(o.last_checked_at, 10)}` : ""}</span></span>,
        `${o.aircraft} (${o.eligible_aircraft})`, o.quote_desk ? `${o.quote_desk} (${o.quote_desk_status})` : "Not designated",
        o.approved_for_rfq ? "Approved" : "Not approved",
        <form key="a" action={approveOperatorAction}><Back path={here} /><input type="hidden" name="orgId" value={o.id} /><input type="hidden" name="approve" value={o.approved_for_rfq ? "0" : "1"} /><button className="btn-secondary btn-sm">{o.approved_for_rfq ? "Remove approval" : "Approve for RFQ"}</button></form>,
      ])} empty="No operators match." />
      <p className="mt-2 text-[12px] text-graphite">Approval for RFQ needs a verified certificate and a verified quote desk. Being on the FAA list alone does not approve an operator. Contacts are visible to EXJET staff only.</p>
      <div className="mt-3 flex gap-3 text-[13px]">{page > 0 && <Link className="link" href={qs(page - 1)}>Previous</Link>}{(page + 1) * 50 < total && <Link className="link" href={qs(page + 1)}>Next</Link>}</div>
    </div>
  );
}
