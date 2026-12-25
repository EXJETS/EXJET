// Building blocks shared by the trip page and the checkout steps.
import { dateShort, dateTime } from "@/lib/format";
import { bagsLine } from "@/lib/bags";
import Link from "next/link";
import { FileText, CreditCard, Landmark, MapPin, Gift, PenLine, MessageSquare, Send, Check } from "@/components/icons";
import { type IconType, JetChauffeur, JetProfile, JetStay } from "@/components/icons";
import { formatMoney } from "@/lib/mkt/money";
import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { localDateTime, PAYMENT_LABEL, ts } from "@/components/mkt/status";
import { Panel, Rows, Disclosure, CardRow, PhotoCard, kindIcon, dayLabel } from "@/components/mkt/ui";
import { addCarAction, reviewPriceAction, signAction, payAction, receiptAction, changeAction, hotelAction, perkAction } from "./native-actions";
import type { TripData } from "./trip-data";
import { nextStep } from "./trip-data";

/** One clear next step at the top of the trip. */
export function NextStepCard({ d }: { d: TripData }) {
  const n = nextStep(d);
  if (!n) return null;
  const dark = n.tone === "action";
  return (
    <div className={`mt-5 flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between ${dark ? "bg-navy text-white" : "bg-mist"}`}>
      <div className="min-w-0">
        <p className={`text-[12px] font-medium uppercase tracking-[0.08em] ${dark ? "text-[#9BA6B3]" : "text-graphite"}`}>Next step</p>
        <p className="mt-1 text-[19px] font-semibold tracking-[-0.01em]">{n.title}</p>
        <p className={`mt-1 text-[14px] leading-snug ${dark ? "text-[#d5dbe5]" : "text-graphite"}`}>{n.body}</p>
      </div>
      {n.href && n.cta && <Link href={n.href} className={`btn h-12! shrink-0 rounded-lg! px-6! text-[15px]! ${dark ? "bg-white text-ink hover:bg-mist" : "btn-primary"}`}>{n.cta}</Link>}
    </div>
  );
}

type Item = { key: string; at: string; icon: IconType; title: React.ReactNode; sub: React.ReactNode; detail?: React.ReactNode; state: "done" | "now" | "later" };

