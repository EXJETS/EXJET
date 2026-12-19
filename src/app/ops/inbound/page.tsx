import { ts } from "@/components/mkt/status";
import { q } from "@/lib/db";
import { staffActor } from "@/lib/mkt/web";
import { inboundQueue, TEST_INBOX } from "@/lib/mkt/rfq";
import { legsForTrip } from "@/lib/mkt/requests";
import { StatusPill } from "@/components/Badges";
import { Flash, H, Back } from "../_ui/bits";
import { testInboundAction, matchInboundAction, ignoreInboundAction, quoteFromEmailAction } from "../actions";

export default async function OpsInbound({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const actor = await staffActor("/ops/inbound");
  const queue = await inboundQueue(actor);
  const bodies = new Map((await q<{ id: string; body: string; matched_dispatch_id: string | null }>("select id, body, matched_dispatch_id from inbound_emails order by received_at desc limit 200")).map((r) => [r.id, r]));
  const ctx = new Map<string, { legs: Awaited<ReturnType<typeof legsForTrip>>; fleet: { unit_id: string; model_id: string; label: string }[] }>();
  for (const e of queue.filter((x) => x.status === "matched")) {
    const d = bodies.get(e.id)?.matched_dispatch_id;
    if (!d) continue;
    const row = (await q<{ trip_id: string; org_id: string }>("select r.trip_id, d.org_id from request_dispatches d join mkt_requests r on r.id = d.request_id where d.id = $1", [d]))[0];
    if (!row) continue;
    const fleet = await q<{ unit_id: string; model_id: string; label: string }>(
      `select u.id unit_id, m.id model_id, m.manufacturer || ' ' || m.model || coalesce(', ' || u.year, '') || coalesce(', ' || u.current_registration, '') label
         from aircraft_operator_history h join aircraft_units u on u.id = h.aircraft_id join aircraft_models m on m.id = u.model_id
        where h.org_id = $1 and h.valid_to is null and u.eligibility_status = 'eligible' order by m.model`, [row.org_id]);
    ctx.set(e.id, { legs: await legsForTrip(row.trip_id), fleet });
  }
  const validDefault = new Date(Date.now() + 24 * 3600_000).toISOString().slice(0, 16);
  return (
    <div>
      <Flash sp={sp} />
      <p className="text-[14px] text-graphite">Replies to RFQs land here from the test inbox ({TEST_INBOX}). Each reply is matched by its RFQ reference and the sender&apos;s verified quote desk address. Email text and attachments are shown as data only: nothing in them is followed or run, and nothing is published until a person reviews it.</p>

      <H>Quote emails</H>
      {queue.length === 0 && <p className="muted text-[14px]">No replies yet.</p>}
      <ul className="space-y-3">
        {queue.map((e) => {
          const c = ctx.get(e.id);
          return (
            <li key={e.id} className="card p-4 text-[14px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{e.subject}</p>
                <StatusPill tone={e.status === "unmatched" ? "warn" : e.status === "converted" ? "ok" : "neutral"}>{e.status}</StatusPill>
              </div>
              <p className="text-[13px] text-graphite">From {e.from_addr} · {ts(e.received_at)}{e.rfq_ref ? ` · ${e.rfq_ref} (${e.org_name}, ${e.match_method})` : ""}{e.attachments?.length ? ` · ${e.attachments.length} attachment(s): ${e.attachments.map((a) => a.name).join(", ")}` : ""}</p>
              <details className="mt-2"><summary className="cursor-pointer text-[13px] text-flight">Show email text (data only)</summary>
                <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded bg-mist p-2 font-mono text-[12px]">{bodies.get(e.id)?.body}</pre>
                {e.extracted && Object.keys(e.extracted).length > 0 && <p className="mt-1 text-[12px] text-graphite">Suggested fields for review: {Object.entries(e.extracted).map(([k, v]) => `${k}: ${String(v)}`).join(" · ")}</p>}
              </details>
              {e.status === "unmatched" && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <form action={matchInboundAction} className="flex gap-1"><Back path="/ops/inbound" /><input type="hidden" name="emailId" value={e.id} />
                    <input name="rfqRef" className="field h-8! w-56 text-[12px]" placeholder="RFQ reference" required aria-label="RFQ reference" /><button className="btn-secondary btn-sm">Match</button></form>
                  <form action={ignoreInboundAction}><Back path="/ops/inbound" /><input type="hidden" name="emailId" value={e.id} /><button className="btn-secondary btn-sm">Not a quote</button></form>
                </div>
              )}
              {e.status === "matched" && c && (
                <form action={quoteFromEmailAction} className="mt-3 space-y-2 rounded-lg bg-mist p-3">
                  <Back path="/ops/inbound" /><input type="hidden" name="emailId" value={e.id} /><input type="hidden" name="seqs" value={c.legs.map((l) => l.seq).join(",")} />
                  <p className="text-[13px] font-medium">Enter the quote from this email</p>
                  <div className="grid gap-2 sm:grid-cols-4">
                    <label className="text-[12px] sm:col-span-2"><span className="label">Aircraft</span><select name="unit" className="field" required>{c.fleet.map((a) => <option key={a.unit_id} value={`${a.unit_id}|${a.model_id}`}>{a.label}</option>)}</select></label>
                    <label className="text-[12px]"><span className="label">Currency</span><select name="currency" className="field">{["USD", "EUR", "GBP", "CHF"].map((x) => <option key={x}>{x}</option>)}</select></label>
                    <label className="text-[12px]"><span className="label">Seats</span><input name="seats" type="number" min={1} className="field" required defaultValue={c.legs[0]?.passengers} /></label>
                  </div>
                  {c.legs.map((l) => (
                    <div key={l.seq} className="grid gap-2 sm:grid-cols-3">
                      <label className="text-[12px]"><span className="label">Leg {l.seq} {l.from.code}-{l.to.code} net price</span><input name={`price_${l.seq}`} className="field" required inputMode="decimal" /></label>
                      <label className="text-[12px]"><span className="label">Departs local</span><input name={`dep_${l.seq}`} type="datetime-local" className="field" required defaultValue={l.departLocal} /></label>
                      <label className="text-[12px]"><span className="label">Arrives local</span><input name={`arr_${l.seq}`} type="datetime-local" className="field" required /></label>
                    </div>
                  ))}
                  <div className="grid gap-2 sm:grid-cols-4">
                    <label className="text-[12px]"><span className="label">Tax label</span><input name="taxLabel" className="field" /></label>
                    <label className="text-[12px]"><span className="label">Tax amount</span><input name="taxAmount" className="field" inputMode="decimal" /></label>
                    <label className="text-[12px]"><span className="label">Valid until (UTC)</span><input name="validUntil" type="datetime-local" className="field" required defaultValue={validDefault} /></label>
                    <label className="flex items-end gap-2 text-[12px]"><input type="checkbox" name="includesChauffeur" /> Includes chauffeur</label>
                  </div>
                  <label className="block text-[12px]"><span className="label">Cancellation terms</span><input name="cancellation" className="field" required /></label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="text-[12px]"><span className="label">Approved by (as stated in the email)</span><input name="approvalName" className="field" /></label>
                    <label className="text-[12px]"><span className="label">Role</span><select name="approvalRole" className="field"><option value="">Not stated</option><option value="owner">Owner</option><option value="dispatch">Dispatch</option></select></label>
                  </div>
                  <button className="btn-primary btn-sm">Save as unpublished quote</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      <H>Simulate a reply into the test inbox</H>
      <form action={testInboundAction} className="card grid gap-2 p-4 text-[13px]">
        <Back path="/ops/inbound" />
        <label><span className="label">From</span><input name="from" className="field" required placeholder="quotes@northstar.example.test" /></label>
        <label><span className="label">Subject (include the RFQ reference)</span><input name="subject" className="field" required placeholder="Re: Charter RFQ RFQ-XXXXXX-XXXX" /></label>
        <label><span className="label">Body</span><textarea name="body" className="field h-24 py-2" required /></label>
        <button className="btn-secondary btn-sm w-fit">Receive test email</button>
      </form>
    </div>
  );
}
