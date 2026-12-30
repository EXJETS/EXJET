// Demo 3: book a standalone chauffeur, request a hotel and an event, redeem
// partner perks, earn and reverse demo points, and show an international
// itinerary with different supplier invoice currencies.
import { describe, it, expect, beforeAll } from "vitest";
import { ready, actor, orgId, airportId, unit, vehicle, localAhead, dateAhead, isoAhead, expectReject, q, one } from "./helpers";
import { bookChauffeur, confirmPickup, searchEmptyLegs, requestEmptyLeg } from "@/lib/mkt/ground";
import { prepareCheckout, signContract, bookingView, confirmFulfillment, attachCharterChauffeur, selectOffer } from "@/lib/mkt/bookings";
import { startBookingPayment, completeSandboxCard, createRefund, sandboxEvent, ledgerCheck, metrics } from "@/lib/mkt/expay";
import { completeBooking, pointsBalance, redeemPerk, perkCatalog, setRedemptionStatus, grantPoints } from "@/lib/mkt/loyalty";
import { listings, requestHospitality, quoteHospitality, acceptHospitalityQuote, confirmHospitality } from "@/lib/mkt/hospitality";
import { createCharterRequest } from "@/lib/mkt/requests";
import { reviewShortlist, sendRfqs, submitViaQuoteLink } from "@/lib/mkt/rfq";
import { publishOffer, offerCardsForTrip } from "@/lib/mkt/offers";

const s: Record<string, string> = {};
beforeAll(ready);

describe("demo 3: standalone chauffeur with card checkout and points", () => {
  it("books an airport transfer and shows the 4% ground fee", async () => {
    const traveler = await actor("traveler@example.test");
    const res = await bookChauffeur(traveler, {
      mode: "airport_transfer", vehicleClassId: await vehicle("Coastline", "suv"),
      pickup: { kind: "airport", airportId: await airportId("KSNA") }, dropoff: { kind: "address", address: "100 Fictional Way, Newport Beach" },
      pickupLocal: localAhead(5, "14:00"), passengers: 3, luggage: 3,
    });
    s.rideBooking = res.bookingRef;
    const { checkout } = await prepareCheckout(traveler, res.bookingRef);
    expect(Number(checkout.subtotal_minor)).toBe(24_500);
    expect(Number(checkout.fee_minor)).toBe(980);
    expect(Number(checkout.total_minor)).toBe(25_480);
    const view = await bookingView(traveler, res.bookingRef);
    expect(view.rides[0].pickup.exactPickup).toContain("Shared once"); // exact pickup only after the partner confirms
    await signContract(traveler, res.bookingRef, { checkoutId: checkout.id, contractId: view.contract!.id, signedName: "Taylor Traveler", agreed: true });
  });

  it("pays by sandbox card on a provider-hosted page and earns pending points", async () => {
    const traveler = await actor("traveler@example.test");
    const pay = await startBookingPayment(traveler, s.rideBooking);
    expect(pay.intent.method).toBe("card"); // card is the default for chauffeur
    expect(String(pay.intent.instructions.hostedUrl ?? pay.intent.instructions.url ?? JSON.stringify(pay.intent.instructions))).toContain("/expay/sandbox/card/");
    const other = await actor("traveler2@example.test");
    await expectReject(completeSandboxCard(other, pay.intent.provider_ref, "approve"), "not found");
    await completeSandboxCard(traveler, pay.intent.provider_ref, "approve");
    const bal = await pointsBalance(traveler.userId);
    expect(bal.pending).toBe(245); // 1 point per USD of the eligible pre-tax subtotal, no cash value
    expect(bal.available).toBe(0);
  });

  it("confirms the exact pickup, completes the ride and earns the points once", async () => {
    const partner = await actor("coastline.dispatch@example.test");
    const ride = (await one<{ ref: string; contract: string }>("select r.ref, c.id contract from chauffeur_rides r join bookings b on b.id = r.booking_id join booking_contracts c on c.booking_id = b.id where b.ref = $1", [s.rideBooking]))!;
    await confirmPickup(partner, ride.ref, "Arrivals curb, Terminal B door 4");
    await confirmFulfillment(partner, ride.contract);
    const ops = await actor("ops@example.test");
    const first = await completeBooking(ops, s.rideBooking);
    expect(first.earned).toBe(245);
    await expectReject(completeBooking(ops, s.rideBooking)); // no double award
    const traveler = await actor("traveler@example.test");
    expect(await pointsBalance(traveler.userId)).toEqual({ available: 245, pending: 0 });
    const view = await bookingView(traveler, s.rideBooking);
    expect(view.rides[0].pickup.exactPickup).toBe("Arrivals curb, Terminal B door 4");
  });

  it("reverses points after a refund and keeps the ledger balanced", async () => {
    const finance = await actor("finance@example.test");
    const contract = (await one<{ id: string }>("select c.id from booking_contracts c join bookings b on b.id = c.booking_id where b.ref = $1", [s.rideBooking]))!;
    const r = await createRefund(finance, s.rideBooking, { amountMinor: 25_480, reason: "Traveler cancelled, goodwill refund", allocation: { fee: 980, tax: 0, suppliers: [{ contractId: contract.id, minor: 24_500 }] }, idempotencyKey: "demo3-refund-1" });
    const again = await createRefund(finance, s.rideBooking, { amountMinor: 25_480, reason: "Traveler cancelled, goodwill refund", allocation: { fee: 980, tax: 0, suppliers: [{ contractId: contract.id, minor: 24_500 }] }, idempotencyKey: "demo3-refund-1" });
    expect(again.created).toBe(false); // same request twice refunds once
    await sandboxEvent("refund.settled", (await one<{ provider_ref: string }>("select provider_ref from refunds where id = $1", [r.refund.id]))!.provider_ref);
    const traveler = await actor("traveler@example.test");
    expect((await pointsBalance(traveler.userId)).available).toBe(0);
    expect(await ledgerCheck()).toEqual([]);
  });
});