/** The whole trip on one vertical timeline: request, flights, cars and stays. */
export function TripTimeline({ d }: { d: TripData }) {
  const { request, legs, view, hosp, trip, liveQuotes, b } = d;
  const items: Item[] = [];
  const created = new Date(trip.created_at as unknown as string);
  items.push({ key: "req", at: "0", icon: Send, title: "Request sent", sub: dateShort(created), state: "done",
    detail: d.prefs.length && !b ? <ul className="mt-1 space-y-0.5 text-[13px] text-charcoal">{d.prefs.map((x) => <li key={x}>{x}</li>)}</ul> : null });
  if (trip.kind === "charter") {
    items.push({ key: "quotes", at: "1", icon: Check, title: b ? "Jet selected" : liveQuotes ? `${liveQuotes} quote${liveQuotes > 1 ? "s" : ""} ready` : "Collecting quotes", sub: b ? (d.selected ? `${d.selected.aircraft.manufacturer} ${d.selected.aircraft.model} · ${d.selected.carrier.name}` : "Selected") : request?.status === "submitted" ? "EXJET is reviewing your request" : "Operators reply one by one", state: b || liveQuotes ? "done" : "now" });
  }
  const confirmed = b?.booking_status === "confirmed" || b?.booking_status === "completed";
  for (const l of legs) {
    const s = view?.schedule.find((x) => x.seq === l.seq);
    const dp = localDateTime(s?.depart_local ?? l.departLocal);
    const ar = s ? localDateTime(s.arrive_local) : null;
    const fbo = (view?.fbos.filter((f) => f.leg_seq === l.seq) ?? []).sort((x, y) => (x.side === "departure" ? 0 : 1) - (y.side === "departure" ? 0 : 1));
    items.push({
      key: `leg${l.seq}`, at: `2${s?.depart_local ?? l.departLocal}`, icon: JetProfile, state: confirmed ? "now" : "later",
      title: <span>{l.from.city} <span className="font-normal text-graphite">{l.from.code}</span> to {l.to.city} <span className="font-normal text-graphite">{l.to.code}</span></span>,
      sub: `${dp.date} · ${dp.time}${ar ? ` to ${ar.time}` : ""} · ${l.passengers} passengers · ${bagsLine(l.luggage)}`,
      detail: fbo.length ? fbo.map((f) => (
        <p key={f.side} className="mt-1.5 flex gap-1.5 text-[13px] text-charcoal"><MapPin size={14} className="mt-0.5 shrink-0 text-graphite" aria-hidden />
          <span>{f.side === "departure" ? "Departs" : "Arrives"} {f.name}{f.status === "confirmed" ? (f.pickup_instructions ? `. ${f.pickup_instructions}` : "") : ", to be confirmed"}</span></p>
      )) : !ar ? <p className="mt-1 text-[12px] text-graphite">{b ? "Arrival time follows the operator's confirmation" : liveQuotes ? "Arrival time is on each quote" : "Arrival time comes with the quote"}</p> : null,
    });
  }
  for (const r of view?.rides ?? []) {
    const pd = localDateTime(r.pickup_local);
    items.push({ key: r.ref, at: `2${r.pickup_local}`, icon: JetChauffeur, state: r.status === "confirmed" ? "now" : "later", title: r.vehicle,
      sub: `${pd.date}, ${pd.time} · ${r.partner} · ${r.included_with_charter ? "Included" : formatMoney(r.traveler_price_minor, r.currency)}`,
      detail: <p className="mt-1 text-[13px] text-charcoal">{r.status === "confirmed" ? "Confirmed" : "Requested"} · {r.pickup.pickupStatus === "confirmed" ? r.pickup.exactPickup : r.pickup.address ?? `${r.pickup.airport}, exact pickup shared once the partner confirms`}</p> });
  }
  for (const h of hosp) {
    items.push({ key: h.ref, at: `2${h.start_date}T23:59`, icon: JetStay, state: h.status === "confirmed" ? "now" : "later", title: h.name, sub: `${dayLabel(h.start_date)} · ${h.guests} guests`,
      detail: h.status === "quoted" ? <Link className="mt-2 inline-flex text-[13px] font-medium underline underline-offset-4" href={`/stays?request=${h.ref}`}>Review quote</Link> : <p className="mt-1 text-[13px] text-graphite">{h.status === "confirmed" ? "Confirmed" : h.status === "requested" ? "Requested" : h.status}</p> });
  }
  items.sort((a, b) => a.at.localeCompare(b.at));
  return (
    <ol className="relative">
      {items.map((it, i) => {
        const I = it.icon;
        return (
          <li key={it.key} className="relative grid grid-cols-[40px_1fr] gap-x-3 pb-6 last:pb-0">
            {i < items.length - 1 && <span aria-hidden className="absolute left-[19px] top-10 bottom-0 w-px bg-platinum" />}
            <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full ${it.state === "done" ? "bg-navy text-white" : it.state === "now" ? "bg-white text-ink ring-2 ring-ink" : "bg-white text-graphite ring-1 ring-line"}`}><I size={17} aria-hidden /></span>
            <div className="min-w-0 pt-1">
              <p className="font-medium leading-snug">{it.title}</p>
              <p className="text-[14px] text-graphite">{it.sub}</p>
              {it.detail}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function PricePanel({ d }: { d: TripData }) {
  const { checkout, b } = d;
  if (!checkout || !b) return null;
  return (
    <Panel>
      <Rows
        rows={[
          ...checkout.lines.map((l) => ({ label: l.label, value: l.included ? "Included" : formatMoney(l.minor, checkout.currency), muted: l.kind === "tax" })),
          { label: `EXJET fee (${Number(checkout.fee_bps) / 100}%)`, value: formatMoney(checkout.fee_minor, checkout.currency) },
          ...(checkout.tax_status !== "provided" ? [{ label: <span className="text-warn">Taxes</span>, value: <span className="text-warn">Under review</span> }] : []),
        ]}
        total={{ label: "Total", value: formatMoney(checkout.total_minor, checkout.currency) }}
      />
      {checkout.fx && <p className="mt-2 text-[13px] text-graphite">You pay {formatMoney(checkout.pay_total_minor, checkout.pay_currency)} at {(checkout.fx.ratePpm / 1e6).toFixed(6)} {checkout.fx.to} per {checkout.fx.from}, sandbox rate as of {checkout.fx.asOf.slice(0, 16).replace("T", " ")} UTC.</p>}
      <p className="mt-3 text-[13px] text-graphite">One fee only, with no card surcharge.{b.payment_status === "unpaid" ? ` Price held until ${dateTime(checkout.valid_until)}.` : ""}</p>
      {(d.expiredCheckout || checkout.status !== "open") && b.payment_status === "unpaid" && (
        <form action={reviewPriceAction} className="mt-3"><input type="hidden" name="bookingRef" value={b.ref} /><button className="btn-secondary h-12! w-full rounded-lg!">Get the latest price</button></form>
      )}
    </Panel>
  );
}

export function CarSection({ d }: { d: TripData }) {
  const { carChoices, b, trip } = d;
  if (!CONCIERGE_SHOWN) return null; // Dec 25 2026: cars hidden with the concierge, not deleted.
  if (!b || b.kind !== "charter") return null;
  if (!carChoices.length) {
    const hasCar = (d.view?.rides.length ?? 0) > 0;
    return <Panel><p className="flex items-center gap-2 font-medium"><JetChauffeur size={17} aria-hidden /> {hasCar ? "Car added" : "Chauffeur"}</p><p className="mt-1 text-[14px] text-graphite">{hasCar ? "Your car is on the timeline. The partner confirms the exact pickup." : d.selected?.includesChauffeur ? "Your car can be changed with the EXJET desk." : "This quote does not include a car. You can book one from Chauffeur after checkout."}</p></Panel>;
  }
  return (
    <Disclosure open icon={<JetChauffeur size={17} aria-hidden />} title="Add your included car" sub="Your quote includes a chauffeur at either end">
      <form action={addCarAction} className="grid gap-3">
        <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="bookingRef" value={b.ref} />
        <label><span className="label">When</span><select name="where" className="field">{carChoices.map((c) => <option key={`${c.leg.seq}:${c.side}`} value={`${c.leg.seq}:${c.side}`}>{c.side === "departure" ? `Pickup before leg ${c.leg.seq}, to ${c.leg.from.city}` : `Meet after leg ${c.leg.seq}, at ${c.leg.to.city}`}</option>)}</select></label>
        <label><span className="label">Vehicle</span><select name="vehicleClassId" className="field">{[...new Map(carChoices.flatMap((c) => c.options).map((o) => [o.id, o])).values()].map((o) => <option key={o.id} value={o.id}>{o.name}, {o.passengers} seats, {o.org_name}</option>)}</select></label>
        <label><span className="label">Address (optional)</span><input name="address" className="field" placeholder="Hotel or home address" /></label>
        <button className="btn-secondary h-12! rounded-lg!">Add car</button>
      </form>
    </Disclosure>
  );
}

export function SignSection({ d }: { d: TripData }) {
  const { b, checkout, contract, signing, view } = d;
  if (!b || !checkout) return null;
  const signed = view?.signedDocs.find((x) => x.status !== "superseded");
  return (
    <div className="space-y-3">
      {b.signature_status === "needs_reacceptance" && <Notice tone="warn">The price, terms or itinerary changed after you signed. Review the new version and sign again before paying.</Notice>}
      {signing && contract ? (
        <form id="sign-form" action={signAction} className="space-y-3">
          <input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="checkoutId" value={checkout.id} /><input type="hidden" name="contractId" value={contract.id} />
          <Disclosure open icon={<FileText size={17} aria-hidden />} title={b.kind === "charter" ? "Charter agreement" : "Booking terms"} sub={`Version ${checkout.version} · who operates the flight, EXJET's role, cancellation`}>
            <pre className="max-h-[42vh] overflow-auto whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-charcoal">{contract.rendered.replace("{{signed_at}}", "on signature")}</pre>
          </Disclosure>
          <Panel>
            <p className="flex items-center gap-2 font-medium"><PenLine size={17} aria-hidden /> Sign</p>
            <label className="mt-3 flex items-start gap-3 text-[14px]"><input type="checkbox" name="agreed" className="mt-0.5 h-5 w-5 shrink-0 accent-[#06213e]" required /> I have read the agreement, including the operating carrier, EXJET&apos;s role and the cancellation terms, and I accept it.</label>
            <label className="mt-3 block"><span className="label">Type your full name</span><input name="signedName" className="field" autoComplete="name" required minLength={3} /></label>
            {checkout.tax_status !== "provided" && <p className="mt-2 text-[13px] text-warn">You can sign once taxes are confirmed.</p>}
          </Panel>
        </form>
      ) : signed ? (
        <Panel><p className="flex items-center gap-2 font-medium"><Check size={17} aria-hidden className="text-ok" /> Agreement signed</p><p className="mt-1 text-[14px] text-graphite">Signed {dateShort(new Date(signed.signed_at as unknown as string))}. A copy stays on this trip.</p></Panel>
      ) : d.expiredCheckout ? (
        <Notice tone="warn">The held price expired. Go back to step 1 and get the latest price before signing.</Notice>
      ) : null}
    </div>
  );
}

export function PaySection({ d }: { d: TripData }) {
  const { b, view, canPay, own, intent } = d;
  if (!b) return null;
  if (b.signature_status !== "signed") return <Notice tone="warn">Sign the agreement before paying.</Notice>;
  return (
    <div>
      {canPay && own && !intent?.status.match(/pending|requires_action/) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {(b.kind === "charter" ? ["bank_transfer", "card"] : ["card", "bank_transfer"]).map((m, i) => (
            <form key={m} id={i === 0 ? "pay-form" : undefined} action={payAction}>
              <input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="method" value={m} />
              <button className={`flex w-full items-center gap-3 rounded-lg p-4 text-left transition ${i === 0 ? "bg-white ring-2 ring-ink" : "bg-white ring-1 ring-line hover:ring-silver"}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist">{m === "card" ? <CreditCard size={18} aria-hidden /> : <Landmark size={18} aria-hidden />}</span>
                <span className="min-w-0">
                  <span className="block font-medium">{m === "card" ? "Card" : "Bank transfer"}{i === 0 ? " · recommended" : ""}</span>
                  <span className="block text-[13px] text-graphite">{m === "card" ? "On a secure hosted page" : "We show the account details next"}</span>
                </span>
              </button>
            </form>
          ))}
          <p className="text-[12px] leading-relaxed text-graphite sm:col-span-2">Card details are entered on our PCI DSS compliant processor&apos;s secure page. EXJET never sees or stores your full card number. EXJET never changes bank details by email; confirm any change with the EXJET desk before you send funds.</p>
        </div>
      )}
      <div className="space-y-3">
        {view?.payments.map((p) => (
          <Panel key={p.ref} className="mt-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{p.method === "card" ? "Card" : "Bank transfer"} · {formatMoney(p.amount_minor, p.currency)}</p>
              <StatusPill tone={p.status === "cleared" ? "ok" : p.status === "failed" || p.status === "returned" ? "bad" : "warn"}>{PAYMENT_LABEL[p.status] ?? p.status}</StatusPill>
            </div>
            {p.method === "bank_transfer" && (p.status === "pending" || p.status === "requires_action") && p.instructions.reference && (<>
              <p className="mt-2 text-[14px]">Reference <span className="code font-semibold">{p.instructions.reference}</span> · {p.instructions.beneficiary}</p>
              <p className="mt-1 text-[13px] text-graphite">{p.instructions.note}</p>
            </>)}
            {p.method === "card" && p.status === "requires_action" && p.instructions.hostedPath && <Link href={p.instructions.hostedPath} className="btn-primary mt-3 h-12! w-full rounded-lg!">Continue to the secure card page</Link>}
          </Panel>
        ))}
      </div>
      {b.payment_status === "pending" && b.payment_method === "bank_transfer" && own && (
        <div className="mt-3">
          <Disclosure title="Upload your transfer receipt" sub="Optional. Helps us trace the transfer">
            <form action={receiptAction} className="grid gap-3" encType="multipart/form-data">
              <input type="hidden" name="bookingRef" value={b.ref} />
              <input type="file" name="receipt" accept=".pdf,.png,.jpg,.jpeg" className="w-full text-[14px]" aria-label="Receipt file" />
              <button className="btn-secondary h-11! rounded-lg!">Upload</button>
              <p className="text-[13px] text-graphite">A receipt does not clear the payment. Funds count only when the bank reports them.</p>
            </form>
          </Disclosure>
        </div>
      )}
      {view?.receipts.map((r) => <p key={r.created_at} className="mt-2 text-[13px] text-graphite">Receipt {r.file_name} uploaded. Not proof of cleared funds.</p>)}
      {b.payment_status === "cleared" && b.booking_status !== "confirmed" && <div className="mt-3"><Notice tone="warn">Payment cleared. The booking is confirmed once the operator{view?.rides.length ? " and chauffeur partner" : ""} confirm.</Notice></div>}
      {b.booking_status === "confirmed" && <div className="mt-3"><Notice tone="ok">Booking confirmed by every supplier.</Notice></div>}
      {view?.refunds.map((r) => <p key={r.ref} className="mt-2 text-[14px]">Refund {formatMoney(r.amount_minor, r.currency)} · {r.status === "settled" ? "Refunded" : "Processing"}</p>)}
      {view?.contracts.length ? (
        <ul className="mt-4 space-y-2 text-[14px]">{view.contracts.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3"><span>{c.role === "air_carrier" ? "Operator" : "Chauffeur"}: {c.org_name}</span><StatusPill tone={c.confirmation_status === "confirmed" ? "ok" : "neutral"}>{c.confirmation_status === "confirmed" ? "Confirmed" : "Waiting"}</StatusPill></li>
        ))}</ul>
      ) : null}
    </div>
  );
}

/** Stays, events and perks near where the traveler lands. */
export function ExtrasSection({ d, back }: { d: TripData; back?: string }) {
  const { stays, hosp, perks, points, redemptions, trip, legs } = d;
  if (!(stays.length || perks.length)) return <p className="text-[14px] text-graphite">No stays or perks near this route yet.</p>;
  return (
    <div>
      {stays.length > 0 && (
        <CardRow>
          {stays.map((s) => {
            const asked = hosp.find((h) => h.name === s.name && !["declined", "cancelled", "expired"].includes(h.status));
            return (
              <PhotoCard key={s.ref} kind={kindIcon(s.kind)} title={s.name} sub={`${({ hotel: "Hotel", resort: "Resort", villa: "Villa", f1_hospitality: "F1 hospitality", sports: "Sports", private_event: "Private event" } as Record<string, string>)[s.kind] ?? "Experience"} · ${s.market}`} badge={s.fictional ? <span className="rounded-sm bg-white/95 px-2.5 py-1 text-[11px] font-medium">Fictional</span> : null}>
                {asked ? <p className="mt-2 text-[13px] text-graphite">Requested · {asked.status}</p> : (
                  <details className="group mt-2 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="btn-secondary h-11! w-full cursor-pointer list-none rounded-lg!">Ask for dates</summary>
                    <form action={hotelAction} className="mt-3 grid gap-2">
                      <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="listingRef" value={s.ref} />{back && <input type="hidden" name="back" value={back} />}
                      <div className="grid grid-cols-2 gap-2">
                        <label><span className="label">From</span><input type="date" name="startDate" className="field" required defaultValue={legs[0]?.departLocal.slice(0, 10)} /></label>
                        <label><span className="label">To</span><input type="date" name="endDate" className="field" defaultValue={legs.at(-1)?.departLocal.slice(0, 10)} /></label>
                      </div>
                      <label><span className="label">Guests</span><input type="number" min={1} name="guests" className="field" defaultValue={legs[0]?.passengers ?? 1} /></label>
                      <button className="btn-primary h-11! rounded-lg!">Request</button>
                    </form>
                  </details>
                )}
              </PhotoCard>
            );
          })}
        </CardRow>
      )}
      {perks.length > 0 && (
        <div className="mt-6">
          <p className="flex items-center gap-2 font-medium"><Gift size={17} aria-hidden />Member perks{points ? <span className="font-normal text-graphite"> · {points.available.toLocaleString()} points, {points.pending.toLocaleString()} pending</span> : null}</p>
          <ul className="mt-3 space-y-2">
            {perks.map((p) => (
              <li key={p.code} className="flex items-center justify-between gap-3 rounded-lg bg-white px-4 py-3 ring-1 ring-line">
                <span className="min-w-0 text-[14px]"><span className="block font-medium">{p.title}</span><span className="text-graphite">{p.partner} · {p.pointsCost ? `${p.pointsCost.toLocaleString()} points` : "Partner funded"}</span></span>
                <form action={perkAction} className="shrink-0">
                  <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="perkCode" value={p.code} /><input type="hidden" name="key" value={`${trip.ref}:${p.code}`} />{back && <input type="hidden" name="back" value={back} />}
                  {p.requestRef && <input type="hidden" name="hospitalityRequestRef" value={p.requestRef} />}
                  <button className="btn-secondary btn-sm rounded-full!">Request perk</button>
                </form>
              </li>
            ))}
          </ul>
          {redemptions.length > 0 && <p className="mt-2 text-[12px] text-graphite">{redemptions.length} perk request{redemptions.length > 1 ? "s" : ""} on your account. Points have no cash value.</p>}
        </div>
      )}
    </div>
  );
}

export function ChangeSection({ d }: { d: TripData }) {
  const { b, view } = d;
  if (!b) return null;
  return (
    <div id="changes">
      <Disclosure icon={<MessageSquare size={17} aria-hidden />} title="Need to change something?" sub={view?.changes.length ? `${view.changes.length} change${view.changes.length > 1 ? "s" : ""} recorded so far` : "Operations reviews every change with you"}>
        {view?.changes.length ? <ul className="mb-3 space-y-1 text-[13px] text-graphite">{view.changes.map((c) => <li key={ts(c.created_at)}>{dateShort(new Date(c.created_at as unknown as string))} · {({ checkout_superseded: "Price updated before you signed", schedule: "Schedule change from the operator", offer_revised: "Operator revised the quote", passengers: "Passenger change", other: "Change" } as Record<string, string>)[c.kind] ?? c.kind.replace(/_/g, " ")}{c.material ? ", needs your acceptance" : ""}</li>)}</ul> : null}
        <form action={changeAction} className="grid gap-2">
          <input type="hidden" name="bookingRef" value={b.ref} />
          <label className="sr-only" htmlFor="note">Describe the change</label>
          <textarea id="note" name="note" rows={2} className="field" placeholder="For example, move the return to Sunday afternoon" required minLength={5} />
          <button className="btn-secondary h-11! rounded-lg!">Send to operations</button>
        </form>
      </Disclosure>
    </div>
  );
}

// DOT 14 CFR 295.24: what an air charter broker must disclose before the client
// contracts for a flight. Draft for aviation counsel; the insurance line needs
// EXJET's own answer before go live.
export function BrokerDisclosures({ d }: { d: TripData }) {
  const { checkout, selected } = d;
  if (!checkout) return null;
  const c = selected?.carrier;
  const operator = c ? `${c.legalName || c.name}${c.name && c.legalName && c.name !== c.legalName ? `, doing business as ${c.name}` : ""}${c.authority ? ` (${c.authority})` : ""}` : "Named in your quote";
  return (
    <Disclosure open icon={<FileText size={17} aria-hidden />} title="Charter disclosures" sub="Required for air charter brokers, 14 CFR 295.24">
      <Rows
        rows={[
          { label: "Operating air carrier", value: operator },
          { label: "EXJET's role", value: "Air charter broker, not a direct air carrier" },
          { label: "Total price", value: `${formatMoney(checkout.total_minor, checkout.currency)}, taxes and fees included` },
          { label: "Fees paid to others", value: "None, unless listed in your quote" },
          { label: "Ties to this operator", value: "Disclosed on request" },
          { label: "Broker liability insurance", value: <span className="text-warn">Draft: to be confirmed</span> },
        ]}
      />
      <p className="mt-3 text-[13px] text-graphite">If any of this changes and we do not tell you in reasonable time, you may cancel for a full refund. <Link href="/legal/refunds" className="underline">Refund policy</Link></p>
    </Disclosure>
  );
}
