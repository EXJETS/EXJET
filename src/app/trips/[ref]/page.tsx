import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { FET_US } from "@/lib/member-savings";
import { RfqSubmitted } from "@/components/x/RfqSubmitted";
import type { Metadata } from "next";
import { ADDON_LABEL, SERVICE_LABEL, cargoSummary, parseService, serviceClassName, type CargoDetails } from "@/lib/services";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Check, Send, ShieldCheck } from "@/components/icons";
import { CabinSeat, JetProfile } from "@/components/icons";
import { q, one } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { RFQ_STATUS, TRIP_TYPES, dateShort, dateTime, money, statusTone, type Leg } from "@/lib/format";
import { categoryName, deskFor } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { acceptQuote, sendMessage, cancelRequest } from "./actions";
import { NativeTrip } from "./NativeTrip";
import { RoutePair } from "@/components/Iata";
import { TripConcierge } from "@/components/x/TripConcierge";

export const metadata: Metadata = { title: "Trip", robots: { index: false } };
export const dynamic = "force-dynamic";

type Rfq = { id: string; ref: string; trip_type: keyof typeof TRIP_TYPES; legs: Leg[]; passengers: number; category: string | null; bags: Record<string, number>; pets: boolean; types: string[] | null; addons: string[] | null; notes: string | null; status: string; created_at: string; sla_due_at: string | null; aircraft_type: string | null; aircraft_slug: string | null; service: string | null; cargo: CargoDetails | null };
type Quote = { id: string; aircraft_type: string; category: string | null; year: number | null; seats: number | null; operator_name: string | null; safety_tier: string | null; price_cents: string; taxes_cents: string; valid_until: string | null; status: string };
type Msg = { id: string; sender: "client" | "exjet" | "system"; body: string; created_at: string };

const TIMELINE = ["Request sent", "Sourcing aircraft", "Quotes ready", "Quote accepted", "Contract and payment", "Trip complete"];
const ERRORS: Record<string, string> = {
  agree: "Tick the box to confirm you have read the quote terms.",
  quote: "That quote is no longer available.",
  expired: "That quote expired. Message the desk for an updated price.",
  cancel: "This trip can no longer be withdrawn online. Message the desk.",
};