describe("demo 3: hotel, event and perks inside a trip", () => {
  it("requests, quotes, accepts and confirms a fictional hotel with a partner-funded perk", async () => {
    const traveler = await actor("traveler@example.test");
    const ls = await listings({ kind: "hotel" });
    expect(ls.find((l) => l.ref === "HSP-FICT1")).toBeTruthy();
    const req = await requestHospitality(traveler, { listingRef: "HSP-FICT1", startDate: dateAhead(20), endDate: dateAhead(23), guests: 2, category: "Ocean view king" });
    expect(req.note).toContain("Nothing is held");
    s.hotelReq = req.ref;
    await expectReject(quoteHospitality(await actor("gridline.owner@example.test"), req.ref, { currency: "USD", amount: "3000", terms: "Free cancellation 7 days out", validUntil: isoAhead(48) })); // wrong partner
    await quoteHospitality(await actor("solstice.owner@example.test"), req.ref, { currency: "USD", amount: "2850", tax: "370.50", terms: "Free cancellation until 7 days before arrival; pay at the resort.", validUntil: isoAhead(48) });
    await acceptHospitalityQuote(traveler, req.ref);
    await confirmHospitality(await actor("solstice.owner@example.test"), req.ref, "SOL-FICT-88213");
    const row = await one<{ status: string; fee_minor: string }>("select status, fee_minor from hospitality_requests where ref = $1", [req.ref]);
    expect(row!.status).toBe("confirmed");
    expect(Number(row!.fee_minor)).toBe(0); // hotel fee stays off until partner terms are agreed
    const perk = await redeemPerk(traveler, { perkCode: "PERK-HOTEL-UPGRADE", hospitalityRequestRef: req.ref, idempotencyKey: "demo3-hotel-perk" });
    expect(perk.created).toBe(true);
    const twice = await redeemPerk(traveler, { perkCode: "PERK-HOTEL-UPGRADE", hospitalityRequestRef: req.ref, idempotencyKey: "demo3-hotel-perk" });
    expect(twice.created).toBe(false);
  });

  it("requests event access and redeems a points perk, then returns points on cancel", async () => {
    const traveler = await actor("traveler@example.test");
    const req = await requestHospitality(traveler, { listingRef: "HSP-FICT3", startDate: dateAhead(40), endDate: dateAhead(41), guests: 4, category: "Sunday only" });
    s.eventReq = req.ref;
    await expectReject(redeemPerk(traveler, { perkCode: "PERK-EVENT-ACCESS", hospitalityRequestRef: req.ref, idempotencyKey: "demo3-event-perk-0" }), "needs 5,000 points");
    await grantPoints(await actor("ops@example.test"), traveler.userId, 6000, "Staging demo balance");
    const r = await redeemPerk(traveler, { perkCode: "PERK-EVENT-ACCESS", hospitalityRequestRef: req.ref, idempotencyKey: "demo3-event-perk-1" });
    expect((await pointsBalance(traveler.userId)).available).toBe(1000);
    const finance = await actor("finance@example.test");
    const gbp = (await metrics(finance)).byCurrency.find((x) => x.currency === "GBP")!;
    expect(gbp.rewardsCosts).toBe(25_000); // EXJET's real share of the perk, kept apart from fee revenue
    await setRedemptionStatus(await actor("ops@example.test"), r.redemption.ref, "cancelled");
    expect((await pointsBalance(traveler.userId)).available).toBe(6000);
    const nonmember = await actor("traveler2@example.test");
    expect((await perkCatalog(nonmember)).some((p) => p.code === "PERK-EVENT-ACCESS")).toBe(false);
  });

  it("hides expired empty legs and refuses to book them", async () => {
    const legs = await searchEmptyLegs({});
    expect(legs.every((l) => new Date(l.expires_at ?? l.window_end ?? Date.now() + 1) > new Date())).toBe(true);
    expect(legs.find((l) => l.ref === "EL-FICT4")).toBeUndefined();
    await expectReject(requestEmptyLeg(await actor("traveler@example.test"), "EL-FICT4", 1));
  });
});

