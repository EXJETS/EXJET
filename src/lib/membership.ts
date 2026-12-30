// EXJET Membership. Dec 30 2026, EXJET: "Member ship 55k 45k 35k", read as 1 year $55,000, 3 years at $45,000
// a year and 5 years at $35,000 a year. All memberships are paid up front ("All memberships are paid upfront",
// Dec 20), so the 3 year plan is $135,000 at signing and the 5 year plan $175,000 at signing (the coordinator's
// reading). Replaces the Dec 29 set ($65,000; $55,000 a year for 3 years; $45,000 a year for 5 years).
// The fee is shown per year (P1Y).
export const ANNUAL_FEE = 55000;
export const MID_FEE = 45000;
export const MID_YEARS = 3;
export const MID_TOTAL = MID_FEE * MID_YEARS;
export const TERM_FEE = 35000;
export const TERM_YEARS = 5;
export const TERM_TOTAL = TERM_FEE * TERM_YEARS;
const usd = (n: number) => "$" + n.toLocaleString("en-US");

export type Plan = { key: "annual" | "three_year" | "five_year"; name: string; feeUsd: number; feeLabel: string; period: string; termLine: string; priceLabel: string; totalUsd: number; isoDuration: string };

const term = (key: Plan["key"], fee: number, years: number): Plan => ({
  key, name: `EXJET Membership, ${years} years`, feeUsd: fee, feeLabel: usd(fee), period: `${years} years`,
  termLine: `A year for ${years} years, paid as ${usd(fee * years)} at signing.`,
  priceLabel: `${usd(fee)} a year for ${years} years, paid as ${usd(fee * years)} at signing`, totalUsd: fee * years, isoDuration: "P1Y",
});

export const PLANS: Plan[] = [
  { key: "annual", name: "EXJET Membership", feeUsd: ANNUAL_FEE, feeLabel: usd(ANNUAL_FEE), period: "1 year", termLine: "A year, paid up front at signing.", priceLabel: `${usd(ANNUAL_FEE)} a year, paid up front`, totalUsd: ANNUAL_FEE, isoDuration: "P1Y" },
  term("three_year", MID_FEE, MID_YEARS),
  term("five_year", TERM_FEE, TERM_YEARS),
];

// Dec 29 2026, EXJET: "With the membership. EXJET covers up to $5,000 in incidentals a year", then
// "No covers up to $5,000 in damages ect". Damage cover on all three plans, not trip charges; de icing,
// landing, handling, crew overnight, catering and ground transport stay with the member. Not called insurance.
export const DAMAGE_COVER_USD = 5000;
export const DAMAGE_COVER_LINE = "EXJET covers up to $5,000 in each membership year for incidental damage charged by an operator, such as damage to the cabin or special cleaning.";
export const DAMAGE_COVER_TERMS = [
  "Covers accidental damage by the member or their guests that an operator charges for, such as damage to the cabin or special cleaning.",
  "Up to $5,000 in total in each membership year, on every plan.",
  "The member pays any amount above $5,000 in a membership year.",
  "Deliberate damage is not covered.",
  "Trip charges such as de icing, landing, parking and handling fees, crew overnight, catering and ground transport are not damage and stay payable by the member on each quote.",
];

/** One line for all three plans. */
export const PLANS_LINE = `${usd(ANNUAL_FEE)} for 1 year, ${usd(MID_FEE)} a year for ${MID_YEARS} years (${usd(MID_TOTAL)} at signing), or ${usd(TERM_FEE)} a year for ${TERM_YEARS} years (${usd(TERM_TOTAL)} at signing)`;

export const MEMBERSHIP = {
  name: "EXJET Membership",
  tier: "Membership",
  priceLabel: PLANS_LINE,
  inbox: "charter@exjet.com",
} as const;
