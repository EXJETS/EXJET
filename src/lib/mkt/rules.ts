// Configurable marketplace rules: fees by product, the aircraft age rule and
// nonmember booking eligibility. Staff change them; every change is audited.
import { q, one } from "../db";
import { audit, requireStaff, invalid, type Actor } from "./core";
import { ruleFromJson, type EligibilityRule } from "./eligibility";
import { bpsOf } from "./money";

export type FeeProduct = "charter" | "empty_leg" | "ground" | "ground_included" | "hotel" | "event";
export type FeeRule = { product: FeeProduct; bps: number; applies: boolean; status: string; note: string | null };

export async function feeRule(product: FeeProduct): Promise<FeeRule> {
  const r = await one<FeeRule>("select product, bps, applies, status, note from fee_rules where product = $1", [product]);
  if (!r) return { product, bps: 0, applies: false, status: "missing", note: null };
  return { ...r, bps: Number(r.bps) };
}

export async function feeRules() {
  return (await q<FeeRule>("select product, bps, applies, status, note from fee_rules order by product")).map((r) => ({ ...r, bps: Number(r.bps) }));
}

/** Fee on the eligible pre-tax quoted subtotal. One fee, no second card or EXPAY surcharge. */
export async function feeFor(product: FeeProduct, subtotalMinor: number) {
  const r = await feeRule(product);
  const bps = r.applies ? r.bps : 0;
  return { bps, minor: bpsOf(subtotalMinor, bps), rule: r };
}

export async function setFeeRule(actor: Actor, product: FeeProduct, patch: { bps: number; applies: boolean; status: "staging_default" | "confirmed" | "needs_partner_terms"; note?: string }) {
  requireStaff(actor);
  if (product === "ground_included" && patch.applies) throw invalid("An included car is never charged again");
  if (!Number.isInteger(patch.bps) || patch.bps < 0 || patch.bps > 2000) throw invalid("Fee must be between 0 and 20%");
  const before = await feeRule(product);
  await q("update fee_rules set bps=$2, applies=$3, status=$4, note=coalesce($5,note), updated_by=$6, updated_at=now() where product=$1", [product, patch.bps, patch.applies, patch.status, patch.note ?? null, actor.userId]);
  await audit(actor, "fee_rule.update", "fee_rule", null, { product, before, after: patch });
}

export async function getRule<T = unknown>(key: string): Promise<T | null> {
  const r = await one<{ value: T }>("select value from marketplace_rules where key = $1", [key]);
  return r ? r.value : null;
}

export async function setRule(actor: Actor, key: string, value: unknown) {
  requireStaff(actor);
  const before = await getRule(key);
  await q("insert into marketplace_rules (key, value, updated_by) values ($1,$2,$3) on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()", [key, JSON.stringify(value), actor.userId]);
  await audit(actor, "rule.update", "marketplace_rule", null, { key, before, after: value });
}

export async function eligibilityRule(): Promise<EligibilityRule> {
  return ruleFromJson(await getRule("aircraft_eligibility"));
}

export type NonmemberRule = Record<"charter" | "empty_leg" | "ground" | "hotel" | "event", boolean>;
export async function nonmemberRule(): Promise<NonmemberRule> {
  const v = (await getRule<Partial<NonmemberRule>>("nonmember_booking")) ?? {};
  return { charter: v.charter ?? true, empty_leg: v.empty_leg ?? true, ground: v.ground ?? true, hotel: v.hotel ?? false, event: v.event ?? false };
}
