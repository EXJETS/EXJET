// Operator directory for EXJET staff: certificates, fleet, private contacts,
// verification and approval for live RFQs. Contacts are visible only to staff.
// Imported records stay unverified until a named staff member verifies them.
import { q, one, tx } from "../db";
import { type Actor, audit, conflict, invalid, notFound, requireStaff } from "./core";

export type DirectoryRow = {
  id: string; kind: string; legal_name: string; trade_name: string | null; country: string | null; status: string; verification_status: string;
  approved_for_rfq: boolean; fictional: boolean; source: string; last_checked_at: string | null;
  certificate: string | null; cert_status: string | null; aircraft: number; eligible_aircraft: number; quote_desk: string | null; quote_desk_status: string | null;
};

export async function operatorDirectory(actor: Actor, opts: { search?: string; onlyApproved?: boolean; limit?: number; offset?: number } = {}) {
  requireStaff(actor);
  const params: unknown[] = [];
  const where: string[] = ["o.kind in ('operator','broker')"];
  if (opts.search) {
    params.push(`%${opts.search.toLowerCase()}%`);
    where.push(`(lower(o.legal_name) like $${params.length} or lower(coalesce(o.trade_name,'')) like $${params.length} or exists (select 1 from operator_certificates c2 where c2.org_id = o.id and lower(c2.certificate_number) like $${params.length}))`);
  }
  if (opts.onlyApproved) where.push("o.approved_for_rfq");
  params.push(Math.min(opts.limit ?? 50, 200), opts.offset ?? 0);
  const rows = await q<DirectoryRow>(
    `select o.id, o.kind, o.legal_name, o.trade_name, o.jurisdiction_country country, o.status, o.verification_status, o.approved_for_rfq, o.fictional, o.source, o.last_checked_at,
            (select c.authority || ' ' || c.certificate_number from operator_certificates c where c.org_id = o.id order by c.created_at limit 1) certificate,
            (select c.verification_status from operator_certificates c where c.org_id = o.id order by (c.verification_status = 'verified') desc limit 1) cert_status,
            (select count(distinct h.aircraft_id)::int from aircraft_operator_history h where h.org_id = o.id and h.valid_to is null) aircraft,
            (select count(distinct h.aircraft_id)::int from aircraft_operator_history h join aircraft_units u on u.id = h.aircraft_id where h.org_id = o.id and h.valid_to is null and u.eligibility_status = 'eligible') eligible_aircraft,
            (select ct.email from org_contacts ct where ct.org_id = o.id and ct.is_quote_desk limit 1) quote_desk,
            (select ct.verification_status from org_contacts ct where ct.org_id = o.id and ct.is_quote_desk limit 1) quote_desk_status
       from organizations o where ${where.join(" and ")}
      order by o.approved_for_rfq desc, o.legal_name limit $${params.length - 1} offset $${params.length}`,
    params,
  );
  const total = (await one<{ n: number }>(`select count(*)::int n from organizations o where ${where.join(" and ")}`, params.slice(0, -2)))!.n;
  return { rows, total };
}

export async function operatorDetail(actor: Actor, orgId: string) {
  requireStaff(actor);
  const org = await one<Record<string, unknown>>("select * from organizations where id = $1 and kind in ('operator','broker','chauffeur','hotel','experience')", [orgId]);
  if (!org) throw notFound("Operator");
  const certificates = await q("select id, authority, country, certificate_number, scope, verification_status, verified_at, evidence_note, source, last_checked_at from operator_certificates where org_id = $1 order by created_at", [orgId]);
  const contacts = await q("select id, purpose, name, title, email, phone, is_quote_desk, verification_status, verified_at, source, last_checked_at from org_contacts where org_id = $1 order by is_quote_desk desc, name", [orgId]);
  const bases = await q("select a.id, coalesce(a.icao, a.iata) code, a.name, a.city from org_bases b join mkt_airports a on a.id = b.airport_id where b.org_id = $1", [orgId]);
  const fleet = await q(
    `select u.id, m.manufacturer, m.model, m.category, u.serial_number, u.current_registration, u.year, u.seats, u.marketplace_status, u.eligibility_status, u.eligibility_reason, u.source, u.last_checked_at,
            (select count(*)::int from aircraft_operator_history h2 where h2.aircraft_id = u.id and h2.valid_to is null) listings
       from aircraft_operator_history h join aircraft_units u on u.id = h.aircraft_id join aircraft_models m on m.id = u.model_id
      where h.org_id = $1 and h.valid_to is null order by u.eligibility_status, m.model, u.serial_number limit 500`, [orgId]);
  const history = await q("select field, old_value, new_value, source, created_at from change_history where entity in ('organizations','org_contacts') and entity_id = $1 order by created_at desc limit 50", [orgId]);
  await audit(actor, "operator.viewed", "organization", orgId, {});
  return { org, certificates, contacts, bases, fleet, history };
}

