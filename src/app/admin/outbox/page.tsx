import { q } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { deliveryMode } from "@/lib/mail";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { AdminTitle } from "../_ui/Table";
import { retryOutbox } from "../actions";
import { requireAdmin } from "@/lib/session";

type M = { id: string; to_addr: string; subject: string; body: string; related: string | null; status: string; error: string | null; created_at: string };

export default async function AdminOutbox() {
  await requireAdmin();
  const rows = await q<M>("select * from outbox order by created_at desc limit 100");
  const mode = deliveryMode();
  return (
    <>
      <AdminTitle title="Outbox" intro="Every email the platform writes, sent or not." />
      {!mode.email ? (
        <Notice tone="warn">Email delivery is not connected, so messages are saved here and not sent. Add an email provider key to send them.</Notice>
      ) : null}
      <div className="space-y-3">
        {rows.map((m) => (
          <details key={m.id} className="card p-4">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
              <span><span className="font-semibold">{m.subject}</span><span className="muted block text-[13px]">To {m.to_addr} · {dateTime(m.created_at)}</span></span>
              <StatusPill tone={m.status === "sent" ? "ok" : m.status === "failed" ? "bad" : "warn"}>{m.status.replace("_", " ")}</StatusPill>
            </summary>
            <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-mist p-3 font-sans text-[14px]">{m.body}</pre>
            {m.error && <p className="mt-2 text-[13px] text-bad">{m.error}</p>}
            {m.status !== "sent" && (
              <form action={retryOutbox} className="mt-3"><input type="hidden" name="id" value={m.id} /><button className="btn-secondary btn-sm">Try sending again</button></form>
            )}
          </details>
        ))}
        {!rows.length && <p className="muted card p-8 text-center">No emails yet.</p>}
      </div>
    </>
  );
}