describe("demo 3: international itinerary with GBP and EUR supplier invoices", () => {
  it("quotes in GBP, adds a EUR car included, converts to USD before payment and keeps each supplier currency", async () => {
    const traveler = await actor("traveler@example.test");
    const ops = await actor("ops@example.test");
    const req = await createCharterRequest(traveler, {
      tripType: "one_way",
      legs: [{ fromAirportId: await airportId("EGGW"), toAirportId: await airportId("LFMN"), departLocal: localAhead(21, "11:00"), passengers: 4, luggage: { checked: 4, carryOn: 2 }, chauffeurPickup: true, chauffeurDropoff: false }],
    });
    const aurelia = await orgId("Aurelia");
    await reviewShortlist(ops, req.requestId, [aurelia]);
    const [sent] = await sendRfqs(ops, req.requestId, { baseUrl: "https://staging.example.test" });
    const falcon = await unit("G-FICU");
    const quote = await submitViaQuoteLink(sent.quoteUrl.split("/quote/")[1], {
      aircraftModelId: falcon.model_id, aircraftUnitId: falcon.id, currency: "GBP",
      legPrices: [{ seq: 1, amount: "18400" }], taxLines: [{ label: "UK Air Passenger Duty", amount: "960" }],
      schedule: [{ seq: 1, departLocal: localAhead(21, "11:00"), arriveLocal: localAhead(21, "14:05") }],
      seats: 10, terms: { cancellation: "50% retained within 14 days of departure." }, validUntil: isoAhead(48), approval: { name: "Aurelia duty manager", role: "dispatch" },
    });
    await publishOffer(ops, quote.versionId);
    const [card] = await offerCardsForTrip(traveler, req.tripRef);
    expect(card.currency).toBe("GBP");
    expect(card.feeMinor).toBe(73_600); // 4% of £18,400
    const b = await selectOffer(traveler, quote.versionId);
    await attachCharterChauffeur(traveler, b.ref, { vehicleClassId: await vehicle("Azur", "van"), legSeq: 1, side: "arrival", address: "Villa, Villefranche-sur-Mer" });
    const { checkout } = await prepareCheckout(traveler, b.ref, { payCurrency: "USD" });
    expect(checkout.currency).toBe("GBP");
    expect(checkout.pay_currency).toBe("USD");
    expect(checkout.fx?.from).toBe("GBP"); // the conversion is shown before payment
    expect(Number(checkout.pay_total_minor)).toBeGreaterThan(Number(checkout.total_minor));
    const contracts = await q<{ role: string; currency: string; amount_minor: string; traveler_price_minor: string }>("select role, currency, amount_minor, traveler_price_minor from booking_contracts c join bookings b on b.id = c.booking_id where b.ref = $1 order by role", [b.ref]);
    expect(contracts.map((c) => ({ ...c, amount_minor: Number(c.amount_minor), traveler_price_minor: Number(c.traveler_price_minor) }))).toEqual([
      { role: "air_carrier", currency: "GBP", amount_minor: 1_840_000, traveler_price_minor: 1_840_000 },
      { role: "chauffeur", currency: "EUR", amount_minor: 26_000, traveler_price_minor: 0 },
    ]);
    const view = await bookingView(traveler, b.ref);
    expect(view.contract!.rendered).toContain("Paid in USD");
    await signContract(traveler, b.ref, { checkoutId: checkout.id, contractId: view.contract!.id, signedName: "Taylor Traveler", agreed: true });
    const pay = await startBookingPayment(traveler, b.ref);
    expect(pay.intent.currency).toBe("USD");
    await sandboxEvent("payment.cleared", pay.intent.provider_ref);
    expect(await ledgerCheck()).toEqual([]);
    const ledger = await q<{ account: string; currency: string }>("select distinct account, currency from ledger_entries where booking_id = (select id from bookings where ref = $1)", [b.ref]);
    expect(ledger.some((l) => l.account === "supplier_payable" && l.currency === "GBP")).toBe(true);
    expect(ledger.some((l) => l.account === "supplier_payable" && l.currency === "EUR")).toBe(true);
    expect(ledger.some((l) => l.account === "fx_clearing")).toBe(true);
  });
});
