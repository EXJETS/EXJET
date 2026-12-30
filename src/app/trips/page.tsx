import { CONCIERGE_SHOWN } from "@/lib/site-services";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "@/components/icons";
import { JetChauffeur, JetProfile } from "@/components/icons";
import { q } from "@/lib/db";
import { requireUser, verificationState } from "@/lib/session";
import { RFQ_STATUS, TRIP_TYPES, dateShort, statusTone as tone, type Leg } from "@/lib/format";
import { categoryName } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { actorFor, marketplaceEnabled } from "@/lib/mkt/core";
import { myTrips } from "@/lib/mkt/requests";
import { tripStatus, localDateTime } from "@/components/mkt/status";
import { jetPhoto } from "@/components/mkt/ui";
import { XHead } from "@/components/x/page";
import { XFTabs } from "@/components/x/XBookBox";
import { FitImg } from "@/components/FitImg";
import { usToday } from "@/lib/today";

export const metadata: Metadata = { title: "Trips", robots: { index: false } };
export const dynamic = "force-dynamic";

type Row = { ref: string; trip_type: keyof typeof TRIP_TYPES; legs: Leg[]; passengers: number; category: string | null; status: string; created_at: string; quotes: number };

const shortDate = (s: string) => localDateTime(s).date.replace(/^\w+, /, "");

export default async function Trips() {
  const user = await requireUser("/trips");
  const v = verificationState(user);
  const rows = await q<Row>(
    `select r.ref, r.trip_type, r.legs, r.passengers, r.category, r.status, r.created_at,
       (select count(*)::int from quotes x where x.rfq_id = r.id and x.status in ('offered','accepted')) as quotes
     from rfqs r where r.user_id = $1 order by r.created_at desc`, [user.id]);
  const native = marketplaceEnabled() ? await myTrips(await actorFor(user)) : [];
  const today = usToday();
  const upcoming = rows.filter((r) => r.status !== "cancelled" && r.status !== "completed" && (r.legs.at(-1)?.date ?? "") >= today);
  const past = rows.filter((r) => !upcoming.includes(r));
  const Card = ({ r }: { r: Row }) => (
    <li>
      <Link href={`/trips/${r.ref}`} className="e-trow">
        <span className="e-tic"><JetProfile size={16} aria-hidden /></span>
        <div className="e-tmain">
          <p>{r.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}</p>
          <small>{dateShort(r.legs[0]?.date)} · {TRIP_TYPES[r.trip_type]} · {r.passengers} pax · {categoryName(r.category)}{r.quotes ? ` · ${r.quotes} quote${r.quotes === 1 ? "" : "s"}` : ""}</small>
        </div>
        <StatusPill tone={tone(r.status)}>{RFQ_STATUS[r.status]?.label}</StatusPill>
        <ChevronRight size={16} className="e-tgo" aria-hidden />
      </Link>
    </li>
  );
  return (
    <>
    <div className="x-bk"><div className="x-wrap"><XFTabs on="trips" /></div></div>
    <XHead cap="Trips" title="My trips" intro={CONCIERGE_SHOWN ? "Requests, quotes and booked flights, with any hotel, car or chauffeur you add." : "Requests, quotes and booked flights."}
      actions={<><Link href="/book" className="e-btn">New request</Link>{CONCIERGE_SHOWN ? <Link href="/trip-bundle" className="e-btn e-ol">Trip bundle</Link> : <Link href="/empty-legs" className="e-btn e-ol">Confirmed one ways</Link>}</>} />
    <div className="e-wrap e-trips">
      {v.nextStep && <Notice tone="warn">Confirm your email and phone codes to send requests. <Link href={v.nextStep} className="font-semibold underline">Continue</Link></Notice>}
      {native.length > 0 && (
        <ul className="e-tcards">
          {native.map((t) => {
            const st = tripStatus(t);
            const c = t.cities ?? [];
            const round = c.length === 4 && c[0] === c[3] && c[1] === c[2];
            const ride = t.first_ride?.split("|");
            const title = t.kind === "chauffeur" ? (ride ? `${ride[0]}` : "Chauffeur") : round ? `${c[0]} to ${c[1]}` : c.filter((x, i) => i === 0 || x !== c[i - 1]).join(" to ") || "Private jet";
            const when = t.first_depart ? (t.last_depart && t.last_depart !== t.first_depart ? `${shortDate(t.first_depart)} to ${shortDate(t.last_depart)}` : localDateTime(t.first_depart).date) : ride ? `${localDateTime(ride[1]).date}, ${localDateTime(ride[1]).time}` : "";
            const sub = [t.kind === "chauffeur" ? `Chauffeur${ride?.[2] ? ` at ${ride[2]}` : ""}` : round ? "Round trip" : "Private jet", when, t.passengers ? `${t.passengers} pax` : null].filter(Boolean).join(" · ");
            return (
              <li key={t.ref}>
                <Link href={`/trips/${t.ref}`} className="e-tcard">
                  <div className="e-tph">
                    {t.kind === "chauffeur" ? (
                      <div className="e-tph0"><JetChauffeur size={44} strokeWidth={1.25} className="text-charcoal" aria-hidden /></div>
                    ) : <FitImg src={jetPhoto(null, t.category_pref)} alt="" frame={16 / 10} />}
                    <span className="e-tst"><StatusPill tone={st.tone}>{st.label}</StatusPill></span>
                  </div>
                  <div className="e-tbody">
                    <div><p>{title}</p><small>{sub}</small></div>
                    <ChevronRight size={18} aria-hidden />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {rows.length === 0 && native.length === 0 ? (
        <div className="e-tempty">
          <span className="e-tic"><JetProfile size={20} aria-hidden /></span>
          <h2>No trips yet</h2>
          <p>{CONCIERGE_SHOWN ? "Enter your route and choose an aircraft class. Quotes appear here, with any hotel, car or chauffeur you add." : "Enter your route and choose an aircraft class. Quotes appear here."}</p>
          <div className="e-acts"><Link href="/book" className="e-btn">Book a jet</Link>{CONCIERGE_SHOWN ? <Link href="/trip-bundle" className="e-btn e-ol">Trip bundle</Link> : <Link href="/empty-legs" className="e-btn e-ol">Confirmed one ways</Link>}</div>
        </div>
      ) : rows.length === 0 ? null : (
        <>
          {upcoming.length > 0 && <><h2 className="e-th">{native.length ? "Requests" : "Upcoming"}<span>{upcoming.length}</span></h2><ul className="e-tlist">{upcoming.map((r) => <Card key={r.ref} r={r} />)}</ul></>}
          {past.length > 0 && <><h2 className="e-th">Past<span>{past.length}</span></h2><ul className="e-tlist">{past.map((r) => <Card key={r.ref} r={r} />)}</ul></>}
        </>
      )}
    </div>
    </>
  );
}
