import type { Metadata } from "next";
import { BookFlow } from "./BookFlow";
import { currentUser, verificationState } from "@/lib/session";
import { getAircraft } from "@/lib/data";
import { parseTrip } from "@/lib/trip";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a charter", robots: { index: false } };
type SP = Record<string, string | string[] | undefined>;

// Shipment carried over from the Cargo charter search bar.
function parseCargo(v: SP[string]) {
  try {
    const c = JSON.parse(typeof v === "string" ? v : "");
    const n = (x: unknown, max: number) => Math.min(max, Math.max(0, Math.floor(Number(x) || 0)));
    return { weightLb: n(c?.weightLb, 600000), pieces: Math.max(1, n(c?.pieces, 10000)), length: n(c?.length, 2000), width: n(c?.width, 1000), height: n(c?.height, 1000), dg: c?.dg === true };
  } catch { return undefined; }
}

export default async function BookPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = parseTrip(sp);
  const slug = typeof sp.aircraft === "string" ? sp.aircraft : "";
  const a = slug ? await getAircraft(slug) : null;
  const user = await currentUser();
  const v = user ? verificationState(user) : null;
  return (
    <>
    <BookFlow
        initial={{ service: sp.service === "airliner" || sp.service === "cargo" ? sp.service : "jet", trip: t.trip, pax: t.pax, category: a?.category ?? t.category, legs: t.legs.map((l) => ({ from: l.from, to: l.to, date: l.date, time: l.time ?? "" })), bags: t.bags ?? "", cargo: parseCargo(sp.cargo) }}
        aircraft={a && a.active ? { slug: a.slug, name: `${a.year ?? ""} ${a.manufacturer} ${a.type}`.trim(), seats: a.seats_confirmed === false ? 0 : a.seats, category: a.category, photo: a.photos[0] ?? null, sample: a.sample } : null}
        account={{ signedIn: !!user, nextStep: v?.nextStep ?? null, email: user?.email ?? null, approval: v?.approval ?? null }}
        resume={sp.resume === "1"}
      />
    </>
  );
}
