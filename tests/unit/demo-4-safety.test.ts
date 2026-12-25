// Demo 4: expired and revised quotes, missing owner approval, pending wires,
// duplicate and out-of-order payment events, refunds and cross-account access.
// None may cause a duplicate payment or a false booking confirmation.
import { describe, it, expect, beforeAll } from "vitest";
import { ready, actor, orgId, airportId, unit, localAhead, isoAhead, count, expectReject, q, one } from "./helpers";
import { createCharterRequest, supplierRequests } from "@/lib/mkt/requests";
import { reviewShortlist, sendRfqs, submitViaQuoteLink, quoteLinkView, inboundQueue } from "@/lib/mkt/rfq";
import { publishOffer, reviseOffer, offerCardsForTrip, recordApproval } from "@/lib/mkt/offers";
import { selectOffer, prepareCheckout, signContract, bookingView, uploadWireReceipt, supplierBookings, manifestForSupplier, saveManifest } from "@/lib/mkt/bookings";
import { startBookingPayment, sandboxEvent, handleProviderWebhook, signEvent, ledgerCheck, createRefund, supplierPayouts, metrics, exceptions } from "@/lib/mkt/expay";
import { operatorDirectory } from "@/lib/mkt/operators";

beforeAll(ready);

type Setup = { tripRef: string; requestId: string; offerId: string; versionId: string; link: string };

async function quoteFor(opts: { validHours?: number; approved?: boolean; price?: string } = {}): Promise<Setup> {
  const traveler = await actor("traveler@example.test");
  const ops = await actor("ops@example.test");
  const req = await createCharterRequest(traveler, {
    tripType: "one_way",
    legs: [{ fromAirportId: await airportId("KSNA"), toAirportId: await airportId("KLAS"), departLocal: localAhead(9, "10:00"), passengers: 3, luggage: { checked: 3, carryOn: 1 }, chauffeurPickup: false, chauffeurDropoff: false }],
  });
  await reviewShortlist(ops, req.requestId, [await orgId("Northstar")]);
  const [sent] = await sendRfqs(ops, req.requestId, { baseUrl: "https://staging.example.test" });
  const link = sent.quoteUrl.split("/quote/")[1];
  const cl350 = await unit("N0XJ01");
  const res = await submitViaQuoteLink(link, {
    aircraftModelId: cl350.model_id, aircraftUnitId: cl350.id, currency: "USD",
    legPrices: [{ seq: 1, amount: opts.price ?? "12000" }], taxLines: [{ label: "US federal excise tax (7.5%)", amount: "900" }],
    schedule: [{ seq: 1, departLocal: localAhead(9, "10:00"), arriveLocal: localAhead(9, "11:05") }],
    seats: 9, terms: { cancellation: "Non-refundable within 72 hours." }, validUntil: isoAhead(opts.validHours ?? 48),
    ...(opts.approved === false ? {} : { approval: { name: "Northstar dispatch", role: "dispatch" } }),
  });
  return { tripRef: req.tripRef, requestId: req.requestId, offerId: res.offerId, versionId: res.versionId, link };
}

async function signedBooking(opts: { price?: string } = {}) {
  const setup = await quoteFor(opts);
  const ops = await actor("ops@example.test");
  const traveler = await actor("traveler@example.test");
  await publishOffer(ops, setup.versionId);
  const b = await selectOffer(traveler, setup.versionId);
  const { checkout } = await prepareCheckout(traveler, b.ref);
  const view = await bookingView(traveler, b.ref);
  await signContract(traveler, b.ref, { checkoutId: checkout.id, contractId: view.contract!.id, signedName: "Taylor Traveler", agreed: true });
  return { ...setup, bookingRef: b.ref, totalMinor: Number(checkout.total_minor), feeMinor: Number(checkout.fee_minor) };
}

const status = (ref: string) => one<{ booking_status: string; payment_status: string; signature_status: string }>("select booking_status, payment_status, signature_status from bookings where ref = $1", [ref]);

