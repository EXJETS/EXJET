// Shared test helpers. Every scenario runs against the in-memory staging
// database with fictional seed data, sandbox payments and the email sink.
import { getDb, one, q } from "@/lib/db";
import { actorFor, type Actor } from "@/lib/mkt/core";

export async function ready() {
  await getDb();
}

export async function actor(email: string): Promise<Actor> {
  const u = await one<{ id: string; role: "client" | "admin" | "ops" | "finance" | "supplier"; email: string }>("select id, role, email from users where email = $1", [email]);
  if (!u) throw new Error(`No seeded user ${email}`);
  return actorFor(u);
}

export async function orgId(legalStart: string) {
  const o = await one<{ id: string }>("select id from organizations where legal_name like $1 || '%' order by created_at limit 1", [legalStart]);
  if (!o) throw new Error(`No org ${legalStart}`);
  return o.id;
}

export async function airportId(icao: string) {
  return (await one<{ id: string }>("select id from mkt_airports where icao = $1", [icao]))!.id;
}

export async function unit(registration: string) {
  return (await one<{ id: string; model_id: string }>("select id, model_id from aircraft_units where current_registration = $1", [registration]))!;
}

export async function vehicle(orgLegalStart: string, cls: string) {
  const id = await orgId(orgLegalStart);
  return (await one<{ id: string }>("select id from vehicle_classes where org_id = $1 and class = $2", [id, cls]))!.id;
}

/** A local wall-clock time some days ahead, as YYYY-MM-DDTHH:MM. */
export function localAhead(days: number, hhmm = "10:00") {
  const d = new Date(Date.now() + days * 86_400_000);
  return `${d.toISOString().slice(0, 10)}T${hhmm}`;
}
export const dateAhead = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
export const isoAhead = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();

export async function count(sql: string, params: unknown[] = []) {
  const r = await one<{ n: number }>(`select count(*)::int n from (${sql}) t`, params);
  return r?.n ?? 0;
}

export async function expectReject(p: Promise<unknown>, match?: RegExp | string) {
  try {
    await p;
  } catch (e) {
    const msg = (e as Error).message;
    if (match && !(typeof match === "string" ? msg.includes(match) : match.test(msg))) throw new Error(`Rejected with an unexpected message: ${msg}`);
    return e as Error & { code?: string };
  }
  throw new Error("Expected the call to be rejected, but it succeeded");
}

export { q, one };
