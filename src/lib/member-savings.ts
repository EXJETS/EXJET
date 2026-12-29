// Membership savings (EXJET, Dec 21 2026): "compare membership vs jetcard challenger 300 example.
// Whole sale charter rate 7000-9200/hour + membership vs 13,000/hour jet card. Compare 25 50 75
// 100 hours", then "+ membership 55k" and "Focus heavily on savings with the membership".
// Fee follows src/lib/membership.ts (Dec 29 2026: $65,000 a year, or $45,000 a year on 5 years).
import { ANNUAL_FEE, MID_FEE, MID_YEARS, TERM_FEE, TERM_YEARS } from "@/lib/membership";
/** Dec 21 2026, EXJET: these are the rates he saw on the charter market over the past year. */
export const SAVINGS_BASIS = "Rates EXJET saw on the charter market over the past year. Not a quote.";
export const SAVINGS = {
  aircraft: "Challenger 300",
  wholesaleLow: 7000,
  wholesaleHigh: 9200,
  jetCard: 13000,
  fee: ANNUAL_FEE,
  /** Multi year plan, per year. */
  feeMid: MID_FEE,
  midYears: MID_YEARS,
  feeTerm: TERM_FEE,
  termYears: TERM_YEARS,
  hours: [25, 50, 75, 100],
} as const;

export function memberCost(hours: number, rate: number, fee: number = SAVINGS.fee) {
  return hours * rate + fee;
}
export function jetCardCost(hours: number, rate: number = SAVINGS.jetCard) {
  return hours * rate;
}
export function saved(hours: number, rate: number, card: number = SAVINGS.jetCard, fee: number = SAVINGS.fee) {
  return jetCardCost(hours, card) - memberCost(hours, rate, fee);
}
/** Flight hours after which the fee is paid back; null when the member rate is not lower. */
export function breakEvenHours(rate: number, card: number = SAVINGS.jetCard, fee: number = SAVINGS.fee) {
  return card > rate ? fee / (card - rate) : null;
}
// Dec 21 2026, user: "total quote is based on point to point so aircraft position to the departure
// airport to the arrival airport", then "Occupied and none occupied".
export const POINT_TO_POINT = "Every total quote is point to point: occupied and non occupied legs, from the aircraft's position to your departure airport, then on to your arrival airport. Subject to the 7.5% federal excise tax (FET) on U.S. flights, shown in the total.";
// Dec 21 2026, user: "Subject to FET", "On US flights".
// Dec 21 2026, user: "Members pay operators directly".
export const MEMBERS_PAY_DIRECT = "Members pay the operator directly for each flight. EXJET charges only the membership.";
export const FET_US = "Subject to FET on U.S. flights";
export const POINT_TO_POINT_SHORT = "Point to point total, positioning included";
export const usd0 = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