describe("quotes: expiry, revisions and approval", () => {
  it("never publishes, selects or checks out an expired quote", async () => {
    const ops = await actor("ops@example.test");
    const traveler = await actor("traveler@example.test");
    const a = await quoteFor({ validHours: 3 });
    await expectReject(publishOffer(ops, a.versionId, { now: new Date(Date.now() + 4 * 3600_000) }), "expired");
    const b = await quoteFor({ validHours: 3 });
    await publishOffer(ops, b.versionId);
    const later = new Date(Date.now() + 4 * 3600_000);
    const cards = await offerCardsForTrip(traveler, b.tripRef, { now: later });
    expect(cards[0].expired).toBe(true);
    await expectReject(selectOffer(traveler, b.versionId, { now: later }), "expired");
    const bk = await selectOffer(traveler, b.versionId);
    await expectReject(prepareCheckout(traveler, bk.ref, { now: later }), "expired");
  });

  it("refuses to publish without owner or dispatch approval", async () => {
    const ops = await actor("ops@example.test");
    const a = await quoteFor({ approved: false });
    await expectReject(publishOffer(ops, a.versionId), "approval is missing");
    await expectReject(recordApproval(await actor("pacific.owner@example.test"), a.versionId, { name: "Wrong company", role: "owner" })); // another operator cannot approve
  });

  it("a revised quote needs fresh acceptance before payment, and the signed version is kept", async () => {
    const ops = await actor("ops@example.test");
    const traveler = await actor("traveler@example.test");
    const s = await signedBooking();
    const cl350 = await unit("N0XJ01");
    const rev = await reviseOffer(await actor("northstar.owner@example.test"), s.offerId, {
      orgId: await orgId("Northstar"), aircraftModelId: cl350.model_id, aircraftUnitId: cl350.id, currency: "USD",
      legPrices: [{ seq: 1, amount: "13500" }], taxLines: [{ label: "US federal excise tax (7.5%)", amount: "1012.50" }],
      schedule: [{ seq: 1, departLocal: localAhead(9, "10:00"), arriveLocal: localAhead(9, "11:05") }],
      seats: 9, terms: { cancellation: "Non-refundable within 72 hours." }, validUntil: isoAhead(48), approval: { name: "Northstar owner", role: "owner" },
    });
    await publishOffer(ops, rev.versionId);
    expect((await status(s.bookingRef))!.signature_status).toBe("needs_reacceptance");
    await expectReject(startBookingPayment(traveler, s.bookingRef), "Sign the agreement");
    const { checkout } = await prepareCheckout(traveler, s.bookingRef);
    expect(Number(checkout.subtotal_minor)).toBe(1_350_000);
    const view = await bookingView(traveler, s.bookingRef);
    expect(view.signedDocs.length).toBe(1); // the earlier signed version is preserved
    expect(view.signedDocs[0].status).toBe("superseded");
    await signContract(traveler, s.bookingRef, { checkoutId: checkout.id, contractId: view.contract!.id, signedName: "Taylor Traveler", agreed: true });
    expect((await status(s.bookingRef))!.signature_status).toBe("signed");
    // The booking now points at the revision the traveler signed; the first signed version is kept unchanged.
    const bk = await one<{ offer_version_id: string }>("select offer_version_id from bookings where ref = $1", [s.bookingRef]);
    expect(bk!.offer_version_id).toBe(rev.versionId);
    const versions = await q<{ id: string; status: string }>("select id, status from offer_versions where offer_id = $1 order by version", [s.offerId]);
    expect(versions.map((v) => v.status)).toEqual(["accepted", "accepted"]);
  });
});

