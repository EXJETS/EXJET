"use server";
import { safeNext } from "@/lib/safe-next";
import { actionActor, run, str } from "@/lib/mkt/actions-util";
import { airportByCode } from "@/lib/mkt/airports";
import { bookChauffeur, requestEmptyLeg, type Place, type RideMode } from "@/lib/mkt/ground";
import { prepareCheckout } from "@/lib/mkt/bookings";
import { requestHospitality, acceptHospitalityQuote, declineHospitality } from "@/lib/mkt/hospitality";
import { enroll, setAutoRenew } from "@/lib/mkt/membership";
import { startMembershipPayment } from "@/lib/mkt/expay";
import { redeemPerk } from "@/lib/mkt/loyalty";
import { invalid } from "@/lib/mkt/core";

const MODES: RideMode[] = ["airport_transfer", "city_to_city", "hourly", "round_trip"];

export async function bookRideAction(f: FormData) {
  const back = `/chauffeur?${new URLSearchParams({ airport: str(f, "airport"), pax: str(f, "passengers"), bags: str(f, "luggage") })}`;
  const actor = await actionActor(back);
  await run(back, "", async () => {
    const mode = str(f, "mode") as RideMode;
    if (!MODES.includes(mode)) throw invalid("Choose a ride type");
    const a = await airportByCode(str(f, "airport"));
    if (!a) throw invalid("Choose an airport");
    const vehicleClassId = str(f, "vehicleClassId");
    if (!vehicleClassId) throw invalid("Choose a vehicle");
    const airport: Place = { kind: "airport", airportId: a.id };
    const address: Place = { kind: "address", address: str(f, "address") };
    const fromAirport = str(f, "direction") !== "to_airport";
    let pickup: Place, dropoff: Place | undefined;
    if (mode === "city_to_city") { pickup = address; dropoff = { kind: "address", address: str(f, "address2") }; }
    else if (mode === "hourly") { pickup = fromAirport ? airport : address; }
    else { pickup = fromAirport ? airport : address; dropoff = fromAirport ? address : airport; }
    const res = await bookChauffeur(actor, {
      mode, vehicleClassId, pickup, dropoff, pickupLocal: str(f, "pickupLocal"), tz: a.tz,
      hours: mode === "hourly" ? Number(str(f, "hours") || 0) : undefined,
      returnLocal: mode === "round_trip" ? str(f, "returnLocal") : undefined,
      passengers: Number(str(f, "passengers") || 1), luggage: Number(str(f, "luggage") || 0), notes: str(f, "notes") || undefined,
    });
    await prepareCheckout(actor, res.bookingRef);
    return `/trips/${res.tripRef}/checkout?step=1`;
  });
}

export async function emptyLegAction(f: FormData) {
  const back = str(f, "back").startsWith("/empty-legs") ? str(f, "back") : "/empty-legs";
  const actor = await actionActor(back);
  await run(back, "", async () => {
    const r = await requestEmptyLeg(actor, str(f, "ref"), Number(str(f, "passengers") || 1));
    return `Request ${r.ref} sent. ${r.note}`;
  });
}

export async function stayRequestAction(f: FormData) {
  const back = safeNext(str(f, "back"), "/stays");
  const actor = await actionActor(back);
  await run(back, "", async () => {
    const r = await requestHospitality(actor, {
      listingRef: str(f, "listingRef"), tripRef: str(f, "tripRef") || undefined, startDate: str(f, "startDate"), endDate: str(f, "endDate") || str(f, "startDate"),
      guests: Number(str(f, "guests") || 1), category: str(f, "category") || undefined, notes: str(f, "notes") || undefined,
    });
    return `Request ${(r as { ref: string }).ref} sent to the partner. Nothing is booked until the partner quotes and you accept.`;
  });
}

export async function stayAcceptAction(f: FormData) {
  const actor = await actionActor("/stays");
  await run("/stays", "Quote accepted. The partner now confirms your booking.", () => acceptHospitalityQuote(actor, str(f, "ref")).then(() => undefined));
}

export async function stayDeclineAction(f: FormData) {
  const actor = await actionActor("/stays");
  await run("/stays", "Request withdrawn.", () => declineHospitality(actor, str(f, "ref"), "Withdrawn by traveler").then(() => undefined));
}

export async function enrollAction(f: FormData) {
  const actor = await actionActor("/rewards");
  await run("/rewards#membership", "", async () => {
    const scope = str(f, "useScope");
    const r = await enroll(actor, { useScope: scope === "personal" || scope === "business" ? scope : "personal_and_business" });
    const method = str(f, "method") === "card" ? "card" : "bank_transfer";
    const p = await startMembershipPayment(actor, r.invoice.id, method);
    const hosted = (p.intent.instructions as { hostedPath?: string }).hostedPath;
    if (method === "card" && hosted) return hosted;
    return `Membership ${r.membership.ref} is waiting for payment. Bank transfer instructions are below.`;
  });
}

export async function payInvoiceAction(f: FormData) {
  const actor = await actionActor("/rewards");
  await run("/rewards#membership", "", async () => {
    const method = str(f, "method") === "card" ? "card" : "bank_transfer";
    const p = await startMembershipPayment(actor, str(f, "invoiceId"), method);
    const hosted = (p.intent.instructions as { hostedPath?: string }).hostedPath;
    return method === "card" && hosted ? hosted : "Bank transfer instructions are below.";
  });
}

export async function autoRenewAction(f: FormData) {
  const actor = await actionActor("/rewards");
  await run("/rewards#membership", "Renewal setting saved.", () => setAutoRenew(actor, str(f, "renews") === "1").then(() => undefined));
}

export async function redeemAction(f: FormData) {
  const actor = await actionActor("/rewards");
  await run("/rewards#perks", "", async () => {
    const tripRef = str(f, "tripRef") || undefined;
    const r = await redeemPerk(actor, { perkCode: str(f, "code"), tripRef, idempotencyKey: `${tripRef ?? "none"}:${str(f, "code")}:${str(f, "nonce")}` });
    return `Perk requested (${r.redemption.ref}). The partner confirms it before it is final.`;
  });
}
