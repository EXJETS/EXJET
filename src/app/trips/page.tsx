import type { Metadata } from "next";
import Link from "next/link";
import { Plane, ChevronRight } from "lucide-react";
import { q } from "@/lib/db";
import { requireUser, verificationState } from "@/lib/session";
import { RFQ_STATUS, TRIP_TYPES, dateShort, statusTone as tone, type Leg } from "@/lib/format";
import { categoryName } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { actorFor, marketplaceEnabled } from "@/lib/mkt/core";
import { myTrips } from "@/lib/mkt/requests";
import { tripStatus, localDateTime } from "@/components/mkt/status";

export const metadata: Metadata = { title: "Trips", robots: { index: false } };
export const dynamic = "force-dynamic";

type Row = { ref: string; trip_type: keyof typeof TRIP_TYPES; legs: Leg[]; passengers: number; category: string | null; status: string; created_at: string; quotes: number };

export default async function Trips() {
  const user = await requireUser("/trips");
  const v = verificationState(user);
  const rows = await q<Row>(
    `select r.ref, r.trip_type, r.legs, r.passengers, r.category, r.status, r.created_at,
       (select count(*)::int from quotes x where x.rfq_id = r.id and x.status in ('offered','accepted')) as quotes
     from rfqs r where r.user_id = $1 order by r.created_at desc`, [user.id]);
  const native = marketplaceEnabled() ? await myTrips(await actorFor(user)) : [];
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = rows.filter((r) => r.status !== "cancelled" && r.status !== "completed" && (r.legs.at(-1)?.date ?? "") >= today);
  const past = rows.filter((r) => !upcoming.includes(r));
  const Card = ({ r }: { r: Row }) => (
    <li>
      <Link href={`/trips/${r.ref}`} className="card flex items-center gap-4 p-4 transition hover:ring-ink lg:p-5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-mist"><Plane size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{r.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}</p>
          <p className="muted truncate text-[14px]">{dateShort(r.legs[0]?.date)} · {TRIP_TYPES[r.trip_type]} · {r.passengers} pax · {categoryName(r.category)}</p>
        </div>
        <div className="hidden text-right sm:block">
          <StatusPill tone={tone(r.status)}>{RFQ_STATUS[r.status]?.label}</StatusPill>
          {r.quotes > 0 && <p className="mt-1 text-[12px] muted">{r.quotes} quote{r.quotes > 1 ? "s" : ""}</p>}
        </div>
        <ChevronRight size={16} className="text-palladium" />
      </Link>
    </li>
  );
  return (
    <div className="wrap max-w-4xl py-8 lg:py-12">
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Trips</h1>
        <Link href="/book" className="btn-primary btn-sm">New request</Link>
      </div>
      {v.nextStep && <div className="mt-5"><Notice tone="warn">Confirm your email and phone codes to send requests. <Link href={v.nextStep} className="font-semibold underline">Continue</Link></Notice></div>}
      {native.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 font-semibold">EXJET trips</h2>
          <ul className="space-y-3">
            {native.map((t) => {
              const st = tripStatus(t);
              return (
                <li key={t.ref}>
                  <Link href={`/trips/${t.ref}`} className="card flex items-center gap-4 p-4 transition hover:ring-ink lg:p-5">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-mist"><Plane size={16} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{t.route ?? (t.kind === "chauffeur" ? "Chauffeur" : "Trip")}</p>
                      <p className="muted truncate text-[14px]">{t.first_depart ? localDateTime(t.first_depart).date : ""} · {t.kind === "chauffeur" ? "Chauffeur" : t.trip_type ? TRIP_TYPES[t.trip_type as keyof typeof TRIP_TYPES] : "Trip"} · {t.ref}</p>
                      <p className="mt-1 sm:hidden"><StatusPill tone={st.tone}>{st.label}</StatusPill></p>
                    </div>
                    <div className="hidden text-right sm:block"><StatusPill tone={st.tone}>{st.label}</StatusPill></div>
                    <ChevronRight size={16} className="text-palladium" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {rows.length === 0 && native.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <Plane size={20} className="mx-auto" />
          <p className="h3 mt-3">No trips yet</p>
          <p className="muted mt-1">Enter your route and choose an aircraft class. Quotes appear here.</p>
          <div className="mt-5 flex justify-center gap-3"><Link href="/book" className="btn-primary">Book a jet</Link><Link href="/search" className="btn-secondary">View the fleet</Link></div>
        </div>
      ) : rows.length === 0 ? null : (
        <>
          <h2 className="mt-8 mb-3 font-semibold">Upcoming and open</h2>
          {upcoming.length ? <ul className="space-y-3">{upcoming.map((r) => <Card key={r.ref} r={r} />)}</ul> : <p className="muted">Nothing upcoming.</p>}
          {past.length > 0 && (<><h2 className="mt-10 mb-3 font-semibold">Past and closed</h2><ul className="space-y-3">{past.map((r) => <Card key={r.ref} r={r} />)}</ul></>)}
        </>
      )}
    </div>
  );
}
