import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, ChevronRight } from "@/components/icons";
import { q } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { dateTime, type Leg } from "@/lib/format";

export const metadata: Metadata = { title: "Inbox", robots: { index: false } };
export const dynamic = "force-dynamic";

type Row = { ref: string; legs: Leg[]; body: string; sender: string; created_at: string };

export default async function Inbox() {
  const user = await requireUser("/inbox");
  const rows = await q<Row>(
    `select distinct on (r.id) r.ref, r.legs, m.body, m.sender, m.created_at
     from rfqs r join messages m on m.rfq_id = r.id where r.user_id = $1
     order by r.id, m.created_at desc`, [user.id]);
  rows.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  return (
    <div className="wrap max-w-3xl py-8 lg:py-12">
      <h1 className="text-[23px] font-display tracking-[0.01em]">Inbox</h1>
      <p className="muted mt-1">Every trip has its own conversation with the charter desk.</p>
      {rows.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <MessageSquare size={20} className="mx-auto" />
          <p className="h3 mt-3">No messages yet</p>
          <p className="muted mt-1">Messages appear once you send a trip request.</p>
          <Link href="/book" className="btn-primary mt-5">Book a jet</Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-platinum">
          {rows.map((r) => (
            <li key={r.ref}>
              <Link href={`/trips/${r.ref}#messages`} className="flex items-center gap-4 py-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist text-[12px] font-semibold">{r.legs[0]?.to}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold">{r.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}</p>
                    <span className="shrink-0 text-[12px] muted">{dateTime(r.created_at)}</span>
                  </div>
                  <p className="muted truncate text-[14px]">{r.sender === "client" ? "You: " : r.sender === "exjet" ? "Desk: " : ""}{r.body}</p>
                </div>
                <ChevronRight size={16} className="text-palladium" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
