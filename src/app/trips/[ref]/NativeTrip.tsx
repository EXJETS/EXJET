// Native EXJET trip page: request status, quote comparison, review, sign,
// pay through EXPAY (sandbox) and fulfillment tracking in one itinerary.
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Car, Hotel, FileText, CreditCard, Landmark, MapPin, Gift } from "lucide-react";
import { one } from "@/lib/db";
import { MktError } from "@/lib/mkt/core";
import { pageActor } from "@/lib/mkt/web";
import { tripForActor } from "@/lib/mkt/requests";
import { offerCardsForTrip, compareOffers } from "@/lib/mkt/offers";
import { bookingView } from "@/lib/mkt/bookings";
import { vehicleOptions } from "@/lib/mkt/ground";
import { myHospitality, listings } from "@/lib/mkt/hospitality";
import { perkCatalog, pointsBalance, myRedemptions } from "@/lib/mkt/loyalty";
import { formatMoney } from "@/lib/mkt/money";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { StagingNote } from "@/components/mkt/Fictional";
import { OfferCompare } from "@/components/mkt/OfferCompare";
import { tripStatus, localDateTime, PAYMENT_LABEL, ts } from "@/components/mkt/status";
import { addCarAction, reviewPriceAction, signAction, payAction, receiptAction, changeAction, hotelAction, perkAction } from "./native-actions";

const STEPS = ["Request", "Quotes", "Review", "Sign", "Pay", "Confirmed"];

