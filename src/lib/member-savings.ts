// Membership savings (EXJET, Dec 21 2026): "compare membership vs jetcard challenger 300 example.
// Whole sale charter rate 7000-9200/hour + membership vs 13,000/hour jet card. Compare 25 50 75
// 100 hours", then "+ membership 55k" and "Focus heavily on savings with the membership".
// Fee follows src/lib/membership.ts (Dec 30 2026: $55,000 for 1 year, $45,000 a year for 3, $35,000 a year for 5).
import { ANNUAL_FEE, MID_FEE, MID_YEARS, TERM_FEE, TERM_YEARS } from "@/lib/membership";
import { INTL_ROUND_TRIP, TAX_SHORT } from "@/lib/pricing";
/** Dec 29 2026: EXJET's own wholesale ranges by cabin (user, Dec 29). The $13,000 jet card is the comparison figure. */
export const SAVINGS_BASIS = "Member rates are EXJET's wholesale rate ranges by cabin as of December 2026, and $13,000 an hour is the jet card figure used for comparison. Not a quote.";
export const SAVINGS = {
  aircraft: "Challenger 300",
  // Dec 29 2026, EXJET: "rates 6500-9200 occuipied hour for super midsize" (was 7000-9200).
  wholesaleLow: 6500,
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

// Dec 29 2026, EXJET: "rates 6500-9200 occuipied hour for super midsize example Challenger 300/350/3500
// citation X/X+ G200/280 legacy 500/praetor 600  heavy 7500-10,000/hour ULR 9500-16,000/hour".
// Wholesale operator rates per occupied hour, members only. No light rate was given.
// Example aircraft for midsize, heavy and ULR match the membership brochure, page 7.
export const WHOLESALE_CABINS = [
  // Dec 29 2026, EXJET: "midsize 5500-7500/hour".
  { cabin: "Midsize", slug: "midsize", low: 5500, high: 7500, examples: "Citation XLS and XLS+; Hawker 800 and 900; Learjet 60" },
  { cabin: "Super midsize", slug: "super-midsize", low: 6500, high: 9200, examples: "Challenger 300, 350 and 3500; Citation X and X+; Gulfstream G200 and G280; Legacy 500; Praetor 600" },
  { cabin: "Heavy", slug: "heavy", low: 7500, high: 10000, examples: "Challenger 605 and 650; Falcon 900 and 2000; Gulfstream G450" },
  { cabin: "Ultra long range", slug: "ultra-long-range", low: 9500, high: 16000, examples: "Gulfstream G550, G650 and G700; Global 6000 and 7500; Falcon 7X and 8X" },
] as const;
/** The jet card comparison bills non occupied hours at the same hourly rate on both sides. */
/** Dec 29 2026: minimum billed hours per leg, worded as the membership brochure, page 7. */
export const LEG_MINIMUMS = "Each leg has a minimum billed time: 1 hour for light and midsize, 2 hours for super midsize, 3.5 to 4 hours for heavy and 5 to 6 hours for ultra long range. A leg shorter than the minimum is billed at the minimum. A domestic one way adds at most 1 hour of repositioning, on top of the minimum, charged at 25% to 75% off the occupied hourly rate, or at cost. Rates and minimum hours depend on the aircraft, operator, route and date, and the quote confirms both.";
// Dec 29 2026, EXJET: "Yes, fuel included" (wholesale rates).
export const FUEL_INCLUDED = "Fuel is included in the wholesale rate.";
export const SAME_RATE_NOTE = "The comparison bills occupied and non occupied hours at the full hourly rate on both sides. EXJET charges repositioning at 25% to 75% off the occupied hourly rate, or at cost, so a member's total can be lower.";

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
// Dec 30 2026, EXJET: "We don't bill 2 hours for repo unless necessary", "No and repo is charged at a discount or at cost" (not counted in the minimum), "25-75%", then "Floating fleet is occupied hours
// + 1 hour repo at most", "Depending on departure airport and route", and "International trips are round trip
// unless using a foreign operator based there".
export const REPO_NOTE = `Domestic one ways fly on floating fleet aircraft: you pay the occupied hours plus at most 1 hour of repositioning, depending on the departure airport and route. That hour is on top of the leg minimum and charged at 25% to 75% off the occupied hourly rate, or at cost, shown on the quote before you approve. ${INTL_ROUND_TRIP}`;
export const POINT_TO_POINT = `Every total quote is point to point: occupied and non occupied legs, from the aircraft's position to your departure airport, then on to your arrival airport. ${REPO_NOTE} Subject to ${TAX_SHORT}, shown in the total.`;
// Dec 21 2026, user: "Subject to FET", "On US flights".
// Dec 21 2026, user: "Members pay operators directly".
export const MEMBERS_PAY_DIRECT = "Members pay the operator directly for each flight. EXJET charges only the membership.";
export const FET_US = `Subject to ${TAX_SHORT}`;
export const POINT_TO_POINT_SHORT = "Point to point total, positioning included";
export const usd0 = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
