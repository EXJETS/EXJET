// Staging only. Drives four fictional traveler trips from Dallas Love Field to
// Teterboro through the booking journey, one per state, so every booking screen
// can be reviewed: request sent, quotes in, passengers, agreement, pay, confirmed.
// Uses the fictional seed, the email sink and the EXPAY sandbox. Run after db:seed:
//   PGLITE_DIR=... npx tsx scripts/demo-journey.ts
import { getDb, one } from "../src/lib/db";
import { actorFor } from "../src/lib/mkt/core";
import { createCharterRequest } from "../src/lib/mkt/requests";
import { shortlistFor, reviewShortlist, sendRfqs, submitViaQuoteLink } from "../src/lib/mkt/rfq";
import { recordApproval, publishOffer } from "../src/lib/mkt/offers";
import { selectOffer, prepareCheckout, signContract, bookingView, fbosForAirport, setLegFbo, confirmFulfillment } from "../src/lib/mkt/bookings";
import { startBookingPayment, sandboxEvent } from "../src/lib/mkt/expay";
import { saveManifest } from "../src/lib/mkt/bookings";

if (process.env.VERCEL_ENV === "production" || process.env.DATABASE_URL) throw new Error("Staging only: run against the local staging database");

const actor = async (email: string) => {
  const u = await one<{ id: string; role: "client" | "admin" | "ops" | "finance" | "supplier"; email: string }>("select id, role, email from users where email = $1", [email]);
  if (!u) throw new Error(`No seeded user ${email}`);
  return actorFor(u);
};
const ap = async (icao: string) => (await one<{ id: string }>("select id from mkt_airports where icao = $1", [icao]))!.id;
const unit = async (reg: string) => (await one<{ id: string; model_id: string }>("select id, model_id from aircraft_units where current_registration = $1", [reg]))!;
const org = async (s: string) => (await one<{ id: string }>("select id from organizations where legal_name like $1 || '%' order by created_at limit 1", [s]))!.id;
const day = (n: number, hhmm: string) => `${new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)}T${hhmm}`;
const hours = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();

async function request(n: number) {
  const traveler = await actor("traveler@example.test");
  return createCharterRequest(traveler, {
    tripType: "one_way",
    categoryPref: "super_midsize",
    addons: ["catering", "wifi"],
    bags: { "Carry on": 4, Checked: 4 },
    legs: [{ fromAirportId: await ap("KDAL"), toAirportId: await ap("KTEB"), departLocal: day(n, "09:00"), passengers: 4, luggage: { checked: 5, carryOn: 4, oversize: "1 golf bag, 1 ski gear" }, chauffeurPickup: false }],
  });
}

async function quotes(req: { requestId: string }, n: number) {
  const ops = await actor("ops@example.test");
  await shortlistFor(ops, req.requestId);
  const northstar = await org("Northstar"), pacific = await org("Pacific Meridian");
  await reviewShortlist(ops, req.requestId, [northstar, pacific]);
  const sent = await sendRfqs(ops, req.requestId, { baseUrl: "https://staging.example.test" });
  const link = (id: string) => sent.find((s) => s.orgId === id)!.quoteUrl.split("/quote/")[1];
  const offers: string[] = [];
  for (const [o, reg, price, tax, arrive, seats, cancel, owner] of [
    [northstar, "N0XJ01", "28500", "2137.50", "13:05", 9, "Non-refundable within 72 hours of departure.", "northstar.owner@example.test"],
    [pacific, "N0PM01", "31000", "2325", "12:55", 10, "Free cancellation until 7 days before departure.", "pacific.owner@example.test"],
  ] as const) {
    const u = await unit(reg);
    const res = await submitViaQuoteLink(link(o), {
      aircraftModelId: u.model_id, aircraftUnitId: u.id, currency: "USD",
      legPrices: [{ seq: 1, amount: price }],
      taxLines: [{ label: "US federal excise tax (7.5%)", amount: tax }],
      schedule: [{ seq: 1, departLocal: day(n, "09:00"), arriveLocal: day(n, arrive) }],
      seats, terms: { cancellation: cancel }, validUntil: hours(48),
    });
    await recordApproval(await actor(owner), res.versionId, { name: "Owner (fictional)", role: "owner" });
    await publishOffer(ops, res.versionId);
    offers.push(res.versionId);
  }
  return offers;
}

async function main() {
  await getDb();
  const traveler = await actor("traveler@example.test");
  const out: Record<string, string> = {};

  out.requested = (await request(9)).tripRef;

  const b = await request(10);
  await quotes(b, 10);
  out.quoted = b.tripRef;

  const c = await request(11);
  const [cv] = await quotes(c, 11);
  const cb = await selectOffer(traveler, cv);
  await prepareCheckout(traveler, cb.ref);
  out.checkout = c.tripRef;
  out.checkoutBooking = cb.ref;

  const PAX = ["Avery Demo · born 1979-04-12", "Jordan Demo · born 1981-09-30", "Casey Demo · born 2008-02-17", "Morgan Demo · born 2011-06-05"];
  const named = async (n: number) => {
    const r = await request(n);
    const [v] = await quotes(r, n);
    const bk = await selectOffer(traveler, v);
    const { checkout: co } = await prepareCheckout(traveler, bk.ref);
    await saveManifest(traveler, bk.ref, { leadName: "Avery Demo", leadPhone: "+1 555 0100", passengers: PAX });
    return { r, bk, co };
  };
  const e = await named(13);
  out.agreement = e.r.tripRef;
  const f = await named(14);
  const fv = await bookingView(traveler, f.bk.ref);
  await signContract(traveler, f.bk.ref, { checkoutId: f.co.id, contractId: fv.contract!.id, signedName: "Avery Demo", agreed: true });
  out.pay = f.r.tripRef;

  const d = await request(12);
  const [dv] = await quotes(d, 12);
  const db = await selectOffer(traveler, dv);
  const { checkout } = await prepareCheckout(traveler, db.ref);
  await saveManifest(traveler, db.ref, { leadName: "Avery Demo", leadPhone: "+1 555 0100", passengers: PAX });
  const view = await bookingView(traveler, db.ref);
  await signContract(traveler, db.ref, { checkoutId: checkout.id, contractId: view.contract!.id, signedName: "Avery Demo", agreed: true });
  const pay = await startBookingPayment(traveler, db.ref);
  await sandboxEvent("payment.cleared", pay.intent.provider_ref, { id: `evt_journey_${db.ref}` });
  const dispatch = await actor("northstar.dispatch@example.test");
  const v2 = await bookingView(traveler, db.ref);
  for (const leg of v2.legs) for (const side of ["departure", "arrival"] as const) {
    const fbo = (await fbosForAirport(side === "departure" ? leg.from.id : leg.to.id))[0];
    if (fbo) await setLegFbo(dispatch, db.ref, { legSeq: leg.seq, side, fboId: fbo.id, confirm: true });
  }
  for (const c2 of v2.contracts) await confirmFulfillment(dispatch, c2.id);
  out.confirmed = d.tripRef;
  out.confirmedBooking = db.ref;
  const st = await one<{ booking_status: string }>("select booking_status from bookings where ref = $1", [db.ref]);
  out.confirmedStatus = st!.booking_status;
  console.log(JSON.stringify(out));
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
