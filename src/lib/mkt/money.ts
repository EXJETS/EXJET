// Money helpers. Amounts are integers in minor units with an ISO 4217 code.
// Never add amounts of different currencies; convert with an explicit,
// recorded rate first.

export const CURRENCY_EXPONENT: Record<string, number> = {
  USD: 2, EUR: 2, GBP: 2, CHF: 2, CAD: 2, AED: 2, MXN: 2, AUD: 2, SGD: 2, JPY: 0,
};

export function exponent(currency: string) {
  const e = CURRENCY_EXPONENT[currency];
  if (e === undefined) throw new Error(`Unsupported currency ${currency}`);
  return e;
}

export function assertMinor(n: number, label = "amount") {
  if (!Number.isSafeInteger(n)) throw new Error(`${label} must be an integer number of minor units`);
  return n;
}

export type Money = { currency: string; minor: number };

export function toMinor(major: number | string, currency: string) {
  const e = exponent(currency);
  const s = String(major).trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(s)) throw new Error(`Invalid amount ${major}`);
  const [whole, frac = ""] = s.replace("-", "").split(".");
  if (frac.length > e) throw new Error(`Too many decimals for ${currency}`);
  const minor = Number(whole) * 10 ** e + Number((frac + "0".repeat(e)).slice(0, e) || 0);
  return assertMinor(s.startsWith("-") ? -minor : minor);
}

export function formatMoney(minor: number | string | bigint, currency: string, opts: { cents?: boolean } = {}) {
  const e = exponent(currency);
  const n = Number(minor);
  const showCents = opts.cents ?? n % 10 ** e !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, currencyDisplay: "symbol",
    minimumFractionDigits: showCents ? e : 0, maximumFractionDigits: showCents ? e : 0,
  }).format(n / 10 ** e);
}

// Integer percentage in basis points with round half up. 400 bps = 4%.
export function bpsOf(minor: number, bps: number) {
  assertMinor(minor);
  if (minor < 0) throw new Error("bpsOf expects a non negative amount");
  return Math.floor((minor * bps + 5000) / 10000);
}

// The fee rate is configurable per product in fee_rules (see rules.ts).
// Staging default: 400 bps = 4% on charter and paid ground bookings.
export const DEFAULT_FEE_BPS = 400;
export const formatBps = (bps: number) => `${(bps / 100).toFixed(bps % 100 ? 2 : 0)}%`;

export function sum(values: number[]) {
  return values.reduce((a, b) => assertMinor(a + b), 0);
}

// Convert using a rate expressed in parts per million (1.084000 => 1084000).
// Rounds half up in the target currency's minor units.
export function convert(minor: number, from: string, to: string, ratePpm: number) {
  assertMinor(minor);
  if (from === to) return minor;
  const scale = 10 ** (exponent(to) - exponent(from));
  const raw = (minor * ratePpm * scale) / 1_000_000;
  return Math.floor(raw + 0.5);
}

// Split an amount across weights so the parts add up exactly (largest
// remainder). Used to allocate refunds and multi leg prices.
export function allocate(total: number, weights: number[]) {
  assertMinor(total);
  const w = weights.reduce((a, b) => a + b, 0);
  if (w <= 0) throw new Error("weights must sum to more than zero");
  const raw = weights.map((x) => (total * x) / w);
  const base = raw.map(Math.floor);
  let rest = total - base.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) { if (rest <= 0) break; base[i] += 1; rest -= 1; }
  return base;
}
