import type { Metadata } from "next";
import { BookFlow } from "./BookFlow";
import { currentUser, verificationState } from "@/lib/session";
import { getAircraft } from "@/lib/data";
import { parseTrip } from "@/lib/trip";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Request a quote", robots: { index: false } };
type SP = Record<string, string | string[] | undefined>;

export default async function BookPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = parseTrip(sp);
  const slug = typeof sp.aircraft === "string" ? sp.aircraft : "";
  const a = slug ? await getAircraft(slug) : null;
  const user = await currentUser();
  const v = user ? verificationState(user) : null;
  return (
    <div className="wrap max-w-3xl py-8 md:py-12">
      <h1 className="text-[28px] font-semibold tracking-tight md:text-[36px]">Request a quote</h1>
      <p className="muted mt-1">One request reaches certificated operators. Quotes land in your trip.</p>
      <BookFlow
        initial={{ trip: t.trip, pax: t.pax, category: a?.category ?? t.category, legs: t.legs.map((l) => ({ from: l.from, to: l.to, date: l.date, time: l.time ?? "" })) }}
        aircraft={a && a.active ? { slug: a.slug, name: `${a.year ?? ""} ${a.manufacturer} ${a.type}`.trim(), seats: a.seats, category: a.category, photo: a.photos[0] ?? null, sample: a.sample } : null}
        account={{ signedIn: !!user, nextStep: v?.nextStep ?? null, email: user?.email ?? null }}
        resume={sp.resume === "1"}
      />
    </div>
  );
}
