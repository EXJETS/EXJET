import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { XFTabs } from "@/components/x/XBookBox";
import { XI } from "@/components/x/icons";
import { CodeForm, TripCard } from "@/components/x/TripPanels";
import { cleanCode, myTripRows } from "@/components/x/tripLookup";
import { usToday } from "@/lib/today";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Passengers", description: "Passenger details for your EXJET charter: names, ID and bags, then your trip confirmation.", alternates: { canonical: "/check-in" } };

export default async function CheckIn({ searchParams }: { searchParams: Promise<{ code?: string; last?: string }> }) {
  const sp = await searchParams;
  const code = cleanCode(sp.code);
  const user = await currentUser();
  const rows = await myTripRows(user);
  const today = usToday();
  const upcoming = rows.filter((r) => r.status !== "cancelled" && (r.legs.at(-1)?.date ?? "") >= today);
  const hit = code ? rows.find((r) => r.ref.toUpperCase() === code) : undefined;
  if (hit) redirect(`/trips/${hit.ref}#checkin`);
  return (
    <>
      <div className="x-bk"><div className="x-wrap"><XFTabs on="checkin" /></div></div>
      <div className="x-wrap x-pg">
        <div className="x-ph2"><div className="x-cap">Passengers</div><h1>Passenger details</h1><p>Names, ID and bags for the manifest. Due 24 hours before departure.</p></div>
        {code && <p className="x-err" role="alert">{user ? `No trip ${code} on this account.` : `Sign in with the account that booked ${code} to add passengers.`}</p>}
        <CodeForm action="/check-in" code={code} last={sp.last} label="Find my flight" />
        {user ? (
          upcoming.length > 0 && <div className="x-blk" style={{ marginTop: 30 }}><h2>Your upcoming flights</h2><div className="x-tl2">{upcoming.map((r) => <TripCard key={r.ref} r={r} href={`/trips/${r.ref}#checkin`} />)}</div></div>
        ) : (
          <p className="x-note"><XI n="info" />Trips booked on your account show here once you <Link href="/login?next=/check-in" className="x-lnk">sign in</Link>.</p>
        )}
        <ul className="x-ul" style={{ marginTop: 28 }}>
          <li><XI n="ccheck" /><span><b>Names match ID.</b> TSA Secure Flight checks every traveler.</span></li>
          <li><XI n="ccheck" /><span><b>Bags fit the hold.</b> Ski gear and golf bags counted.</span></li>
          <li><XI n="ccheck" /><span><b>Arrive 15 minutes early.</b> Drive to the aircraft at the FBO.</span></li>
        </ul>
      </div>
    </>
  );
}
