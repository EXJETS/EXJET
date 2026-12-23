// EXJET Membership. EXJET, Dec 20 2026: "3 year mememberhsop is $35,000", "Upfront",
// "All memberships are paid upfront". Dec 21 2026: "Change membership to 65k", then
// "Keep both mememberships" (19:44 CT): the $65,000 membership and the $35,000 3 year plan.
// Dec 23 2026, EXJET (jet-charter-news channel): "keep membership at 40k a year", "or 25k for 3 years",
// then "$25,000 a year". 1 year plan $40,000; 3 year plan $25,000 a year. Whether the 3 year plan is
// paid up front is being checked with EXJET, so no line says so. The 3 year fee is per year (P1Y).
export type Plan = { key: "annual" | "three_year"; name: string; feeUsd: number; feeLabel: string; period: string; termLine: string; priceLabel: string; isoDuration: string };

export const PLANS: Plan[] = [
  { key: "annual", name: "EXJET Membership", feeUsd: 40000, feeLabel: "$40,000", period: "1 year", termLine: "A year, paid up front at signing.", priceLabel: "$40,000 a year, paid up front", isoDuration: "P1Y" },
  { key: "three_year", name: "EXJET Membership, 3 years", feeUsd: 25000, feeLabel: "$25,000", period: "3 years", termLine: "A year, on a 3 year term.", priceLabel: "$25,000 a year for 3 years", isoDuration: "P1Y" },
];

/** One line for both plans. */
export const PLANS_LINE = "$40,000 a year, or $25,000 a year on a 3 year term";

export const MEMBERSHIP = {
  name: "EXJET Membership",
  tier: "Membership",
  priceLabel: PLANS_LINE,
  inbox: "charter@exjet.com",
} as const;
