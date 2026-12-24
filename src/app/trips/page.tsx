import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "@/components/icons";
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
import { AppPage, PageTitle, SectionHead, jetPhoto } from "@/components/mkt/ui";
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
      <Link href={`/trips/${r.ref}`} className="flex min-h-16 items-center gap-3 rounded-lg bg-white p-4 ring-1 ring-line transition hover:ring-silver">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist"><JetProfile size={16} aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{r.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}</p>
          <p className="truncate text-[13px] text-graphite">{dateShort(r.legs[0]?.date)} · {TRIP_TYPES[r.trip_type]} · {r.passengers} pax · {categoryName(r.category)}</p>
        </div>
        <StatusPill tone={tone(r.status)}>{RFQ_STATUS[r.status]?.label}</StatusPill>
      </Link>
    </li>
  );
  return (
    <>
    <div className="x-bk"><div className="x-wrap"><XFTabs on="trips" /></div></div>
    <AppPage>
      <PageTitle title="My trips" aside={<Link href="/book" aria-label="New request" className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white"><Plus size={20} aria-hidden /></Link>} />
      {v.nextStep && <div className="mt-4"><Notice tone="warn">Confirm your email and phone codes to send requests. <Link href={v.nextStep} className="font-semibold underline">Continue</Link></Notice></div>}
      {native.length > 0 && (
        <ul className="mt-5 space-y-6">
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
                <Link href={`/trips/${t.ref}`} className="block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-mist">
                    {t.kind === "chauffeur" ? (
                      <div className="grid h-full w-full place-items-center bg-mist"><JetChauffeur size={44} strokeWidth={1.25} className="text-charcoal" aria-hidden /></div>
                    ) : <FitImg src={jetPhoto(null, t.category_pref)} alt="" frame={16 / 10} />}
                    <span className="absolute left-3 top-3"><StatusPill tone={st.tone}>{st.label}</StatusPill></span>
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[18px] font-semibold tracking-tight">{title}</p>
                      <p className="truncate text-[14px] text-graphite">{sub}</p>
                    </div>
                    <ChevronRight size={18} className="mt-1 shrink-0 text-palladium" aria-hidden />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {rows.length === 0 && native.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-mist p-8 text-center">
          <JetProfile size={22} className="mx-auto" aria-hidden />
          <p className="mt-3 text-[18px] font-semibold">No trips yet</p>
          <p className="mt-1 text-[14px] text-graphite">Enter your route and choose an aircraft class. Quotes appear here, with any hotel, car or chauffeur you add.</p>
          <div className="mt-5 grid gap-2 sm:flex sm:justify-center"><Link href="/book" className="btn-primary h-12! rounded-lg!">Book a jet</Link><Link href="/trip-bundle" className="btn-secondary h-12! rounded-lg!">Trip bundle</Link></div>
        </div>
      ) : rows.length === 0 ? null : (
        <>
          {upcoming.length > 0 && <><SectionHead title={native.length ? "Requests" : "Upcoming"} /><ul className="space-y-2">{upcoming.map((r) => <Card key={r.ref} r={r} />)}</ul></>}
          {past.length > 0 && <><SectionHead title="Past" /><ul className="space-y-2">{past.map((r) => <Card key={r.ref} r={r} />)}</ul></>}
        </>
      )}
    </AppPage>
    </>
  );
}
