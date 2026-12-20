// EXJET aircraft sales and acquisition fee. EXJET, Dec 20 2026:
// "Sales an acquisition fee $150,000 flat or 2% which ever is greater".
export const SALES_FEE = {
  flatUsd: 150000,
  pct: 2,
  flatLabel: "$150,000",
  pctLabel: "2%",
  short: "$150,000 or 2%, whichever is greater.",
  line: "Fee: $150,000 flat or 2% of the price, whichever is greater.",
} as const;

export function salesFeeUsd(priceUsd: number): number {
  return Math.max(SALES_FEE.flatUsd, Math.round((priceUsd * SALES_FEE.pct) / 100));
}