export async function NativeTrip({ tripRef, sp }: { tripRef: string; sp: { ok?: string; err?: string; new?: string } }) {
  const actor = await pageActor(`/trips/${tripRef}`);
  let t;
  try { t = await tripForActor(actor, tripRef); } catch (e) { if (e instanceof MktError && e.code === "not_found") notFound(); throw e; }
  const { trip, request, legs } = t;
  const bRow = await one<{ ref: string }>("select ref from bookings where trip_id = $1 and booking_status <> 'cancelled' order by created_at desc limit 1", [trip.id]);
  const view = bRow ? await bookingView(actor, bRow.ref) : null;
  const b = view?.booking ?? null;
  const cards = trip.kind === "charter" ? await offerCardsForTrip(actor, tripRef) : [];
  const cmp = await compareOffers(cards);
  const status = tripStatus({ request_status: request?.status, booking_status: b?.booking_status, payment_status: b?.payment_status, signature_status: b?.signature_status });
  const step = !b ? (cards.some((c) => !c.expired) ? 1 : 0) : b.booking_status === "confirmed" || b.booking_status === "completed" ? 5 : b.payment_status !== "unpaid" ? 4 : b.signature_status === "signed" ? 4 : 2;
  const hosp = await myHospitality(actor, trip.id);
  const own = trip.user_id === actor.userId;
  const checkout = view?.checkout ?? null;
  const contract = view?.contract ?? null;
  const expiredCheckout = checkout ? new Date(checkout.valid_until) <= new Date() : false;
  const canPay = b && b.signature_status === "signed" && ["unpaid", "failed", "returned"].includes(b.payment_status) && checkout?.status === "open" && checkout.tax_status === "provided";
  const intent = view?.payments.at(-1) ?? null;

  // Included chauffeur options: only for a charter whose quote includes a car.
  const selected = b?.offer_version_id ? cards.find((c) => c.versionId === b.offer_version_id) : null;
  const carChoices = b && b.kind === "charter" && b.signature_status !== "signed" && selected?.includesChauffeur
    ? await Promise.all(legs.flatMap((l) => [
        { leg: l, side: "departure" as const, airportId: l.from.id, label: `Pickup to ${l.from.code} for leg ${l.seq}` },
        { leg: l, side: "arrival" as const, airportId: l.to.id, label: `Meet at ${l.to.code} after leg ${l.seq}` },
      ]).map(async (x) => ({ ...x, options: await vehicleOptions({ airportId: x.airportId, passengers: x.leg.passengers }) })))
    : [];
  const stays = b ? (await listings({})).filter((l) => legs.some((leg) => l.airports.includes(leg.to.code))) : [];
  // A perk tied to one property or event shows only once this trip has a request there, and is attached to that request.
  const perks = b ? (await perkCatalog(actor)).flatMap((p) => {
    if (!p.listingId) return [{ ...p, requestRef: null as string | null }];
    const h = hosp.find((x) => x.listing_id === p.listingId && !["declined", "cancelled", "expired"].includes(x.status));
    return h ? [{ ...p, requestRef: h.ref }] : [];
  }) : [];
  const points = b ? await pointsBalance(actor.userId) : null;
  const redemptions = b ? await myRedemptions(actor) : [];

  return (
    <div className="wrap max-w-5xl py-6 lg:py-10">
      <Link href="/trips" className="inline-flex items-center gap-1 text-[14px] text-graphite hover:text-ink"><ChevronLeft size={16} /> Trips</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{trip.ref}{request ? ` · ${request.ref}` : ""}{b ? ` · ${b.ref}` : ""}</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em] lg:text-[34px]">{legs.length ? legs.map((l) => `${l.from.code} → ${l.to.code}`).join(" · ") : trip.kind === "chauffeur" ? "Chauffeur" : "Trip"}</h1>
        </div>
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
      </div>
      <div className="mt-3"><StagingNote /></div>
      {sp.new && <div className="mt-4"><Notice tone="ok">Request sent. EXJET operations will review a shortlist of verified operators before any RFQ goes out. A matched aircraft is not a confirmed aircraft. Quotes appear here once operators approve them.</Notice></div>}
      {sp.ok && <div className="mt-4" role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
      {sp.err && <div className="mt-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}

      {trip.kind === "charter" && (
        <ol aria-label="Progress" className="mt-6 grid grid-cols-6 gap-1 text-center text-[11px] sm:text-[12px]">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className={`rounded-md px-1 py-2 ${i < step ? "bg-ink text-white" : i === step ? "bg-mist font-semibold text-ink ring-1 ring-ink" : "bg-mist text-graphite"}`}>{s}</li>
          ))}
        </ol>
      )}

      {/* Itinerary */}
      <section aria-labelledby="itin" className="card mt-6 p-4 lg:p-6">
        <h2 id="itin" className="h3">Itinerary</h2>
        <ul className="mt-3 divide-y divide-platinum">
          {legs.map((l) => {
            const s = view?.schedule.find((x) => x.seq === l.seq);
            const d = localDateTime(s?.depart_local ?? l.departLocal);
            const fbo = view?.fbos.filter((f) => f.leg_seq === l.seq) ?? [];
            return (
              <li key={l.seq} className="py-3">
                <p className="font-medium">Leg {l.seq}: {l.from.code} {l.from.city} → {l.to.code} {l.to.city}</p>
                <p className="text-[14px] text-graphite">{d.date}, {d.time} local · {l.passengers} passengers · {l.luggage.checked} bags{s ? ` · arrives ${localDateTime(s.arrive_local).time} local` : ""}</p>
                {[...fbo].sort((a, b) => (a.side === "departure" ? 0 : 1) - (b.side === "departure" ? 0 : 1)).map((f) => (
                  <p key={f.side} className="mt-1 text-[13px]"><MapPin size={13} className="mr-1 inline" aria-hidden />{f.side === "departure" ? "Departs from" : "Arrives at"} {f.name}{f.fictional ? " (fictional)" : ""} · {f.status === "confirmed" ? "Confirmed" : "To be confirmed"}{f.status === "confirmed" && f.pickup_instructions ? `. ${f.pickup_instructions}` : ""}</p>
                ))}
              </li>
            );
          })}
          {view?.rides.map((r) => (
            <li key={r.ref} className="py-3">
              <p className="font-medium"><Car size={15} className="mr-1 inline" aria-hidden />{r.vehicle} with {r.partner}</p>
              <p className="text-[14px] text-graphite">{localDateTime(r.pickup_local).date}, {localDateTime(r.pickup_local).time} · {r.included_with_charter ? "Included" : formatMoney(r.traveler_price_minor, r.currency)} · {r.status === "confirmed" ? "Confirmed" : "Requested"}</p>
              <p className="text-[13px]">Pickup: {r.pickup.pickupStatus === "confirmed" ? r.pickup.exactPickup : r.pickup.address ?? `${r.pickup.airport}, exact pickup shared once the partner confirms`}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Quotes */}
      {trip.kind === "charter" && !b && (
        <section aria-labelledby="quotes" className="mt-6">
          <h2 id="quotes" className="h3 mb-3">Quotes</h2>
          {cards.length === 0 ? (
            <div className="card p-6 text-center">
              <p className="font-medium">{request?.status === "submitted" ? "EXJET operations is reviewing which verified operators to ask." : "Waiting for operators to quote."}</p>
              <p className="muted mt-1 text-[14px]">You will see each quote here once the operator approves it. We do not show aircraft as available until an operator confirms.</p>
            </div>
          ) : <OfferCompare cards={cards} cmp={cmp} tripRef={trip.ref} canSelect={own} />}
        </section>
      )}

      {/* Review and sign */}
      {b && checkout && (
        <section id="checkout" aria-labelledby="review" className="card mt-6 p-4 lg:p-6">
          <h2 id="review" className="h3">Price and terms</h2>
          {b.signature_status === "needs_reacceptance" && <div className="mt-3"><Notice tone="warn">The price, terms or itinerary changed after you signed. Review the new version and sign again before paying.</Notice></div>}
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-[15px]">
            {checkout.lines.map((l, i) => (<Fragment key={i}><dt className={l.kind === "tax" ? "text-graphite" : ""}>{l.label}</dt><dd className="text-right">{l.included ? "Included" : formatMoney(l.minor, checkout.currency)}</dd></Fragment>))}
            <dt>EXJET marketplace and payment fee ({Number(checkout.fee_bps) / 100}%)</dt><dd className="text-right">{formatMoney(checkout.fee_minor, checkout.currency)}</dd>
            {checkout.tax_status !== "provided" && (<><dt className="text-warn">Taxes</dt><dd className="text-right text-warn">Under review</dd></>)}
            <dt className="border-t border-platinum pt-2 text-[17px] font-semibold">Total payable</dt><dd className="border-t border-platinum pt-2 text-right text-[17px] font-semibold">{formatMoney(checkout.total_minor, checkout.currency)}</dd>
            {checkout.fx && (<><dt className="text-graphite">You pay in {checkout.pay_currency}</dt><dd className="text-right">{formatMoney(checkout.pay_total_minor, checkout.pay_currency)}</dd></>)}
          </dl>
          {checkout.fx && <p className="mt-1 text-[12px] text-graphite">Converted at {(checkout.fx.ratePpm / 1e6).toFixed(6)} {checkout.fx.to} per {checkout.fx.from}, sandbox rate as of {checkout.fx.asOf.slice(0, 16).replace("T", " ")} UTC. Suppliers are still paid in their invoice currency.</p>}
          <p className="mt-2 text-[12px] text-graphite">One fee only: no separate EXPAY or card surcharge. Price valid until {new Date(checkout.valid_until).toUTCString().slice(5, 22)} UTC.</p>

          {carChoices.length > 0 && (
            <form action={addCarAction} className="mt-5 grid gap-2 rounded-lg bg-mist p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
              <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="bookingRef" value={b.ref} />
              <label className="text-[13px]"><span className="label">Included chauffeur</span>
                <select name="where" className="field">{carChoices.map((c) => <option key={`${c.leg.seq}:${c.side}`} value={`${c.leg.seq}:${c.side}`}>{c.label}</option>)}</select></label>
              <label className="text-[13px]"><span className="label">Vehicle</span>
                <select name="vehicleClassId" className="field">{[...new Map(carChoices.flatMap((c) => c.options).map((o) => [o.id, o])).values()].map((o) => <option key={o.id} value={o.id}>{o.name}, {o.passengers} seats, {o.luggage} bags ({o.org_name})</option>)}</select></label>
              <label className="text-[13px]"><span className="label">Address (optional)</span><input name="address" className="field" placeholder="Hotel or home address" /></label>
              <button className="btn-secondary">Add car</button>
            </form>
          )}

          {(expiredCheckout || checkout.status !== "open") && b.payment_status === "unpaid" && (
            <form action={reviewPriceAction} className="mt-4"><input type="hidden" name="bookingRef" value={b.ref} /><button className="btn-secondary">Get the latest price</button></form>
          )}

          {contract && b.signature_status !== "signed" && own && !expiredCheckout && (
            <form action={signAction} className="mt-5 space-y-3">
              <input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="checkoutId" value={checkout.id} /><input type="hidden" name="contractId" value={contract.id} />
              <details open className="rounded-lg border border-platinum">
                <summary className="cursor-pointer px-3 py-2 font-medium"><FileText size={15} className="mr-1 inline" aria-hidden />{b.kind === "charter" ? "Charter agreement" : "Booking terms"} (version {checkout.version})</summary>
                <pre className="max-h-80 overflow-auto whitespace-pre-wrap px-3 pb-3 font-sans text-[13px] leading-relaxed text-charcoal">{contract.rendered.replace("{{signed_at}}", "on signature")}</pre>
              </details>
              <label className="flex items-start gap-2 text-[14px]"><input type="checkbox" name="agreed" className="mt-1" required /> I have read the agreement, including the operating carrier, EXJET&apos;s role and the cancellation terms, and I accept it.</label>
              <label className="block text-[14px]"><span className="label">Type your full name to sign</span><input name="signedName" className="field max-w-sm" autoComplete="name" required minLength={3} /></label>
              <button className="btn-primary" disabled={checkout.tax_status !== "provided"}>Sign agreement</button>
              {checkout.tax_status !== "provided" && <p className="text-[13px] text-warn">You can sign once taxes are confirmed.</p>}
            </form>
          )}
          {view?.signedDocs.length ? (
            <ul className="mt-4 space-y-1 text-[13px]">{view.signedDocs.map((d) => <li key={d.id}><FileText size={13} className="mr-1 inline" aria-hidden />Signed {ts(d.signed_at)} UTC · {d.status === "superseded" ? "Superseded by a later version" : "Current"} · fingerprint {d.sha256.slice(0, 12)}</li>)}</ul>
          ) : null}
        </section>
      )}

      {/* Pay */}
      {b && b.signature_status === "signed" && (
        <section id="pay" aria-labelledby="payh" className="card mt-6 p-4 lg:p-6">
          <h2 id="payh" className="h3">Payment through EXPAY (sandbox)</h2>
          {canPay && own && !intent?.status.match(/pending|requires_action/) && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <form action={payAction}><input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="method" value="bank_transfer" />
                <button className={b.kind === "charter" ? "btn-primary w-full" : "btn-secondary w-full"}><Landmark size={16} aria-hidden /> Pay by bank transfer{b.kind === "charter" ? " (recommended)" : ""}</button></form>
              <form action={payAction}><input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="method" value="card" />
                <button className={b.kind === "charter" ? "btn-secondary w-full" : "btn-primary w-full"}><CreditCard size={16} aria-hidden /> Pay by card</button></form>
            </div>
          )}
          {view?.payments.map((p) => (
            <div key={p.ref} className="mt-3 rounded-lg bg-mist p-3 text-[14px]">
              <p className="font-medium">{p.method === "card" ? "Card" : "Bank transfer"} · {formatMoney(p.amount_minor, p.currency)} · {PAYMENT_LABEL[p.status] ?? p.status}</p>
              {p.method === "bank_transfer" && p.status === "pending" && (<>
                <p className="mt-1">Reference <span className="code font-semibold">{p.instructions.reference}</span> · {p.instructions.beneficiary}</p>
                <p className="mt-1 text-graphite">{p.instructions.note}</p>
              </>)}
              {p.method === "card" && p.status === "requires_action" && p.instructions.hostedPath && <Link href={p.instructions.hostedPath} className="btn-primary btn-sm mt-2">Continue to the secure card page</Link>}
            </div>
          ))}
          {b.payment_status === "pending" && b.payment_method === "bank_transfer" && own && (
            <form action={receiptAction} className="mt-3 flex flex-wrap items-end gap-2" encType="multipart/form-data">
              <input type="hidden" name="bookingRef" value={b.ref} />
              <label className="text-[13px]"><span className="label">Upload your transfer receipt (optional)</span><input type="file" name="receipt" accept=".pdf,.png,.jpg,.jpeg" className="text-[13px]" /></label>
              <button className="btn-secondary btn-sm">Upload</button>
              <p className="w-full text-[12px] text-graphite">A receipt helps our team trace the transfer. It does not clear the payment: funds count only when the bank reports them.</p>
            </form>
          )}
          {view?.receipts.map((r) => <p key={r.created_at} className="mt-1 text-[12px] text-graphite">Receipt {r.file_name} uploaded. Not proof of cleared funds.</p>)}
          {b.payment_status === "cleared" && b.booking_status !== "confirmed" && <div className="mt-3"><Notice tone="warn">Payment cleared. Your booking is confirmed once the operator{view?.rides.length ? " and chauffeur partner" : ""} confirm, and we will show it here.</Notice></div>}
          {b.booking_status === "confirmed" && <div className="mt-3"><Notice tone="ok">Booking confirmed by every supplier.</Notice></div>}
          {view?.refunds.map((r) => <p key={r.ref} className="mt-2 text-[14px]">Refund {r.ref}: {formatMoney(r.amount_minor, r.currency)} · {r.status === "settled" ? "Refunded" : "Processing"}</p>)}
          <ul className="mt-3 space-y-1 text-[13px]">{view?.contracts.map((c) => <li key={c.id}>{c.role === "air_carrier" ? "Operating carrier" : "Chauffeur partner"}: {c.org_name} · {c.confirmation_status === "confirmed" ? "Confirmed" : "Waiting for confirmation"}</li>)}</ul>
        </section>
      )}

      {/* Extras: hotel, events and perks within the trip */}
      {b && own && (
        <section id="extras" aria-labelledby="ex" className="card mt-6 p-4 lg:p-6">
          <h2 id="ex" className="h3"><Hotel size={17} className="mr-1 inline" aria-hidden />Stay, events and perks</h2>
          {hosp.length > 0 && <ul className="mt-3 space-y-1 text-[14px]">{hosp.map((h) => <li key={h.ref}>{h.name}{h.fictional ? " (fictional)" : ""} · {ts(h.start_date, 10)} · {h.guests} guests · <StatusPill tone={h.status === "confirmed" ? "ok" : "neutral"}>{h.status === "quoted" ? "Quote ready" : h.status}</StatusPill>{h.status === "quoted" && <Link className="link ml-2" href={`/stays?request=${h.ref}`}>Review quote</Link>}</li>)}</ul>}
          {stays.length > 0 && (
            <form action={hotelAction} className="mt-3 grid gap-2 sm:grid-cols-[2fr_1fr_1fr_80px_auto] sm:items-end">
              <input type="hidden" name="tripRef" value={trip.ref} />
              <label className="text-[13px]"><span className="label">Near your destination</span><select name="listingRef" className="field">{stays.map((s) => <option key={s.ref} value={s.ref}>{s.name} ({s.kind}){s.fictional ? ", fictional" : ""}</option>)}</select></label>
              <label className="text-[13px]"><span className="label">From</span><input type="date" name="startDate" className="field" required defaultValue={legs[0]?.departLocal.slice(0, 10)} /></label>
              <label className="text-[13px]"><span className="label">To</span><input type="date" name="endDate" className="field" defaultValue={legs.at(-1)?.departLocal.slice(0, 10)} /></label>
              <label className="text-[13px]"><span className="label">Guests</span><input type="number" min={1} name="guests" className="field" defaultValue={legs[0]?.passengers ?? 1} /></label>
              <button className="btn-secondary">Request</button>
            </form>
          )}
          {perks.length > 0 && (
            <div className="mt-4">
              <p className="text-[14px] font-medium"><Gift size={15} className="mr-1 inline" aria-hidden />Partner perks{points ? ` · ${points.available.toLocaleString()} points available, ${points.pending.toLocaleString()} pending` : ""}</p>
              <ul className="mt-2 space-y-2">
                {perks.map((p) => (
                  <li key={p.code} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-mist p-3 text-[14px]">
                    <span><span className="font-medium">{p.title}</span> · {p.partner}{p.fictional ? " (fictional)" : ""} · {p.pointsCost ? `${p.pointsCost.toLocaleString()} points` : "Partner funded, no points"}</span>
                    <form action={perkAction}>
                      <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="perkCode" value={p.code} /><input type="hidden" name="key" value={`${trip.ref}:${p.code}`} />
                      {p.requestRef && <input type="hidden" name="hospitalityRequestRef" value={p.requestRef} />}
                      <button className="btn-secondary btn-sm">Request perk</button>
                    </form>
                  </li>
                ))}
              </ul>
              {redemptions.length > 0 && <p className="mt-2 text-[12px] text-graphite">{redemptions.length} perk request{redemptions.length > 1 ? "s" : ""} on your account. Points have no cash value and cannot be cashed out.</p>}
            </div>
          )}
        </section>
      )}

      {b && own && (
        <section id="changes" aria-labelledby="ch" className="card mt-6 p-4 lg:p-6">
          <h2 id="ch" className="h3">Need to change something?</h2>
          {view?.changes.length ? <ul className="mt-2 text-[13px]">{view.changes.map((c) => <li key={ts(c.created_at)}>{ts(c.created_at)} UTC · {({ checkout_superseded: "Price updated before you signed", schedule: "Schedule change from the operator", offer_revised: "Operator revised the quote", passengers: "Passenger change", other: "Change" } as Record<string, string>)[c.kind] ?? c.kind.replace(/_/g, " ")}{c.material ? ", needs your acceptance" : ""}</li>)}</ul> : null}
          <form action={changeAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input type="hidden" name="bookingRef" value={b.ref} />
            <label className="sr-only" htmlFor="note">Describe the change</label>
            <input id="note" name="note" className="field" placeholder="For example, move leg 2 to Sunday afternoon" required minLength={5} />
            <button className="btn-secondary shrink-0">Send to operations</button>
          </form>
          <p className="mt-2 text-[12px] text-graphite">If a flight time changes, operations reviews your car, hotel and event plans with you. Nothing is changed silently.</p>
        </section>
      )}
    </div>
  );
}