describe("payments: wires, duplicate and out-of-order events", () => {
  it("a pending wire or an uploaded receipt never confirms a booking", async () => {
    const traveler = await actor("traveler@example.test");
    const s = await signedBooking();
    const pay = await startBookingPayment(traveler, s.bookingRef);
    const again = await startBookingPayment(traveler, s.bookingRef);
    expect(again.created).toBe(false); // no second payment for the same checkout
    expect(again.intent.id).toBe(pay.intent.id);
    await uploadWireReceipt(traveler, s.bookingRef, { fileName: "wire-receipt.pdf", bytes: "fake receipt" });
    await sandboxEvent("payment.pending", pay.intent.provider_ref);
    expect(await status(s.bookingRef)).toMatchObject({ booking_status: "awaiting_payment", payment_status: "pending" });
    expect(await count("select 1 from ledger_entries where booking_id = (select id from bookings where ref = $1)", [s.bookingRef])).toBe(0);
  });

  it("ignores duplicates, stale events, bad signatures and wrong amounts", async () => {
    const traveler = await actor("traveler@example.test");
    const s = await signedBooking();
    const pay = await startBookingPayment(traveler, s.bookingRef);
    const pr = pay.intent.provider_ref;

    // Forged event: bad signature, nothing changes.
    const forged = JSON.stringify({ id: "evt_forged", type: "payment.cleared", object: pr, occurred_at: new Date().toISOString(), amount_minor: s.totalMinor, currency: "USD" });
    expect((await handleProviderWebhook(forged, "t=1,v1=deadbeef")).result).toBe("rejected");
    // A signed event that is too old is rejected too.
    const old = Math.floor(Date.now() / 1000) - 3600;
    expect((await handleProviderWebhook(forged, signEvent(forged, old))).result).toBe("rejected");
    expect((await status(s.bookingRef))!.payment_status).toBe("pending");

    // Amount mismatch is held as an exception, not cleared.
    const short = await sandboxEvent("payment.cleared", pr, { id: "evt_short", amount_minor: s.totalMinor - 100 });
    expect((await status(s.bookingRef))!.payment_status).toBe("pending");
    expect(short.outcome.result).toBe("exception");

    const t0 = new Date().toISOString();
    const first = await sandboxEvent("payment.cleared", pr, { id: "evt_clear_1", occurred_at: t0 });
    expect(first.outcome.result).toBe("applied");
    const dup = await sandboxEvent("payment.cleared", pr, { id: "evt_clear_1", occurred_at: t0 });
    expect(dup.outcome.result).toBe("duplicate");
    const second = await sandboxEvent("payment.cleared", pr, { id: "evt_clear_2" });
    expect(second.outcome.result).toBe("stale_ignored");
    const late = await sandboxEvent("payment.pending", pr, { id: "evt_pending_late", occurred_at: new Date(Date.now() - 60_000).toISOString() });
    expect(late.outcome.result).toBe("stale_ignored"); // out of order: an older pending never undoes cleared

    const bookingId = (await one<{ id: string }>("select id from bookings where ref = $1", [s.bookingRef]))!.id;
    expect(await count("select 1 from ledger_txns where booking_id = $1 and kind = 'booking_payment'", [bookingId])).toBe(1);
    expect((await status(s.bookingRef))!.booking_status).toBe("awaiting_supplier_confirmation"); // paid, not confirmed
    expect(await ledgerCheck()).toEqual([]);
    const open = await exceptions(await actor("finance@example.test"));
    expect(open.some((e) => e.kind === "amount_mismatch")).toBe(true);
  });

  it("a returned payment reverses the ledger and removes the confirmation path", async () => {
    const traveler = await actor("traveler@example.test");
    const s = await signedBooking();
    const pay = await startBookingPayment(traveler, s.bookingRef);
    await sandboxEvent("payment.cleared", pay.intent.provider_ref);
    await sandboxEvent("payment.returned", pay.intent.provider_ref, { reason: "Sandbox return" });
    expect(await status(s.bookingRef)).toMatchObject({ payment_status: "returned", booking_status: "awaiting_payment" });
    expect(await ledgerCheck()).toEqual([]);
  });
});

