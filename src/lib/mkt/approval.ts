// Account approval. New traveler accounts wait for EXJET operations before
// they can send trip requests. Only ops and admin can decide, and every
// decision is written to the audit log.
import { q, one } from "../db";
import { audit, forbidden, invalid, type Actor } from "./core";

export type Applicant = {
  id: string; email: string; first_name: string | null; last_name: string | null; company_name: string | null; account_type: string;
  phone: string | null; email_verified_at: string | null; phone_verified_at: string | null; approval_status: "pending" | "approved" | "declined";
  approval_note: string | null; approved_at: string | null; created_at: string;
};

const canDecide = (a: Actor) => a.role === "admin" || a.role === "ops";

export async function applicants(actor: Actor, status: "pending" | "approved" | "declined") {
  if (!canDecide(actor) && actor.role !== "finance") throw forbidden("EXJET operations access required");
  return q<Applicant>(
    `select id, email, first_name, last_name, company_name, account_type, phone, email_verified_at, phone_verified_at, approval_status, approval_note, approved_at, created_at
     from users where role = 'client' and deletion_requested_at is null and approval_status = $1
     order by ${status === "pending" ? "created_at asc" : "coalesce(approved_at, created_at) desc"} limit 200`, [status]);
}

export async function approvalCounts() {
  return (await one<{ pending: number; approved: number; declined: number }>(
    `select count(*) filter (where approval_status = 'pending')::int pending, count(*) filter (where approval_status = 'approved')::int approved,
       count(*) filter (where approval_status = 'declined')::int declined from users where role = 'client' and deletion_requested_at is null`))!;
}

export async function decideAccount(actor: Actor, userId: string, decision: "approved" | "declined", note: string) {
  if (!canDecide(actor)) throw forbidden("Only EXJET operations can approve accounts");
  if (decision !== "approved" && decision !== "declined") throw invalid("Pick approve or decline");
  if (decision === "declined" && note.length < 3) throw invalid("Add a short reason for the decline. The traveler does not see it.");
  const u = await one<{ id: string; email: string; role: string; email_verified_at: string | null; phone_verified_at: string | null }>(
    "select id, email, role, email_verified_at, phone_verified_at from users where id = $1 and deletion_requested_at is null", [userId]);
  if (!u || u.role !== "client") throw invalid("Account not found");
  if (decision === "approved" && (!u.email_verified_at || !u.phone_verified_at)) throw invalid("This traveler has not confirmed both codes yet");
  await q("update users set approval_status = $2, approved_at = case when $2 = 'approved' then now() else null end, approved_by = $3, approval_note = $4 where id = $1",
    [userId, decision, actor.userId, note.slice(0, 500) || null]);
  await audit(actor, `account.${decision}`, "user", userId, { note: note.slice(0, 200) });
  return u.email;
}
