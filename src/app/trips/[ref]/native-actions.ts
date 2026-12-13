"use server";
import { headers } from "next/headers";
import { one } from "@/lib/db";
import { actionActor, run, str } from "@/lib/mkt/actions-util";
import { attachCharterChauffeur, prepareCheckout, selectOffer, signContract, uploadWireReceipt, requestChangeByTraveler } from "@/lib/mkt/bookings";
import { startBookingPayment, type Method } from "@/lib/mkt/expay";
import { requestHospitality } from "@/lib/mkt/hospitality";
import { redeemPerk } from "@/lib/mkt/loyalty";
import { invalid } from "@/lib/mkt/core";

const path = (tripRef: string, hash = "") => `/trips/${encodeURIComponent(tripRef)}${hash}`;
const co = (tripRef: string, step: number) => `/trips/${encodeURIComponent(tripRef)}/checkout?step=${step}`;

async function tripOf(bookingRef: string) {
  return (await one<{ ref: string }>("select t.ref from bookings b join mkt_trips t on t.id = b.trip_id where b.ref = $1", [bookingRef]))?.ref ?? "";
}

export async function selectOfferAction(f: FormData) {
  const tripRef = str(f, "tripRef");
  const actor = await actionActor(path(tripRef));
  await run(co(tripRef, 1), "Jet selected. Review your trip and the all in price.", async () => {
    const b = await selectOffer(actor, str(f, "versionId"));
    await prepareCheckout(actor, b.ref);
  });
}

export async function addCarAction(f: FormData) {
  const tripRef = str(f, "tripRef");
  const actor = await actionActor(path(tripRef));
  await run(co(tripRef, 2), "Chauffeur added. The updated price is shown.", async () => {
    const bookingRef = str(f, "bookingRef");
    const [legSeq, side] = str(f, "where").split(":");
    await attachCharterChauffeur(actor, bookingRef, { vehicleClassId: str(f, "vehicleClassId"), legSeq: Number(legSeq), side: side === "departure" ? "departure" : "arrival", address: str(f, "address") || undefined });
    await prepareCheckout(actor, bookingRef);
  });
}

export async function reviewPriceAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  await run(co(tripRef, 1), "Price refreshed.", async () => {
    const r = await prepareCheckout(actor, bookingRef, { payCurrency: str(f, "payCurrency") || undefined });
    if (r.material) return "Something material changed. Review the new version and sign again.";
  });
}

export async function signAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  await run(co(tripRef, 4), "Agreement signed. Payment is the last step.", async () => {
    await signContract(actor, bookingRef, { checkoutId: str(f, "checkoutId"), contractId: str(f, "contractId"), signedName: str(f, "signedName"), agreed: f.get("agreed") === "on", ip });
  });
}

export async function payAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  const method = (str(f, "method") === "card" ? "card" : "bank_transfer") as Method;
  await run(co(tripRef, 4), method === "card" ? "Card payment started." : "Bank transfer instructions are below. Your booking is not confirmed until the funds clear and the operator confirms.", async () => {
    const { intent } = await startBookingPayment(actor, bookingRef, { method });
    const hosted = (intent.instructions as { hostedPath?: string } | null)?.hostedPath;
    if (method === "card" && hosted && intent.status === "requires_action") return hosted;
  });
}

export async function receiptAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  await run(co(tripRef, 4), "Receipt saved for our team. Payment still shows as pending until the bank reports the funds.", async () => {
    const file = f.get("receipt");
    if (!(file instanceof File) || file.size === 0) throw invalid("Choose a file");
    if (file.size > 5_000_000) throw invalid("Files up to 5 MB");
    await uploadWireReceipt(actor, bookingRef, { fileName: file.name.slice(0, 120), bytes: Buffer.from(await file.arrayBuffer()) });
  });
}

export async function changeAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  await run(path(tripRef, "#changes"), "Change request sent to EXJET operations. Nothing changes until they confirm with you.", async () => {
    await requestChangeByTraveler(actor, bookingRef, str(f, "note"));
  });
}

const backTo = (f: FormData, tripRef: string, hash: string) => { const b = str(f, "back"); return b.startsWith(path(tripRef)) ? b : path(tripRef, hash); };

export async function hotelAction(f: FormData) {
  const tripRef = str(f, "tripRef");
  const actor = await actionActor(path(tripRef));
  await run(backTo(f, tripRef, "#extras"), "Request sent to the partner. It is not confirmed until they reply with a quote and you accept it.", async () => {
    await requestHospitality(actor, { listingRef: str(f, "listingRef"), tripRef, startDate: str(f, "startDate"), endDate: str(f, "endDate") || str(f, "startDate"), guests: Number(str(f, "guests") || "1"), notes: str(f, "notes") || undefined });
  });
}

export async function perkAction(f: FormData) {
  const tripRef = str(f, "tripRef");
  const actor = await actionActor(path(tripRef));
  await run(backTo(f, tripRef, "#extras"), "Perk requested. The partner confirms it before your trip.", async () => {
    await redeemPerk(actor, { perkCode: str(f, "perkCode"), tripRef, hospitalityRequestRef: str(f, "hospitalityRequestRef") || undefined, idempotencyKey: str(f, "key") });
  });
}