describe("refunds", () => {
  it("refunds once per request, never more than was paid, and only by finance", async () => {
    const traveler = await actor("traveler@example.test");
    const finance = await actor("finance@example.test");
    const s = await signedBooking();
    const pay = await startBookingPayment(traveler, s.bookingRef);
    await sandboxEvent("payment.cleared", pay.intent.provider_ref);
    const contract = (await one<{ id: string }>("select c.id from booking_contracts c join bookings b on b.id = c.booking_id where b.ref = $1", [s.bookingRef]))!;
    await expectReject(createRefund(await actor("ops@example.test"), s.bookingRef, { amountMinor: 100, reason: "Not finance", allocation: { fee: 100, tax: 0, suppliers: [] }, idempotencyKey: "x" }));
    await expectReject(createRefund(finance, s.bookingRef, { amountMinor: s.totalMinor + 1, reason: "Too much refund", allocation: { fee: s.feeMinor, tax: 90_000, suppliers: [{ contractId: contract.id, minor: 1_200_001 }] }, idempotencyKey: "too-much" }));
    await expectReject(createRefund(finance, s.bookingRef, { amountMinor: 500, reason: "Allocation mismatch", allocation: { fee: 100, tax: 0, suppliers: [] }, idempotencyKey: "mismatch" }), "add up");
    const r1 = await createRefund(finance, s.bookingRef, { amountMinor: 48_000, reason: "Partial refund of the fee", allocation: { fee: 48_000, tax: 0, suppliers: [] }, idempotencyKey: "partial-1" });
    const r1b = await createRefund(finance, s.bookingRef, { amountMinor: 48_000, reason: "Partial refund of the fee", allocation: { fee: 48_000, tax: 0, suppliers: [] }, idempotencyKey: "partial-1" });
    expect(r1b.created).toBe(false);
    expect(r1b.refund.id).toBe(r1.refund.id);
    expect((await status(s.bookingRef))!.payment_status).toBe("partially_refunded");
    await expectReject(createRefund(finance, s.bookingRef, { amountMinor: 1, reason: "Fee already refunded", allocation: { fee: 1, tax: 0, suppliers: [] }, idempotencyKey: "fee-over" }), "exceeds the fee");
    expect(await count("select 1 from refunds where booking_id = (select id from bookings where ref = $1)", [s.bookingRef])).toBe(1);
    expect(await ledgerCheck()).toEqual([]);
  });
});

describe("access across accounts", () => {
  it("travelers never see other travelers' trips, and suppliers only their own work", async () => {
    const s = await signedBooking();
    const traveler = await actor("traveler@example.test");
    await saveManifest(traveler, s.bookingRef, { leadName: "Taylor Traveler", passengers: ["Taylor Traveler", "Guest One"] });
    const other = await actor("traveler2@example.test");
    await expectReject(bookingView(other, s.bookingRef), "not found");
    await expectReject(offerCardsForTrip(other, s.tripRef), "not found");
    await expectReject(startBookingPayment(other, s.bookingRef), "not found");

    const pacific = await actor("pacific.owner@example.test");
    const pacificId = await orgId("Pacific Meridian"), northstarId = await orgId("Northstar");
    await expectReject(supplierBookings(pacific, northstarId));
    await expectReject(supplierPayouts(pacific, northstarId));
    await expectReject(supplierRequests(pacific, northstarId));
    await expectReject(manifestForSupplier(pacific, pacificId, s.bookingRef), "not found");
    // The carrier sees its manifest only after payment clears.
    const ns = await actor("northstar.dispatch@example.test");
    await expectReject(manifestForSupplier(ns, northstarId, s.bookingRef), "once payment has cleared");
    expect((await supplierBookings(pacific, pacificId)).some((b) => b.booking_ref === s.bookingRef)).toBe(false);

    // Staff-only screens refuse travelers and suppliers.
    await expectReject(operatorDirectory(traveler));
    await expectReject(inboundQueue(pacific));
    await expectReject(metrics(traveler));
    await expectReject(publishOffer(pacific, s.versionId));
  });

  it("a quote link opens only its own RFQ and expires", async () => {
    const a = await quoteFor();
    const view = await quoteLinkView(a.link);
    expect(view.orgName).toBe("Northstar Charter Air");
    await expectReject(quoteLinkView("not-a-real-token-1234567890abcdef"), "not found");
    const afterDeparture = new Date(Date.now() + 10 * 86_400_000);
    await expectReject(quoteLinkView(a.link, afterDeparture), "expired");
  });
});
