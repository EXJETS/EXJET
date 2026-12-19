"use server";
import { headers } from "next/headers";
import { one } from "@/lib/db";
import { actionActor, run, str, withParam } from "@/lib/mkt/actions-util";
import { attachCharterChauffeur, prepareCheckout, saveManifest, selectOffer, signContract, uploadWireReceipt, requestChangeByTraveler } from "@/lib/mkt/bookings";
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
  await run(co(tripRef, 3), "Chauffeur added. The updated price is shown.", async () => {
    const bookingRef = str(f, "bookingRef");
    const [legSeq, side] = str(f, "where").split(":");
    await attachCharterChauffeur(actor, bookingRef, { vehicleClassId: str(f, "vehicleClassId"), legSeq: Number(legSeq), side: side === "departure" ? "departure" : "arrival", address: str(f, "address") || undefined });
    await prepareCheckout(actor, bookingRef);
  });
}

/** Passenger details, as on an airline booking: every traveler's name as it appears on the
 *  government photo ID they will show, and date of birth. No document numbers are taken. */
export async function manifestAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  // Errors return to the passengers step; success moves on to extras.
  await run(co(tripRef, 2), "Passenger details saved.", async () => {
    const count = Math.min(50, Math.max(1, Number(str(f, "count")) || 1));
    const today = new Date().toISOString().slice(0, 10);
    const people: string[] = [];
    for (let i = 0; i < count; i++) {
      const first = str(f, `p${i}_first`).trim(), middle = str(f, `p${i}_middle`).trim(), last = str(f, `p${i}_last`).trim(), dob = str(f, `p${i}_dob`).trim();
      const who = count > 1 ? `passenger ${i + 1}` : "the passenger";
      if (!first || !last) throw invalid(`Add the first and last name for ${who}, as on their ID.`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob >= today || dob < "1900-01-01") throw invalid(`Add a valid date of birth for ${who}.`);
      if ([first, middle, last].some((x) => x.length > 60)) throw invalid("Names must be 60 characters or fewer.");
      people.push(`${[first, middle, last].filter(Boolean).join(" ")} · born ${dob}`);
    }
    const phone = str(f, "leadPhone").trim().slice(0, 40);
    await saveManifest(actor, bookingRef, { leadName: people[0].split(" · ")[0], leadPhone: phone || undefined, passengers: people });
    return withParam(co(tripRef, 3), "ok", "Passenger details saved.");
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
  await run(co(tripRef, 5), "Agreement signed. Payment is the last step.", async () => {
    await signContract(actor, bookingRef, { checkoutId: str(f, "checkoutId"), contractId: str(f, "contractId"), signedName: str(f, "signedName"), agreed: f.get("agreed") === "on", ip });
  });
}

export async function payAction(f: FormData) {
  const bookingRef = str(f, "bookingRef");
  const tripRef = await tripOf(bookingRef);
  const actor = await actionActor(path(tripRef));
  const method = (str(f, "method") === "card" ? "card" : "bank_transfer") as Method;
  await run(co(tripRef, 5), method === "card" ? "Card payment started." : "Bank transfer instructions are below. Your booking is not confirmed until the funds clear and the operator confirms.", async () => {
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