export default async function TripPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ err?: string; new?: string; accepted?: string; ok?: string; sort?: string; flight?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  if (/^TRP-/.test(ref)) return <NativeTrip tripRef={ref} sp={sp as { ok?: string; err?: string; new?: string; sort?: string; flight?: string }} />;
  const user = await requireUser(`/trips/${ref}`);
  const rfq = await one<Rfq>(
    `select r.*, a.type as aircraft_type, a.slug as aircraft_slug from rfqs r left join aircraft a on a.id = r.aircraft_id
     where r.ref = $1 and r.user_id = $2`, [ref, user.id]);
  if (!rfq) notFound();
  const svc = parseService(rfq.service);
  const clsName = svc === "jet" ? categoryName(rfq.category) : (serviceClassName(svc, rfq.category) ?? "Any class");
  const [quotes, msgs] = await Promise.all([
    q<Quote>("select * from quotes where rfq_id = $1 order by (status = 'accepted') desc, price_cents asc", [rfq.id]),
    q<Msg>("select * from messages where rfq_id = $1 order by created_at asc", [rfq.id]),
  ]);
  const step = RFQ_STATUS[rfq.status]?.step ?? 0;
  const open = ["submitted", "sourcing", "quoted"].includes(rfq.status);

  return (
    <div className="wrap max-w-5xl py-6 lg:py-10">
      <Link href="/trips" className="inline-flex items-center gap-1 text-[14px] font-semibold"><ChevronLeft size={16} /> Trips</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Trip {rfq.ref}</p>
          <h1 className="mt-1 text-[20px] lg:text-[24px] font-semibold tracking-[-0.01em]">{rfq.legs.map((l) => `${l.from} to ${l.to}`).join(", ")}</h1>
          <p className="muted mt-1">{SERVICE_LABEL[svc]} · {TRIP_TYPES[rfq.trip_type]} · {svc === "cargo" ? `${rfq.cargo?.weightLb.toLocaleString() ?? 0} lb` : `${rfq.passengers} passengers`} · {rfq.aircraft_type ?? clsName}</p>
        </div>
        <StatusPill tone={statusTone(rfq.status)}>{RFQ_STATUS[rfq.status]?.label}</StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {sp.new && (svc === "jet" ? <RfqSubmitted refCode={rfq.ref} desk={deskFor(svc)} /> : <Notice tone="ok">Request sent to our {deskFor(svc).name} at {deskFor(svc).email}. We are sourcing aircraft now and you will get an email as each quote arrives.</Notice>)}
        {sp.accepted && <Notice tone="ok">Quote accepted. The operator's charter contract in your name and the payment link come next, here and by email.</Notice>}
        {sp.err && ERRORS[sp.err] && <Notice tone="bad">{ERRORS[sp.err]}</Notice>}
      </div>

      {rfq.status !== "cancelled" && (
        <ol className="mt-6 grid grid-cols-6 gap-1.5" aria-label="Trip progress">
          {TIMELINE.map((t, i) => (
            <li key={t}>
              <span className={`block h-1.5 rounded-full ${i < step ? "bg-ink" : "bg-platinum"}`} />
              <span className={`mt-2 hidden text-[12px] font-semibold lg:block ${i === step - 1 ? "text-ink" : "text-palladium"}`}>{t}</span>
            </li>
          ))}
        </ol>
      )}
      {rfq.status !== "cancelled" && step > 0 && <p className="mt-2 text-[12px] font-semibold text-ink lg:hidden">Step {step} of {TIMELINE.length}: {TIMELINE[step - 1]}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="h3">Quotes</h2>
            {quotes.length === 0 ? (
              <div className="card mt-3 p-6">
                <p className="font-semibold">{open ? "Operators are quoting your trip" : "No quotes on this trip"}</p>
                {open && rfq.sla_due_at && <p className="muted mt-1 text-[14px]">Our target for first quotes is {dateTime(rfq.sla_due_at)}.</p>}
              </div>
            ) : (
              <ul className="mt-3 space-y-3">
                {quotes.map((x) => {
                  const total = Number(x.price_cents) + Number(x.taxes_cents);
                  return (
                    <li key={x.id} className={`card p-5 ${x.status === "accepted" ? "ring-2 ring-ink" : ""}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[17px] font-semibold">{x.year ? `${x.year} ` : ""}{x.aircraft_type}</p>
                          <p className="muted text-[14px]">{categoryName(x.category)}{x.seats ? ` · ${x.seats} seats` : ""}</p>
                          <p className="mt-2 inline-flex items-center gap-1.5 text-[13px]"><ShieldCheck size={15} /> {x.operator_name ?? "Certificated operator"}{x.safety_tier ? `, ${x.safety_tier}` : ""}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[22px] font-semibold">{money(total)}</p>
                          <p className="muted text-[12px]">{money(x.price_cents)} plus {money(x.taxes_cents)} taxes and fees</p>
                          <p className="muted text-[12px]">Point to point, positioning included. {FET_US}.</p>
                          {x.valid_until && <p className="muted text-[12px]">Valid until {dateTime(x.valid_until)}</p>}
                        </div>
                      </div>
                      {x.status === "offered" && open && (
                        <form action={acceptQuote} className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <input type="hidden" name="ref" value={rfq.ref} />
                          <input type="hidden" name="quote" value={x.id} />
                          <label className="flex gap-2 text-[13px] text-charcoal"><input type="checkbox" name="agree" required className="mt-0.5 h-4 w-4 shrink-0 accent-black" /><span>I understand this operator flies the trip and holds operational control, and that cancellation follows the operator's contract.</span></label>
                          <button className="btn-primary btn-sm shrink-0">Accept quote</button>
                        </form>
                      )}
                      {x.status !== "offered" && <p className="mt-3"><StatusPill tone={x.status === "accepted" ? "ok" : "neutral"}>{x.status === "accepted" ? "Accepted" : x.status === "expired" ? "Expired" : "Not selected"}</StatusPill></p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section id="messages">
            <h2 className="h3">Messages</h2>
            <div className="card mt-3 p-4 lg:p-5">
              <ul className="space-y-3">
                {msgs.map((m) => (
                  <li key={m.id} className={`flex ${m.sender === "client" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-lg px-4 py-2.5 text-[14px] leading-relaxed ${m.sender === "client" ? "bg-ink text-white" : m.sender === "exjet" ? "bg-mist" : "bg-white ring-1 ring-line text-charcoal"}`}>
                      <p className={`text-[11px] font-semibold uppercase tracking-wider ${m.sender === "client" ? "text-white/60" : "text-palladium"}`}>{m.sender === "client" ? "You" : m.sender === "exjet" ? "EXJET desk" : "Update"} · {dateTime(m.created_at)}</p>
                      <p className="mt-0.5 whitespace-pre-wrap">{m.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {rfq.status !== "cancelled" && (
                <form action={sendMessage} className="mt-4 flex gap-2 border-t border-line pt-4">
                  <input type="hidden" name="ref" value={rfq.ref} />
                  <label className="sr-only" htmlFor="msg">Message</label>
                  <input id="msg" name="body" maxLength={4000} required placeholder={`Message the ${deskFor(svc).name}`} className="field" />
                  <button aria-label="Send message" className="btn-primary h-12 w-12 shrink-0 px-0"><Send size={16} /></button>
                </form>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="font-semibold">Itinerary</h2>
            <ol className="mt-3 space-y-3">
              {rfq.legs.map((l, i) => (
                <li key={i} className="flex gap-3 text-[14px]">
                  <JetProfile size={16} className="mt-0.5 shrink-0" />
                  <div><RoutePair tone="status" from={l.from} to={l.to} /><p className="muted">{dateShort(l.date)}{l.time ? ` at ${l.time} local` : ""}</p></div>
                </li>
              ))}
            </ol>
            <div className="mt-4 space-y-1 border-t border-line pt-4 text-[14px]">
              {svc === "cargo" ? <p>{cargoSummary(rfq.cargo)}</p> : <p className="flex items-center gap-2"><CabinSeat size={16} /> {rfq.passengers} passengers</p>}
              {Object.keys(rfq.bags).length > 0 && <p className="muted">Bags: {Object.entries(rfq.bags).map(([k, n]) => `${n} ${n === 1 ? k.toLowerCase().replace(/ bags$/, " bag") : k.toLowerCase()}`).join(", ")}</p>}
              {rfq.pets && <p className="muted">Traveling with a pet</p>}
              {rfq.types?.length ? <p className="muted">Preferred types: {rfq.types.join(", ")}</p> : null}
              {rfq.addons?.length ? <p className="muted">Add ons: {rfq.addons.map((x) => ADDON_LABEL[x] ?? x).join(", ")}</p> : null}
              {rfq.notes && <p className="muted">Notes: {rfq.notes}</p>}
            </div>
          </div>
          {rfq.status !== "cancelled" && svc === "jet" && CONCIERGE_SHOWN && <TripConcierge tripRef={rfq.ref} legs={rfq.legs} pax={rfq.passengers} userId={user.id} email={user.email} />}
          <div className="card p-5 text-[13px] leading-relaxed text-charcoal">
            <p className="flex items-center gap-2 font-semibold text-ink"><Check size={15} /> What happens next</p>
            <p className="mt-2">When you accept a quote, the operator issues its charter agreement naming you as the client. Payment and cancellation terms are in that contract. EXJET arranges the booking and does not operate the flight.</p>
          </div>
          {open && (
            <form action={cancelRequest}>
              <input type="hidden" name="ref" value={rfq.ref} />
              <button className="btn-ghost btn-sm w-full text-bad">Withdraw request</button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
