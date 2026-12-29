// Booking notice and payment, EXJET Dec 29 2026: "clients can pay by Card or wire. wire transfers require a CC hold
// to confirm trip and pay within 6 days after the trip to release the hold. book as low as 4 hours notice before
// departure on select routes. standard 24 hours notice and international 48 hours notice."
// Wording only: the site takes no card and places no hold. Does not apply to the membership fee.
export const NOTICE_HOURS = { standard: 24, international: 48, select: 4 } as const;
export const WIRE_DUE_DAYS = 6;

export const NOTICE_LINE = `Book with ${NOTICE_HOURS.standard} hours notice, ${NOTICE_HOURS.international} hours for international trips, and as little as ${NOTICE_HOURS.select} hours on select routes, subject to availability.`;
export const NOTICE_SHORT = `${NOTICE_HOURS.standard} hours notice, ${NOTICE_HOURS.international} international, as little as ${NOTICE_HOURS.select} hours on select routes.`;
export const HOLD_HOURS = 24;
// EXJET Dec 29 2026: "operators cc hold 24 hours before departure". Under 24 hours notice the hold is placed at booking (coordinator's reading).
export const WIRE_LINE = `With a wire, the operator places a credit card hold ${HOLD_HOURS} hours before departure, or at booking for trips booked with less than ${HOLD_HOURS} hours notice. The hold confirms the trip, and the wire is due within ${WIRE_DUE_DAYS} days after the trip, which releases the hold.`;
export const PAY_LINE = `Pay by card or wire. ${WIRE_LINE}`;

export const NOTICE_FAQ = { q: "How much notice do I need to book?", a: NOTICE_LINE };
export const PAY_FAQ = { q: "How can I pay for a trip?", a: PAY_LINE };
