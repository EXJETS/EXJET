import Link from "next/link";
import { Check, Mail, Phone } from "@/components/icons";
import { staffActor } from "@/lib/mkt/web";
import { applicants, approvalCounts } from "@/lib/mkt/approval";
import { dateShort } from "@/lib/format";
import { Flash } from "../_ui/bits";
import { decideAccountAction } from "../actions";

const VIEWS = [["pending", "Waiting"], ["approved", "Approved"], ["declined", "Declined"]] as const;

export default async function Accounts({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; view?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops/accounts");
  const view = (VIEWS.find(([k]) => k === sp.view)?.[0] ?? "pending") as "pending" | "approved" | "declined";
  const [rows, counts] = await Promise.all([applicants(actor, view), approvalCounts()]);
  const canDecide = actor.role === "admin" || actor.role === "ops";
  return (
    <div>
      <Flash sp={sp} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">Account approvals</h2>
          <p className="text-[14px] text-graphite">Travelers can browse right away. They send trip requests only after you approve them.</p>
        </div>
        <nav aria-label="Filter" className="flex gap-2">
          {VIEWS.map(([k, l]) => (
            <Link key={k} href={`/ops/accounts?view=${k}`} aria-current={view === k ? "page" : undefined} className={`chip ${view === k ? "chip-on" : ""}`}>{l} · {counts[k]}</Link>
          ))}
        </nav>
      </div>
      {!rows.length ? (
        <div className="card p-8 text-center text-[14px] text-graphite">{view === "pending" ? "No accounts are waiting. New sign ups appear here once they register." : "Nothing here yet."}</div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {rows.map((u) => {
            const name = [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email;
            const ready = !!u.email_verified_at && !!u.phone_verified_at;
            return (
              <li key={u.id} className="card p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist text-[15px] font-semibold">{(u.first_name?.[0] ?? u.email[0]).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{name}</p>
                    <p className="truncate text-[13px] text-graphite">{u.account_type === "business" ? `${u.company_name ?? "Business"} · ` : ""}{u.email}</p>
                    <p className="mt-1 text-[12px] text-graphite">Signed up {dateShort(u.created_at)}{u.approved_at ? ` · decided ${dateShort(u.approved_at)}` : ""}</p>
                  </div>
                </div>
                <ul className="mt-3 flex flex-wrap gap-2 text-[12px]">
                  <li className={`chip ${u.email_verified_at ? "" : "opacity-60"}`}>{u.email_verified_at ? <Check size={12} aria-hidden /> : <Mail size={12} aria-hidden />} Email {u.email_verified_at ? "confirmed" : "not confirmed"}</li>
                  <li className={`chip ${u.phone_verified_at ? "" : "opacity-60"}`}>{u.phone_verified_at ? <Check size={12} aria-hidden /> : <Phone size={12} aria-hidden />} Phone {u.phone_verified_at ? "confirmed" : "not confirmed"}</li>
                </ul>
                {u.approval_note && view !== "pending" && <p className="mt-3 rounded-lg bg-mist p-3 text-[13px] text-graphite">Note: {u.approval_note}</p>}
                {canDecide && view !== "approved" && (
                  <form action={decideAccountAction} className="mt-4 grid gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <label className="sr-only" htmlFor={`note-${u.id}`}>Internal note</label>
                    <input id={`note-${u.id}`} name="note" className="field" placeholder="Internal note (needed to decline)" maxLength={500} />
                    <div className="grid grid-cols-2 gap-2">
                      <button name="decision" value="declined" className="btn-secondary">Decline</button>
                      <button name="decision" value="approved" className="btn-primary" disabled={!ready} title={ready ? undefined : "Waiting for both codes"}>Approve</button>
                    </div>
                    {!ready && <p className="text-[12px] text-graphite">Approve unlocks once the traveler confirms both codes.</p>}
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
