// EXJET Membership. Dec 29 2026, EXJET: "private jet membership 65k a year or 45k a year 5 year commitment
// paid up front", with "Yes, update both" for the website. 1 year plan $65,000; 5 year plan $45,000 a year,
// paid up front as $225,000 at signing (the coordinator's reading of "paid up front", told to EXJET and not
// corrected). Replaces the Dec 23 plans ($40,000 a year, or $25,000 a year for 3 years paid as $75,000).
// "All memberships are paid upfront" (Dec 20). The fee is shown per year (P1Y).
export const ANNUAL_FEE = 65000;
export const TERM_FEE = 45000;
export const TERM_YEARS = 5;
export const TERM_TOTAL = TERM_FEE * TERM_YEARS;
const usd = (n: number) => "$" + n.toLocaleString("en-US");

export type Plan = { key: "annual" | "five_year"; name: string; feeUsd: number; feeLabel: string; period: string; termLine: string; priceLabel: string; isoDuration: string };

export const PLANS: Plan[] = [
  { key: "annual", name: "EXJET Membership", feeUsd: ANNUAL_FEE, feeLabel: usd(ANNUAL_FEE), period: "1 year", termLine: "A year, paid up front at signing.", priceLabel: `${usd(ANNUAL_FEE)} a year, paid up front`, isoDuration: "P1Y" },
  { key: "five_year", name: `EXJET Membership, ${TERM_YEARS} years`, feeUsd: TERM_FEE, feeLabel: usd(TERM_FEE), period: `${TERM_YEARS} years`, termLine: `A year for ${TERM_YEARS} years, paid as ${usd(TERM_TOTAL)} at signing.`, priceLabel: `${usd(TERM_FEE)} a year for ${TERM_YEARS} years, paid as ${usd(TERM_TOTAL)} at signing`, isoDuration: "P1Y" },
];

/** One line for both plans. */
export const PLANS_LINE = `${usd(ANNUAL_FEE)} a year, or ${usd(TERM_FEE)} a year on a ${TERM_YEARS} year term, paid as ${usd(TERM_TOTAL)} at signing`;

export const MEMBERSHIP = {
  name: "EXJET Membership",
  tier: "Membership",
  priceLabel: PLANS_LINE,
  inbox: "charter@exjet.com",
} as const;
