// EXJET Membership. EXJET, Dec 20 2026: "3 year mememberhsop is $35,000", "Upfront",
// "All memberships are paid upfront". Dec 21 2026: "Change membership to 65k", then
// "Keep both mememberships" (19:44 CT): the $65,000 membership and the $35,000 3 year plan.
// The $65,000 term is shown as one year (the earlier plan was $75,000 a year); confirm with EXJET.
export type Plan = { key: "annual" | "three_year"; name: string; feeUsd: number; feeLabel: string; period: string; termLine: string; priceLabel: string; isoDuration: string };

export const PLANS: Plan[] = [
  { key: "annual", name: "EXJET Membership", feeUsd: 65000, feeLabel: "$65,000", period: "1 year", termLine: "A year, paid up front at signing.", priceLabel: "$65,000 a year, paid up front", isoDuration: "P1Y" },
  { key: "three_year", name: "EXJET Membership, 3 years", feeUsd: 35000, feeLabel: "$35,000", period: "3 years", termLine: "For 3 years, paid up front at signing.", priceLabel: "$35,000 for 3 years, paid up front", isoDuration: "P3Y" },
];

/** One line for both plans. */
export const PLANS_LINE = "$65,000 a year or $35,000 for 3 years, paid up front";

export const MEMBERSHIP = {
  name: "EXJET Membership",
  tier: "Membership",
  priceLabel: PLANS_LINE,
  inbox: "charter@exjet.com",
} as const;
