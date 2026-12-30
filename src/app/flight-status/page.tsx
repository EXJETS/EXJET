import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/lib/session";
import { XFTabs } from "@/components/x/XBookBox";
import { XI } from "@/components/x/icons";
import { CodeForm, StatusCard } from "@/components/x/TripPanels";
import { cleanCode, myTripRows } from "@/components/x/tripLookup";
import { usToday } from "@/lib/today";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Flight status", description: "Status of your EXJET flight: schedule, aircraft and crew confirmation, departure and arrival.", alternates: { canonical: "/flight-status" } };

export default async function FlightStatus({ searchParams }: { searchParams: Promise<{ code?: string; last?: string }> }) {
  const sp = await searchParams;
  const code = cleanCode(sp.code);
  const user = await currentUser();
  const rows = await myTripRows(user);
  const today = usToday();
  const hit = code ? rows.find((r) => r.ref.toUpperCase() === code) : rows.find((r) => r.status !== "cancelled" && (r.legs.at(-1)?.date ?? "") >= today);
  const r = hit;
  return (
    <>
      <div className="x-bk"><div className="x-wrap"><XFTabs on="status" /></div></div>
      <div className="x-wrap x-pg">
        <div className="x-ph2"><div className="x-cap">Flight status</div><h1>{r ? `${r.ref} · ${r.legs[0]?.from} to ${r.legs.at(-1)?.to}` : "Track your flight"}</h1>{!r && <p>Schedule, crew and aircraft, departure and arrival.</p>}</div>
        {code && !hit && <p className="x-err" role="alert">{user ? `No trip ${code} on this account.` : `Sign in with the account that booked ${code} to see its status.`}</p>}
        {r ? <StatusCard r={r} /> : <CodeForm action="/flight-status" code={code} last={sp.last} label="Show status" />}
        {r && <p style={{ marginTop: 20 }}><Link href={`/trips/${r.ref}`} className="x-lnk">Open the trip<XI n="cr" style={{ width: 16, height: 16 }} /></Link></p>}
        {!user && <p className="x-note"><XI n="info" />Flights on your account show here once you <Link href="/login?next=/flight-status" className="x-lnk">sign in</Link>.</p>}
      </div>
    </>
  );
}
