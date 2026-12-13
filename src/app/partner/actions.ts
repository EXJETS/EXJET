"use server";
import { actionActor, run, str } from "@/lib/mkt/actions-util";
import { confirmFulfillment, setLegFbo } from "@/lib/mkt/bookings";
import { confirmPickup, answerEmptyLegRequest } from "@/lib/mkt/ground";
import { quoteHospitality, confirmHospitality, declineHospitality } from "@/lib/mkt/hospitality";

const back = (f: FormData) => (str(f, "back").startsWith("/partner") ? str(f, "back") : "/partner");

export async function partnerConfirmAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "Confirmation recorded. EXJET shows the trip as confirmed only once payment has cleared and every supplier has confirmed.", () => confirmFulfillment(actor, str(f, "contractId")).then(() => undefined));
}

export async function partnerFboAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "FBO confirmed and shared with the traveler and chauffeur.", async () => {
    const [legSeq, side] = str(f, "where").split(":");
    await setLegFbo(actor, str(f, "bookingRef"), { legSeq: Number(legSeq), side: side === "arrival" ? "arrival" : "departure", fboId: str(f, "fboId"), confirm: true });
  });
}

export async function partnerPickupAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "Exact pickup shared with the traveler.", () => confirmPickup(actor, str(f, "rideRef"), str(f, "exactPickup")));
}

export async function partnerHospQuoteAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "Quote sent to the traveler through EXJET.", () => quoteHospitality(actor, str(f, "ref"), {
    currency: str(f, "currency"), amount: str(f, "amount"), tax: str(f, "tax") || undefined, terms: str(f, "terms"), validUntil: new Date(`${str(f, "validUntil")}Z`).toISOString(),
  }).then(() => undefined));
}

export async function partnerHospConfirmAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "Booking confirmed.", () => confirmHospitality(actor, str(f, "ref"), str(f, "confirmation"), str(f, "note") || undefined).then(() => undefined));
}

export async function partnerHospDeclineAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "Request declined.", () => declineHospitality(actor, str(f, "ref"), str(f, "reason") || "Not available").then(() => undefined));
}

export async function partnerEmptyLegAction(f: FormData) {
  const actor = await actionActor("/partner");
  await run(back(f), "Answer recorded.", () => answerEmptyLegRequest(actor, str(f, "ref"), str(f, "answer") === "confirm" ? "operator_confirmed" : "declined"));
}
