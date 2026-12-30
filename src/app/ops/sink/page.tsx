import { q } from "@/lib/db";
import { staffActor } from "@/lib/mkt/web";
import { H, T, ts } from "../_ui/bits";

export default async function OpsSink() {
  await staffActor("/ops/sink");
  const mail = await q<{ id: string; to_addr: string; subject: string; body: string; status: string; created_at: string }>(
    "select id, to_addr, subject, body, status, created_at from outbox order by created_at desc limit 100");
  const link = (body: string) => body.match(/https?:\/\/\S+\/quote\/[A-Za-z0-9_-]+/)?.[0] ?? body.match(/\/quote\/[A-Za-z0-9_-]+/)?.[0];
  return (
    <div>
      <H>Staging email sink</H>
      <p className="mb-3 text-[13px] text-graphite">Nothing here was sent. In staging every outgoing email, including each RFQ, is written to this sink so the team can open the secure quote link and act as the operator.</p>
      <T head={["To", "Subject", "Status", "Quote link", "Created"]} rows={mail.map((m) => {
        const l = link(m.body);
        const path = l ? l.replace(/^https?:\/\/[^/]+/, "") : null;
        return [m.to_addr, <details key="d"><summary className="cursor-pointer">{m.subject}</summary><pre className="mt-2 whitespace-pre-wrap text-[12px]">{m.body}</pre></details>, m.status.replace(/_/g, " "),
          path ? <a key="l" className="link" href={path}>Open quote form</a> : "", ts(m.created_at)];
      })} empty="No emails recorded." />
    </div>
  );
}