/** Record a staff check of a certificate against the authority. */
export async function verifyCertificate(actor: Actor, certificateId: string, evidence: string) {
  requireStaff(actor);
  if (evidence.trim().length < 10) throw invalid("Describe how the certificate was checked (source and date)");
  const c = await one<{ org_id: string; verification_status: string }>("select org_id, verification_status from operator_certificates where id = $1", [certificateId]);
  if (!c) throw notFound("Certificate");
  await q("update operator_certificates set verification_status = 'verified', verified_by = $2, verified_at = now(), evidence_note = $3, last_checked_at = now() where id = $1", [certificateId, actor.userId, evidence.trim()]);
  await audit(actor, "certificate.verified", "operator_certificate", certificateId, { org: c.org_id, before: c.verification_status });
}

/** Designate one contact as the quote desk. RFQs go only to a verified quote desk. */
export async function designateQuoteDesk(actor: Actor, contactId: string) {
  requireStaff(actor);
  const c = await one<{ org_id: string; email: string | null }>("select org_id, email from org_contacts where id = $1", [contactId]);
  if (!c) throw notFound("Contact");
  if (!c.email) throw invalid("The quote desk needs an email address");
  await tx(async () => {
    await q("update org_contacts set is_quote_desk = false where org_id = $1 and is_quote_desk", [c.org_id]);
    await q("update org_contacts set is_quote_desk = true where id = $1", [contactId]);
  });
  await audit(actor, "contact.quote_desk", "org_contact", contactId, { org: c.org_id });
}

export async function verifyContact(actor: Actor, contactId: string, method: string) {
  requireStaff(actor);
  if (method.trim().length < 6) throw invalid("Say how the contact was verified");
  const c = await one<{ org_id: string }>("select org_id from org_contacts where id = $1", [contactId]);
  if (!c) throw notFound("Contact");
  await q("update org_contacts set verification_status = 'verified', verified_by = $2, verified_at = now(), last_checked_at = now() where id = $1", [contactId, actor.userId]);
  await audit(actor, "contact.verified", "org_contact", contactId, { org: c.org_id, method: method.trim() });
}

/**
 * Approve an operator for live RFQs. Requires a verified certificate (for
 * operators) and a verified quote desk. Being on an imported fleet list is
 * never enough.
 */
export async function approveForRfq(actor: Actor, orgId: string, approve: boolean) {
  requireStaff(actor);
  const o = await one<{ kind: string; status: string }>("select kind, status from organizations where id = $1", [orgId]);
  if (!o) throw notFound("Operator");
  if (approve) {
    if (o.kind === "operator") {
      const cert = await one("select 1 from operator_certificates where org_id = $1 and verification_status = 'verified'", [orgId]);
      if (!cert) throw conflict("Verify the operator's certificate first");
    }
    const desk = await one("select 1 from org_contacts where org_id = $1 and is_quote_desk and verification_status = 'verified'", [orgId]);
    if (!desk) throw conflict("Designate and verify the quote desk contact first");
  }
  await q(
    "update organizations set approved_for_rfq = $2, status = case when $2 then 'verified' else status end, verification_status = case when $2 then 'verified' else verification_status end, approved_at = case when $2 then now() else approved_at end, approved_by = case when $2 then $3::uuid else approved_by end, updated_at = now() where id = $1",
    [orgId, approve, actor.userId],
  );
  await audit(actor, approve ? "operator.approved_for_rfq" : "operator.rfq_suspended", "organization", orgId, {});
}

export async function approveAircraft(actor: Actor, aircraftId: string, approve: boolean) {
  requireStaff(actor);
  const u = await one<{ eligibility_status: string }>("select eligibility_status from aircraft_units where id = $1", [aircraftId]);
  if (!u) throw notFound("Aircraft");
  if (approve && u.eligibility_status !== "eligible") throw conflict("This aircraft does not meet the aircraft age rule");
  await q("update aircraft_units set marketplace_status = $2, updated_at = now() where id = $1", [aircraftId, approve ? "approved" : "rejected"]);
  await audit(actor, "aircraft.marketplace_status", "aircraft_unit", aircraftId, { approve });
}

export async function eligibilitySummary(actor: Actor) {
  requireStaff(actor);
  return q<{ kind: string; eligibility_status: string; basis: string | null; n: number }>(
    `select m.kind, u.eligibility_status, u.eligibility_basis basis, count(*)::int n from aircraft_units u join aircraft_models m on m.id = u.model_id group by 1,2,3 order by 1,2,3`);
}
