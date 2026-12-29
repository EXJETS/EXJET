// Everything the trip, quote and checkout screens need for one native trip,
// loaded once with the actor's own access rules.
import { notFound } from "next/navigation";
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
import { tripStatus, localDateTime } from "@/components/mkt/status";
import { quotePhotos } from "@/components/mkt/quotes";

export async function loadTrip(tripRef: string, next = `/trips/${tripRef}`) {
  const actor = await pageActor(next);
  let t;
  try { t = await tripForActor(actor, tripRef); } catch (e) { if (e instanceof MktError && e.code === "not_found") notFound(); throw e; }
  const { trip, request, legs, prefs } = t;
  const bRow = await one<{ ref: string }>("select ref from bookings where trip_id = $1 and booking_status <> 'cancelled' order by created_at desc limit 1", [trip.id]);
  const view = bRow ? await bookingView(actor, bRow.ref) : null;
  const b = view?.booking ?? null;
  const cards = trip.kind === "charter" ? await offerCardsForTrip(actor, tripRef) : [];
  const cmp = await compareOffers(cards);
  const status = tripStatus({ request_status: request?.status, booking_status: b?.booking_status, payment_status: b?.payment_status, signature_status: b?.signature_status });
  const hosp = await myHospitality(actor, trip.id);
  const own = trip.user_id === actor.userId;
  const checkout = view?.checkout ?? null;
  const contract = view?.contract ?? null;
  const expiredCheckout = checkout ? new Date(checkout.valid_until) <= new Date() : false;
  const canPay = !!(b && b.signature_status === "signed" && ["unpaid", "failed", "returned"].includes(b.payment_status) && checkout?.status === "open" && checkout.tax_status === "provided");
  const intent = view?.payments.at(-1) ?? null;
  const selected = b?.offer_version_id ? cards.find((c) => c.versionId === b.offer_version_id) ?? null : null;
  const carChoices = b && b.kind === "charter" && b.signature_status !== "signed" && selected?.includesChauffeur
    ? await Promise.all(legs.flatMap((l) => [
        { leg: l, side: "departure" as const, airportId: l.from.id },
        { leg: l, side: "arrival" as const, airportId: l.to.id },
      ]).map(async (x) => ({ ...x, options: await vehicleOptions({ airportId: x.airportId, passengers: x.leg.passengers }) })))
    : [];
  const stays = b ? (await listings({})).filter((l) => legs.some((leg) => l.airports.includes(leg.to.code))) : [];
  const tripAirports = new Set(legs.flatMap((l) => [l.from.code, l.to.code]));
  const perks = b ? (await perkCatalog(actor)).flatMap((p) => {
    if (p.airports.length && !p.airports.some((c) => tripAirports.has(c))) return [];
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
  const heroImg = trip.kind === "charter" && selected ? quotePhotos(selected)[0] : null;
  const heroPhoto = heroImg?.url ?? null;
  const heroPlaceholder = !!heroImg?.placeholder;
  const signing = !!(b && checkout && contract && b.signature_status !== "signed" && own && !expiredCheckout);
  const payable = checkout ? formatMoney(checkout.total_minor, checkout.currency) : null;
  const liveQuotes = cards.filter((c) => !c.expired).length;

  return {
    actor, trip, request, legs, prefs, view, b, cards, cmp, status, hosp, own, checkout, contract, expiredCheckout, canPay, intent, selected,
    carChoices, stays, perks, points, redemptions, round, title, subline, heroPhoto, heroPlaceholder, signing, payable, liveQuotes,
  };
}

export type TripData = Awaited<ReturnType<typeof loadTrip>>;

/** The one next step a traveler should take on this trip, if any. */
export function nextStep(d: TripData): { title: string; body: string; href?: string; cta?: string; tone: "action" | "wait" | "done" } | null {
  const { trip, b, request, liveQuotes, own } = d;
  const base = `/trips/${encodeURIComponent(trip.ref)}`;
  if (trip.kind !== "charter" && !b) return null;
  if (!b) {
    if (liveQuotes) return { tone: "action", title: `${liveQuotes} jet${liveQuotes > 1 ? "s" : ""} ready to book`, body: "Operators accepted your trip. Compare photos, details and the all in price, then pick one.", href: "#quotes", cta: "See quotes" };
    return { tone: "wait", title: request?.status === "submitted" ? "EXJET is reviewing your request" : "Waiting for operator quotes", body: "We send your trip to verified operators one by one. Each accepted jet appears here with its quote and photos." };
  }
  if (!own) return null;
  if (b.booking_status === "confirmed" || b.booking_status === "completed") return { tone: "done", title: "You are booked", body: "Every supplier confirmed. Your departure FBO and car details are on the timeline below." };
  if (b.payment_status === "cleared") return { tone: "wait", title: "Payment received", body: "The booking is confirmed once the operator confirms the aircraft and crew." };
  if (b.payment_status === "pending") return { tone: "wait", title: "Payment in progress", body: "Your booking is held. It is confirmed once the funds clear and the operator confirms.", href: `${base}/checkout?step=5`, cta: "Payment details" };
  if (b.signature_status === "signed") return { tone: "action", title: "Pay to secure your jet", body: "Your agreement is signed. Pay by card, or by wire with an operator credit card hold 24 hours before departure that confirms the trip.", href: `${base}/checkout?step=5`, cta: "Continue to payment" };
  return { tone: "action", title: "Finish booking your jet", body: "Review the price, name your passengers, add your car, sign the agreement and pay.", href: `${base}/checkout?step=1`, cta: "Continue checkout" };
}
