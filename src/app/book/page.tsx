import type { Metadata } from "next";
import { BookFlow } from "./BookFlow";
import { currentUser, verificationState } from "@/lib/session";
import { getAircraft } from "@/lib/data";
import { parseTrip } from "@/lib/trip";
import { parseService } from "@/lib/services";
import { ServicesRow } from "@/components/ServicesRow";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a charter", robots: { index: false } };
type SP = Record<string, string | string[] | undefined>;

export default async function BookPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = parseTrip(sp);
  const slug = typeof sp.aircraft === "string" ? sp.aircraft : "";
  const a = slug ? await getAircraft(slug) : null;
  const user = await currentUser();
  const v = user ? verificationState(user) : null;
  const svc = a ? "jet" : parseService(sp.service);
  return (
    <>
    <div className="wrap pt-3 lg:pt-6"><ServicesRow active={svc === "airliner" ? "group" : svc === "jet" ? "jet" : null} /></div>
    <BookFlow
        initial={{ service: a ? "jet" : parseService(sp.service), trip: t.trip, pax: t.pax, category: a?.category ?? t.category, legs: t.legs.map((l) => ({ from: l.from, to: l.to, date: l.date, time: l.time ?? "" })) }}
        aircraft={a && a.active ? { slug: a.slug, name: `${a.year ?? ""} ${a.manufacturer} ${a.type}`.trim(), seats: a.seats, category: a.category, photo: a.photos[0] ?? null, sample: a.sample } : null}
        account={{ signedIn: !!user, nextStep: v?.nextStep ?? null, email: user?.email ?? null, approval: v?.approval ?? null }}
        resume={sp.resume === "1"}
      />
    </>
  );
}
