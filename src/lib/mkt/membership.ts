// Membership: enrollment, renewal, status and entitlements.
// Staging offer: $25,000 a year for one named individual, for personal or
// business travel, plus the disclosed 4% marketplace and payment fee on
// eligible bookings. This does not change any existing agreement or
// production pricing; plans are marked staging_only.
import { q, one, tx } from "../db";
import { type Actor, audit, conflict, invalid, isStaff, notFound, notify, ref, requireStaff } from "./core";
import { nonmemberRule, type NonmemberRule } from "./rules";

export type Plan = { code: string; name: string; currency: string; price_minor: string; period_months: number; fee_bps: number; entitlements: string[]; staging_only: boolean };
export type Membership = { id: string; ref: string; user_id: string; plan_code: string; status: string; use_scope: string; starts_on: string | null; ends_on: string | null; renews: boolean; created_at: string };

export async function plans() {
  return q<Plan>("select * from membership_plans order by price_minor");
}

function addMonths(d: Date, months: number) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate()));
  return x;
}
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The member's current membership, with lapsed status applied on read. */
export async function membershipFor(userId: string, now = new Date()): Promise<(Membership & { active: boolean; plan: Plan }) | null> {
  const m = await one<Membership>("select * from memberships where user_id = $1 and status in ('pending_payment','active') order by created_at desc limit 1", [userId])
    ?? await one<Membership>("select * from memberships where user_id = $1 order by created_at desc limit 1", [userId]);
  if (!m) return null;
  if (m.status === "active" && m.ends_on && new Date(`${m.ends_on}T23:59:59Z`) < now) {
    await q("update memberships set status = 'lapsed', updated_at = now() where id = $1 and status = 'active'", [m.id]);
    m.status = "lapsed";
  }
  const plan = (await one<Plan>("select * from membership_plans where code = $1", [m.plan_code]))!;
  return { ...m, active: m.status === "active", plan };
}

export async function isActiveMember(userId: string, now = new Date()) {
  return (await membershipFor(userId, now))?.active ?? false;
}

/** Can this user book the product? Members always can; nonmembers per the configurable rule. */
export async function canBook(userId: string, product: keyof NonmemberRule, now = new Date()) {
  if (await isActiveMember(userId, now)) return { allowed: true, reason: "member" as const };
  const rule = await nonmemberRule();
  return rule[product] ? { allowed: true, reason: "open_to_nonmembers" as const } : { allowed: false, reason: "members_only" as const };
}

export async function requireBookable(userId: string, product: keyof NonmemberRule, now = new Date()) {
  const r = await canBook(userId, product, now);
  if (!r.allowed) throw invalid("This is a member benefit. Join EXJET membership to request it.");
  return r;
}

/** Start enrollment: a pending membership and its first invoice. Payment goes through EXPAY. */
export async function enroll(actor: Actor, input: { planCode?: string; useScope?: "personal" | "business" | "personal_and_business"; memberName?: string }, opts: { now?: Date } = {}) {
  const now = opts.now ?? new Date();
  const plan = await one<Plan>("select * from membership_plans where code = $1", [input.planCode ?? "individual_annual"]);
  if (!plan) throw notFound("Plan");
  const current = await membershipFor(actor.userId, now);
  if (current?.status === "active") throw conflict("You already have an active membership. Renew it from your account.");
  return tx(async () => {
    let m = current?.status === "pending_payment" ? current : null;
    if (!m) {
      const row = (await one<Membership>(
        "insert into memberships (ref, user_id, plan_code, use_scope) values ($1,$2,$3,$4) returning *",
        [ref("MEM"), actor.userId, plan.code, input.useScope ?? "personal_and_business"]))!;
      m = { ...row, active: false, plan };
    }
    const start = now, end = addMonths(now, plan.period_months);
    const inv = await one<{ id: string; ref: string; amount_minor: string; currency: string; status: string }>(
      `insert into membership_invoices (ref, membership_id, period_start, period_end, currency, amount_minor, idempotency_key) values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (idempotency_key) do update set idempotency_key = excluded.idempotency_key returning id, ref, amount_minor, currency, status`,
      [ref("INV"), m.id, iso(start), iso(end), plan.currency, plan.price_minor, `membership:${m.id}:initial`]);
    await audit(actor, "membership.enroll_started", "membership", m.id, { plan: plan.code, staging: true });
    return { membership: m, invoice: inv! };
  });
}

