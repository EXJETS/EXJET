// Shared marketplace plumbing: feature flag, actors and access control,
// audit trail, notifications sink, references and errors.
import { randomInt } from "node:crypto";
import { q, one } from "../db";
import type { User } from "../session";
import { marketplaceDbAllowed } from "./dbguard";

// ---------------------------------------------------------------- flag
// The native marketplace (EXJET's own charter intake, quoting and EXPAY) is a
// staging feature. It is off in production unless someone sets
// EXJET_MARKETPLACE=on there on purpose, after EXJET approves deployment.
export function marketplaceEnabled() {
  if (!marketplaceDbAllowed()) return false;
  const v = process.env.EXJET_MARKETPLACE;
  if (v === "on") return true;
  if (v === "off") return false;
  return process.env.VERCEL_ENV !== "production" && process.env.NODE_ENV !== "production"
    ? true
    : process.env.VERCEL_ENV === "preview";
}

export function isStaging() {
  return process.env.VERCEL_ENV !== "production";
}

// ---------------------------------------------------------------- errors
export class MktError extends Error {
  constructor(public code: "not_found" | "forbidden" | "invalid" | "conflict" | "expired" | "unverified", message: string) {
    super(message);
  }
}
export const notFound = (what = "Record") => new MktError("not_found", `${what} not found`);
export const forbidden = (msg = "You do not have access to this record") => new MktError("forbidden", msg);
export const invalid = (msg: string) => new MktError("invalid", msg);
export const conflict = (msg: string) => new MktError("conflict", msg);

// ---------------------------------------------------------------- actors
export type Actor = {
  userId: string;
  role: User["role"];
  email: string;
  orgs: { orgId: string; role: string; kind: string }[];
};

export async function actorFor(user: Pick<User, "id" | "role" | "email">): Promise<Actor> {
  const orgs = await q<{ org_id: string; role: string; kind: string }>(
    "select m.org_id, m.role, o.kind from org_members m join organizations o on o.id = m.org_id where m.user_id = $1",
    [user.id],
  );
  return { userId: user.id, role: user.role, email: user.email, orgs: orgs.map((o) => ({ orgId: o.org_id, role: o.role, kind: o.kind })) };
}

export const isStaff = (a: Actor) => a.role === "admin" || a.role === "ops" || a.role === "finance";
export const isFinance = (a: Actor) => a.role === "admin" || a.role === "finance";

export function requireStaff(a: Actor) {
  if (!isStaff(a)) throw forbidden("EXJET operations access required");
}
export function requireFinance(a: Actor) {
  if (!isFinance(a)) throw forbidden("EXJET finance access required");
}

export function memberRole(a: Actor, orgId: string) {
  return a.orgs.find((o) => o.orgId === orgId)?.role ?? null;
}

// Supplier users act only for organizations they belong to. Staff may act
// for any organization (for example entering an emailed quote).
export function requireOrgAccess(a: Actor, orgId: string, roles?: string[]) {
  if (isStaff(a)) return;
  const r = memberRole(a, orgId);
  if (!r) throw forbidden();
  if (roles && !roles.includes(r) && r !== "owner" && r !== "admin") throw forbidden("Your team role does not allow this action");
}

// ---------------------------------------------------------------- refs
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function ref(prefix: string, n = 6) {
  let s = "";
  for (let i = 0; i < n; i++) s += ALPHA[randomInt(0, ALPHA.length)];
  return `${prefix}-${s}`;
}

// ---------------------------------------------------------------- audit
export async function audit(actor: Actor | null, action: string, entity: string, entityId: string | null, detail: Record<string, unknown> = {}) {
  await q("insert into audit_log (actor_user_id, actor_role, action, entity, entity_id, detail) values ($1,$2,$3,$4,$5,$6)", [
    actor?.userId ?? null, actor?.role ?? "system", action, entity, entityId, JSON.stringify(detail),
  ]);
}

// ---------------------------------------------------------------- notify
// Staging never emails or texts real customers or suppliers. Every
// notification is written to the sink. A copy is delivered only to safe
// test recipients (STAGING_SAFE_RECIPIENT_DOMAINS, default example.test).
export function safeRecipient(addr: string | null | undefined) {
  if (!addr) return false;
  const domains = (process.env.STAGING_SAFE_RECIPIENT_DOMAINS || "example.test").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
  const at = addr.toLowerCase().split("@")[1];
  return !!at && domains.includes(at);
}

export type NotifyKind = "new_quote" | "quote_expiring" | "signature" | "payment_cleared" | "booking_confirmed" | "material_change" | "new_rfq" | "payout" | "refund" | "invite";

export async function notify(n: { kind: NotifyKind; userId?: string | null; orgId?: string | null; to?: string | null; subject: string; body: string; related?: string }) {
  let to = n.to ?? null;
  if (!to && n.userId) to = (await one<{ email: string }>("select email from users where id = $1", [n.userId]))?.email ?? null;
  // In staging nothing leaves the sink. Live delivery is not wired in this build.
  const delivery = !to ? "sink" : isStaging() ? (safeRecipient(to) ? "sink" : "blocked_unsafe_recipient") : "not_configured";
  await q(
    "insert into notifications (kind, user_id, org_id, to_addr, channel, subject, body, related, delivery) values ($1,$2,$3,$4,'in_app',$5,$6,$7,$8)",
    [n.kind, n.userId ?? null, n.orgId ?? null, to, n.subject, n.body, n.related ?? null, delivery],
  );
}

export async function notifyOrg(orgId: string, kind: NotifyKind, subject: string, body: string, related?: string) {
  const members = await q<{ user_id: string }>("select user_id from org_members where org_id = $1", [orgId]);
  if (!members.length) return notify({ kind, orgId, subject, body, related });
  for (const m of members) await notify({ kind, orgId, userId: m.user_id, subject, body, related });
}

// ---------------------------------------------------------------- time
// Convert a local wall clock time at an IANA zone to UTC. Works without
// external libraries by asking Intl for the zone offset at that instant.
export function zonedToUtc(local: string, tz: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) throw invalid("Use a local date and time like 2027-03-14T09:30");
  const [, y, mo, d, h, mi] = m.map(Number) as unknown as number[];
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const offset = (t: number) => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(t)).reduce<Record<string, string>>((acc, p) => { acc[p.type] = p.value; return acc; }, {});
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    return asUtc - t;
  };
  let t = guess - offset(guess);
  t = guess - offset(t);
  return new Date(t);
}

export function formatLocal(local: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) return local;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
  return d.toLocaleString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function tzAbbr(tz: string, at: Date = new Date()) {
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? tz;
}
