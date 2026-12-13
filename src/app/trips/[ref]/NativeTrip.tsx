// Native EXJET trip page: request status, quote comparison, review, sign,
// pay through EXPAY (sandbox) and fulfillment tracking in one itinerary.
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Car, FileText, CreditCard, Landmark, MapPin, Gift, PenLine, MessageSquare } from "lucide-react";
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
import { AppPage, BackLink, Progress, SectionHead, Panel, Rows, ActionBar, Disclosure, CardRow, PhotoCard, jetPhoto, kindIcon, dayLabel } from "@/components/mkt/ui";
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

  const round = legs.length === 2 && legs[1].to.code === legs[0].from.code && legs[1].from.code === legs[0].to.code;
  const title = legs.length
    ? round ? `${legs[0].from.city} to ${legs[0].to.city}` : [legs[0].from.city, ...legs.map((l) => l.to.city)].join(" to ")
    : view?.rides[0] ? `${view.rides[0].vehicle}` : trip.kind === "chauffeur" ? "Chauffeur" : "Trip";
  const firstD = legs[0] ? localDateTime(legs[0].departLocal) : view?.rides[0] ? localDateTime(view.rides[0].pickup_local) : null;
  const lastD = legs.length > 1 ? localDateTime(legs.at(-1)!.departLocal) : null;
  const pax = legs[0]?.passengers;
  const subline = [round ? "Round trip" : legs.length > 1 ? `${legs.length} legs` : legs.length ? "One way" : view?.rides[0] ? `with ${view.rides[0].partner}` : null,
    firstD ? (lastD ? `${firstD.date.replace(/^\w+, /, "")} to ${lastD.date.replace(/^\w+, /, "")}` : `${firstD.date}, ${firstD.time}`) : null,
    pax ? `${pax} passenger${pax > 1 ? "s" : ""}` : null].filter(Boolean).join(" · ");
  const heroPhoto = trip.kind === "charter" ? (selected?.images[0]?.url ?? jetPhoto(selected?.aircraft.model, null)) : null;
  const signing = !!(b && checkout && contract && b.signature_status !== "signed" && own && !expiredCheckout);
  const payable = checkout ? formatMoney(checkout.total_minor, checkout.currency) : null;

  return (
    <AppPage>
      <BackLink href="/trips">Trips</BackLink>

      {heroPhoto ? (
        <div className="relative mt-1 aspect-[16/10] overflow-hidden rounded-3xl bg-mist">
          <img src={heroPhoto} alt={selected ? `${selected.aircraft.manufacturer} ${selected.aircraft.model}` : "Private jet"} className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-4 pt-16 text-white">
            <p className="text-[13px] font-medium opacity-90">{selected ? `${selected.aircraft.manufacturer} ${selected.aircraft.model} · representative photo` : "Private jet charter"}</p>
          </div>
          <span className="absolute left-3 top-3"><StatusPill tone={status.tone === "dark" ? "dark" : status.tone}>{status.label}</StatusPill></span>
        </div>
      ) : null}

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[36px]">{title}</h1>
          {subline && <p className="mt-1.5 text-[15px] text-graphite">{subline}</p>}
        </div>
        {!heroPhoto && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
      </div>
      <div className="mt-3"><StagingNote /></div>
      {sp.new && <div className="mt-4"><Notice tone="ok">Request sent. EXJET reviews which verified operators to ask before any request goes out. Quotes appear here once operators approve them.</Notice></div>}
      {sp.ok && <div className="mt-4" role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
      {sp.err && <div className="mt-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}

      {trip.kind === "charter" && <Progress steps={STEPS} step={step} />}

      {/* Itinerary */}
      <SectionHead id="itin" title="Itinerary" />
      <Panel className="p-0! sm:p-0!">
        <ul className="divide-y divide-platinum">
          {legs.map((l) => {
            const s = view?.schedule.find((x) => x.seq === l.seq);
            const d = localDateTime(s?.depart_local ?? l.departLocal);
            const a = s ? localDateTime(s.arrive_local) : null;
            const fbo = view?.fbos.filter((f) => f.leg_seq === l.seq) ?? [];
            return (
              <li key={l.seq} className="p-4 sm:p-5">
                <p className="text-[13px] font-medium text-graphite">{d.date} · {l.passengers} passengers · {l.luggage.checked} bags</p>
                <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="min-w-0">
                    <p className="text-[22px] font-semibold tracking-tight">{d.time}</p>
                    <p className="truncate text-[14px]">{l.from.city} <span className="text-graphite">{l.from.code}</span></p>
                  </div>
                  <span aria-hidden className="h-px w-8 bg-silver sm:w-16" />
                  <div className="min-w-0 text-right">
                    <p className="text-[22px] font-semibold tracking-tight">{a ? a.time : "--"}</p>
                    <p className="truncate text-[14px]">{l.to.city} <span className="text-graphite">{l.to.code}</span></p>
                  </div>
                </div>
                {!a && <p className="mt-1 text-right text-[12px] text-graphite">Arrival time comes with the quote</p>}
                {[...fbo].sort((x, y) => (x.side === "departure" ? 0 : 1) - (y.side === "departure" ? 0 : 1)).map((f) => (
                  <p key={f.side} className="mt-3 flex gap-2 text-[13px] text-charcoal"><MapPin size={15} className="mt-0.5 shrink-0 text-graphite" aria-hidden />
                    <span><span className="font-medium">{f.side === "departure" ? "Departs from" : "Arrives at"} {f.name}</span>{f.status === "confirmed" ? (f.pickup_instructions ? `. ${f.pickup_instructions}` : "") : ", to be confirmed"}</span></p>
                ))}
              </li>
            );
          })}
          {view?.rides.map((r) => {
            const pd = localDateTime(r.pickup_local);
            return (
              <li key={r.ref} className="flex gap-3 p-4 sm:p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist"><Car size={18} aria-hidden /></span>
                <div className="min-w-0">
                  <p className="font-medium">{r.vehicle}</p>
                  <p className="text-[14px] text-graphite">{pd.date}, {pd.time} · {r.partner} · {r.included_with_charter ? "Included" : formatMoney(r.traveler_price_minor, r.currency)}</p>
                  <p className="mt-1 text-[13px]">{r.status === "confirmed" ? "Confirmed" : "Requested"} · {r.pickup.pickupStatus === "confirmed" ? r.pickup.exactPickup : r.pickup.address ?? `${r.pickup.airport}, exact pickup shared once the partner confirms`}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      {/* Quotes */}
      {trip.kind === "charter" && !b && (
        <section aria-labelledby="quotes">
          <SectionHead id="quotes" title={cards.length ? `${cards.length} quote${cards.length > 1 ? "s" : ""} for you` : "Quotes"} sub={cards.length ? "Every price includes the 4% EXJET fee and the operator's taxes." : undefined} />
          {cards.length === 0 ? (
            <Panel className="text-center">
              <p className="font-medium">{request?.status === "submitted" ? "EXJET is choosing which verified operators to ask." : "Waiting for operators to quote."}</p>
              <p className="mt-1 text-[14px] text-graphite">Each quote appears here once the operator approves it. No aircraft is shown as available until an operator confirms.</p>
            </Panel>
          ) : <OfferCompare cards={cards} cmp={cmp} tripRef={trip.ref} canSelect={own} />}
        </section>
      )}

      {/* Price, car and signature */}
      {b && checkout && (
        <section id="checkout" aria-labelledby="review">
          <SectionHead id="review" title="Price and terms" />
          {b.signature_status === "needs_reacceptance" && <div className="mb-3"><Notice tone="warn">The price, terms or itinerary changed after you signed. Review the new version and sign again before paying.</Notice></div>}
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
            <p className="mt-3 text-[13px] text-graphite">One fee only, with no card surcharge.{b.payment_status === "unpaid" ? ` Price held until ${new Date(checkout.valid_until).toUTCString().slice(5, 22)} UTC.` : ""}</p>
          </Panel>

          {carChoices.length > 0 && (
            <div className="mt-3">
              <Disclosure icon={<Car size={17} aria-hidden />} title="Add your included car" sub="Your quote includes a chauffeur at either end">
                <form action={addCarAction} className="grid gap-3">
                  <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="bookingRef" value={b.ref} />
                  <label><span className="label">When</span><select name="where" className="field">{carChoices.map((c) => <option key={`${c.leg.seq}:${c.side}`} value={`${c.leg.seq}:${c.side}`}>{c.side === "departure" ? `Pickup before leg ${c.leg.seq}, to ${c.leg.from.city}` : `Meet after leg ${c.leg.seq}, at ${c.leg.to.city}`}</option>)}</select></label>
                  <label><span className="label">Vehicle</span><select name="vehicleClassId" className="field">{[...new Map(carChoices.flatMap((c) => c.options).map((o) => [o.id, o])).values()].map((o) => <option key={o.id} value={o.id}>{o.name}, {o.passengers} seats, {o.org_name}</option>)}</select></label>
                  <label><span className="label">Address (optional)</span><input name="address" className="field" placeholder="Hotel or home address" /></label>
                  <button className="btn-secondary h-12! rounded-xl!">Add car</button>
                </form>
              </Disclosure>
            </div>
          )}

          {(expiredCheckout || checkout.status !== "open") && b.payment_status === "unpaid" && (
            <form action={reviewPriceAction} className="mt-3"><input type="hidden" name="bookingRef" value={b.ref} /><button className="btn-secondary h-12! w-full rounded-xl!">Get the latest price</button></form>
          )}

          {signing && contract && (
            <form id="sign-form" action={signAction} className="mt-3 space-y-3">
              <input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="checkoutId" value={checkout.id} /><input type="hidden" name="contractId" value={contract.id} />
              <Disclosure icon={<FileText size={17} aria-hidden />} title={b.kind === "charter" ? "Charter agreement" : "Booking terms"} sub={`Version ${checkout.version} · who operates the flight, EXJET's role, cancellation`}>
                <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-charcoal">{contract.rendered.replace("{{signed_at}}", "on signature")}</pre>
              </Disclosure>
              <Panel>
                <p className="flex items-center gap-2 font-medium"><PenLine size={17} aria-hidden /> Sign</p>
                <label className="mt-3 flex items-start gap-3 text-[14px]"><input type="checkbox" name="agreed" className="mt-0.5 h-5 w-5 shrink-0 accent-[#0b1a33]" required /> I have read the agreement, including the operating carrier, EXJET&apos;s role and the cancellation terms, and I accept it.</label>
                <label className="mt-3 block"><span className="label">Type your full name</span><input name="signedName" className="field" autoComplete="name" required minLength={3} /></label>
                {checkout.tax_status !== "provided" && <p className="mt-2 text-[13px] text-warn">You can sign once taxes are confirmed.</p>}
              </Panel>
            </form>
          )}
          {view?.signedDocs.some((d) => d.status !== "superseded") ? (
            <p className="mt-3 flex items-center gap-2 text-[14px] text-charcoal"><FileText size={15} aria-hidden />Agreement signed {new Date(view.signedDocs.find((d) => d.status !== "superseded")!.signed_at as unknown as string).toUTCString().slice(5, 16)}</p>
          ) : null}
        </section>
      )}

      {/* Pay */}
      {b && b.signature_status === "signed" && (
        <section id="pay" aria-labelledby="payh">
          <SectionHead id="payh" title="Payment" sub="Through EXPAY. Sandbox only, no money moves." />
          {canPay && own && !intent?.status.match(/pending|requires_action/) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(b.kind === "charter" ? ["bank_transfer", "card"] : ["card", "bank_transfer"]).map((m, i) => (
                <form key={m} id={i === 0 ? "pay-form" : undefined} action={payAction}>
                  <input type="hidden" name="bookingRef" value={b.ref} /><input type="hidden" name="method" value={m} />
                  <button className={`flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 transition ${i === 0 ? "bg-white ring-2 ring-ink" : "bg-white ring-platinum hover:ring-silver"}`}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist">{m === "card" ? <CreditCard size={18} aria-hidden /> : <Landmark size={18} aria-hidden />}</span>
                    <span className="min-w-0">
                      <span className="block font-medium">{m === "card" ? "Card" : "Bank transfer"}{i === 0 ? " · recommended" : ""}</span>
                      <span className="block text-[13px] text-graphite">{m === "card" ? "On a secure hosted page" : "We show the account details next"}</span>
                    </span>
                  </button>
                </form>
              ))}
            </div>
          )}
          <div className="space-y-3">
            {view?.payments.map((p) => (
              <Panel key={p.ref} className="mt-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{p.method === "card" ? "Card" : "Bank transfer"} · {formatMoney(p.amount_minor, p.currency)}</p>
                  <StatusPill tone={p.status === "cleared" ? "ok" : p.status === "failed" || p.status === "returned" ? "bad" : "warn"}>{PAYMENT_LABEL[p.status] ?? p.status}</StatusPill>
                </div>
                {p.method === "bank_transfer" && p.status === "pending" && (<>
                  <p className="mt-2 text-[14px]">Reference <span className="code font-semibold">{p.instructions.reference}</span> · {p.instructions.beneficiary}</p>
                  <p className="mt-1 text-[13px] text-graphite">{p.instructions.note}</p>
                </>)}
                {p.method === "card" && p.status === "requires_action" && p.instructions.hostedPath && <Link href={p.instructions.hostedPath} className="btn-primary mt-3 h-12! w-full rounded-xl!">Continue to the secure card page</Link>}
              </Panel>
            ))}
          </div>
          {b.payment_status === "pending" && b.payment_method === "bank_transfer" && own && (
            <div className="mt-3">
              <Disclosure title="Upload your transfer receipt" sub="Optional. Helps us trace the transfer">
                <form action={receiptAction} className="grid gap-3" encType="multipart/form-data">
                  <input type="hidden" name="bookingRef" value={b.ref} />
                  <input type="file" name="receipt" accept=".pdf,.png,.jpg,.jpeg" className="w-full text-[14px]" aria-label="Receipt file" />
                  <button className="btn-secondary h-11! rounded-xl!">Upload</button>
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
            <ul className="mt-3 space-y-2 text-[14px]">{view.contracts.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3"><span>{c.role === "air_carrier" ? "Operator" : "Chauffeur"}: {c.org_name}</span><StatusPill tone={c.confirmation_status === "confirmed" ? "ok" : "neutral"}>{c.confirmation_status === "confirmed" ? "Confirmed" : "Waiting"}</StatusPill></li>
            ))}</ul>
          ) : null}
        </section>
      )}

      {/* Stays, events and perks inside the trip */}
      {b && own && (stays.length > 0 || hosp.length > 0 || perks.length > 0) && (
        <section id="extras" aria-labelledby="ex">
          <SectionHead id="ex" title="Make it a trip" sub="Stays, events and perks near where you land" />
          {hosp.length > 0 && (
            <ul className="mb-4 space-y-2">{hosp.map((h) => (
              <li key={h.ref} className="flex items-center justify-between gap-3 rounded-2xl bg-mist px-4 py-3 text-[14px]">
                <span className="min-w-0"><span className="block truncate font-medium">{h.name}</span><span className="text-graphite">{dayLabel(h.start_date)} · {h.guests} guests</span></span>
                {h.status === "quoted" ? <Link className="btn-primary btn-sm rounded-full!" href={`/stays?request=${h.ref}`}>Review quote</Link> : <StatusPill tone={h.status === "confirmed" ? "ok" : "neutral"}>{h.status === "requested" ? "Requested" : h.status}</StatusPill>}
              </li>
            ))}</ul>
          )}
          {stays.length > 0 && (
            <CardRow>
              {stays.map((s) => (
                <PhotoCard key={s.ref} kind={kindIcon(s.kind)} title={s.name} sub={`${({ hotel: "Hotel", resort: "Resort", villa: "Villa", f1_hospitality: "F1 hospitality", sports: "Sports", private_event: "Private event" } as Record<string, string>)[s.kind] ?? "Experience"} · ${s.market}`} badge={s.fictional ? <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium">Fictional</span> : null}>
                  <details className="group mt-2 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="btn-secondary h-11! w-full cursor-pointer list-none rounded-xl!">Ask for dates</summary>
                    <form action={hotelAction} className="mt-3 grid gap-2">
                      <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="listingRef" value={s.ref} />
                      <div className="grid grid-cols-2 gap-2">
                        <label><span className="label">From</span><input type="date" name="startDate" className="field" required defaultValue={legs[0]?.departLocal.slice(0, 10)} /></label>
                        <label><span className="label">To</span><input type="date" name="endDate" className="field" defaultValue={legs.at(-1)?.departLocal.slice(0, 10)} /></label>
                      </div>
                      <label><span className="label">Guests</span><input type="number" min={1} name="guests" className="field" defaultValue={legs[0]?.passengers ?? 1} /></label>
                      <button className="btn-primary h-11! rounded-xl!">Request</button>
                    </form>
                  </details>
                </PhotoCard>
              ))}
            </CardRow>
          )}
          {perks.length > 0 && (
            <div className="mt-6">
              <p className="flex items-center gap-2 font-medium"><Gift size={17} aria-hidden />Member perks{points ? <span className="font-normal text-graphite"> · {points.available.toLocaleString()} points, {points.pending.toLocaleString()} pending</span> : null}</p>
              <ul className="mt-3 space-y-2">
                {perks.map((p) => (
                  <li key={p.code} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-platinum">
                    <span className="min-w-0 text-[14px]"><span className="block font-medium">{p.title}</span><span className="text-graphite">{p.partner} · {p.pointsCost ? `${p.pointsCost.toLocaleString()} points` : "Partner funded"}</span></span>
                    <form action={perkAction} className="shrink-0">
                      <input type="hidden" name="tripRef" value={trip.ref} /><input type="hidden" name="perkCode" value={p.code} /><input type="hidden" name="key" value={`${trip.ref}:${p.code}`} />
                      {p.requestRef && <input type="hidden" name="hospitalityRequestRef" value={p.requestRef} />}
                      <button className="btn-secondary btn-sm rounded-full!">Request perk</button>
                    </form>
                  </li>
                ))}
              </ul>
              {redemptions.length > 0 && <p className="mt-2 text-[12px] text-graphite">{redemptions.length} perk request{redemptions.length > 1 ? "s" : ""} on your account. Points have no cash value.</p>}
            </div>
          )}
        </section>
      )}

      {b && own && (
        <div className="mt-9">
          <Disclosure icon={<MessageSquare size={17} aria-hidden />} title="Need to change something?" sub={view?.changes.length ? `${view.changes.length} change${view.changes.length > 1 ? "s" : ""} on this booking` : "Operations reviews every change with you"}>
            {view?.changes.length ? <ul className="mb-3 space-y-1 text-[13px] text-graphite">{view.changes.map((c) => <li key={ts(c.created_at)}>{new Date(c.created_at as unknown as string).toUTCString().slice(5, 16)} · {({ checkout_superseded: "Price updated before you signed", schedule: "Schedule change from the operator", offer_revised: "Operator revised the quote", passengers: "Passenger change", other: "Change" } as Record<string, string>)[c.kind] ?? c.kind.replace(/_/g, " ")}{c.material ? ", needs your acceptance" : ""}</li>)}</ul> : null}
            <form action={changeAction} className="grid gap-2">
              <input type="hidden" name="bookingRef" value={b.ref} />
              <label className="sr-only" htmlFor="note">Describe the change</label>
              <textarea id="note" name="note" rows={2} className="field" placeholder="For example, move the return to Sunday afternoon" required minLength={5} />
              <button className="btn-secondary h-11! rounded-xl!">Send to operations</button>
            </form>
          </Disclosure>
        </div>
      )}

      <p className="mt-10 text-[12px] text-palladium">Trip {trip.ref}{request ? ` · request ${request.ref}` : ""}{b ? ` · booking ${b.ref}` : ""}</p>

      {signing && checkout && (
        <ActionBar label={payable} note="Total, 4% fee and taxes included">
          <button form="sign-form" className="btn-primary h-12! rounded-xl! px-6! text-[16px]!" disabled={checkout.tax_status !== "provided"}>Sign agreement</button>
        </ActionBar>
      )}
      {!signing && canPay && own && !intent?.status.match(/pending|requires_action/) && (
        <ActionBar label={payable} note={b?.kind === "charter" ? "Bank transfer recommended for jets" : "Card recommended"}>
          <button form="pay-form" className="btn-primary h-12! rounded-xl! px-6! text-[16px]!">Continue</button>
        </ActionBar>
      )}
    </AppPage>
  );
}