/** Create the renewal invoice for the next period. Idempotent per period. */
export async function createRenewalInvoice(actor: Actor, membershipId: string) {
  const m = await one<Membership>("select * from memberships where id = $1", [membershipId]);
  if (!m || (m.user_id !== actor.userId && !isStaff(actor))) throw notFound("Membership");
  if (!["active", "lapsed"].includes(m.status) || !m.ends_on) throw conflict("Only an active or lapsed membership can be renewed");
  const plan = (await one<Plan>("select * from membership_plans where code = $1", [m.plan_code]))!;
  const startD = new Date(`${m.ends_on}T00:00:00Z`);
  const s = new Date(startD.getTime() + 86_400_000);
  const start = m.status === "lapsed" ? new Date() : s;
  const end = addMonths(start, plan.period_months);
  const inv = (await one<{ id: string; ref: string; amount_minor: string; currency: string; status: string }>(
    `insert into membership_invoices (ref, membership_id, period_start, period_end, currency, amount_minor, idempotency_key) values ($1,$2,$3,$4,$5,$6,$7)
     on conflict (idempotency_key) do update set idempotency_key = excluded.idempotency_key returning id, ref, amount_minor, currency, status`,
    [ref("INV"), m.id, iso(start), iso(end), plan.currency, plan.price_minor, `membership:${m.id}:renewal:${m.ends_on}`]))!;
  await audit(actor, "membership.renewal_invoiced", "membership", m.id, { invoice: inv.ref });
  return inv;
}

/** Called by EXPAY when a membership invoice payment clears. */
export async function onMembershipInvoicePaid(invoiceId: string) {
  const inv = await one<{ id: string; membership_id: string; period_start: string; period_end: string; status: string }>("select * from membership_invoices where id = $1", [invoiceId]);
  if (!inv || inv.status === "paid") return;
  const m = (await one<Membership>("select * from memberships where id = $1", [inv.membership_id]))!;
  await q("update membership_invoices set status = 'paid', paid_at = now() where id = $1", [inv.id]);
  const startsOn = m.starts_on && m.status === "active" ? m.starts_on : String(inv.period_start).slice(0, 10);
  await q("update memberships set status = 'active', starts_on = $2, ends_on = $3, updated_at = now() where id = $1", [m.id, startsOn, String(inv.period_end).slice(0, 10)]);
  await notify({ kind: "payment_cleared", userId: m.user_id, subject: "Your EXJET membership is active", body: `Membership ${m.ref} is active until ${String(inv.period_end).slice(0, 10)} (staging).`, related: m.ref });
  await audit(null, "membership.activated", "membership", m.id, { invoice: inv.id });
}

export async function setAutoRenew(actor: Actor, renews: boolean) {
  const m = await membershipFor(actor.userId);
  if (!m) throw notFound("Membership");
  await q("update memberships set renews = $2, updated_at = now() where id = $1", [m.id, renews]);
  await audit(actor, "membership.auto_renew", "membership", m.id, { renews });
}

export async function cancelMembership(actor: Actor, membershipId: string, reason: string) {
  requireStaff(actor);
  await q("update memberships set status = 'cancelled', renews = false, updated_at = now() where id = $1", [membershipId]);
  await audit(actor, "membership.cancelled", "membership", membershipId, { reason });
}

export async function membershipView(actor: Actor, now = new Date()) {
  const m = await membershipFor(actor.userId, now);
  const invoices = m ? await q<{ id: string; ref: string; period_start: string; period_end: string; currency: string; amount_minor: string; status: string; paid_at: string | null }>(
    "select id, ref, period_start, period_end, currency, amount_minor, status, paid_at from membership_invoices where membership_id = $1 order by created_at desc", [m.id]) : [];
  return { membership: m, invoices, plans: await plans(), nonmember: await nonmemberRule() };
}

export async function membersList(actor: Actor) {
  requireStaff(actor);
  return q<{ ref: string; email: string; status: string; ends_on: string | null; renews: boolean }>(
    "select m.ref, u.email, m.status, m.ends_on, m.renews from memberships m join users u on u.id = m.user_id order by m.created_at desc limit 200");
}
