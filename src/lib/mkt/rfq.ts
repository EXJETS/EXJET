// Native RFQs, email first.
//
// 1. EXJET suggests a shortlist of verified operators from operating area,
//    aircraft category, suitable eligible fleet and capacity. A match never
//    means an aircraft is available.
// 2. Operations reviews the shortlist. Nothing is sent before that.
// 3. Each approved operator gets an individual RFQ from the EXJET charter
//    mailbox with a unique reference and a secure quote link that needs no
//    account. In staging every RFQ goes to the email sink only.
// 4. Replies arrive in the test inbox, are matched by reference and sender,
//    and stay as data for staff review. Nothing in an email is executed.
import { randomBytes } from "node:crypto";
import { q, one, tx } from "../db";
import { sha256 } from "../security";
import { type Actor, audit, conflict, invalid, isStaging, notFound, ref, requireStaff } from "./core";
import { greatCircleKm } from "./airports";
import { getCategory } from "../catalog";
import { legsForTrip, requestPrefLines, type RequestPrefs } from "./requests";
import { submitOffer, offerInput } from "./offers";

export const RFQ_MAILBOX = () => process.env.EXJET_RFQ_MAILBOX || "charter@exjet.com";
export const TEST_INBOX = "rfq-replies@inbox.exjet.test";
const LINK_TTL_HOURS = 72;

const CATEGORY_RANK: Record<string, number> = { light: 1, midsize: 2, "super-midsize": 3, heavy: 4, "ultra-long-range": 5 };

type Candidate = { orgId: string; name: string; score: number; reasons: string[]; matchedUnits: number };

/** Suggest operators for a request. Writes suggestions only; sends nothing. */
export async function suggestShortlist(actor: Actor | null, requestId: string): Promise<Candidate[]> {
  if (actor) requireStaff(actor);
  const req = await one<{ id: string; trip_id: string; category_pref: string | null; status: string }>("select id, trip_id, category_pref, status from mkt_requests where id = $1", [requestId]);
  if (!req) throw notFound("Request");
  const legs = await legsForTrip(req.trip_id);
  const maxPax = Math.max(...legs.map((l) => l.passengers));
  const airports = await q<{ id: string; lat: number; lon: number; country: string; city: string; region: string | null }>(
    "select id, lat, lon, country, city, region from mkt_airports where id = any($1::uuid[])", [legs.flatMap((l) => [l.from.id, l.to.id])]);
  const apById = new Map(airports.map((a) => [a.id, a]));
  const first = apById.get(legs[0].from.id)!;
  const longestKm = Math.max(...legs.map((l) => greatCircleKm(apById.get(l.from.id)!, apById.get(l.to.id)!)));

  const orgs = await q<{ id: string; legal_name: string; trade_name: string | null; areas_served: string[]; jurisdiction_country: string | null }>(
    `select o.id, o.legal_name, o.trade_name, o.areas_served, o.jurisdiction_country from organizations o
      where o.kind = 'operator' and o.approved_for_rfq and o.status = 'verified'
        and exists (select 1 from operator_certificates c where c.org_id = o.id and c.verification_status = 'verified')
        and exists (select 1 from org_contacts ct where ct.org_id = o.id and ct.is_quote_desk and ct.verification_status = 'verified')`);
  const out: Candidate[] = [];
  for (const o of orgs) {
    const units = await q<{ seats: number | null; range_nm: number | null; category: string; typical_seats: number | null }>(
      `select u.seats, m.range_nm, m.category, m.typical_seats from aircraft_operator_history h join aircraft_units u on u.id = h.aircraft_id join aircraft_models m on m.id = u.model_id
        where h.org_id = $1 and h.valid_to is null and u.marketplace_status = 'approved' and u.eligibility_status = 'eligible'`, [o.id]);
    const suited = units.filter((u) => (u.seats ?? u.typical_seats ?? 0) >= maxPax);
    if (!suited.length) continue; // no eligible aircraft that seats the group
    const reasons: string[] = [];
    let score = 0;
    const bases = await q<{ lat: number; lon: number; code: string }>("select a.lat, a.lon, coalesce(a.icao, a.iata) code from org_bases b join mkt_airports a on a.id = b.airport_id where b.org_id = $1", [o.id]);
    const nearest = bases.map((b) => ({ code: b.code, km: greatCircleKm(b, first) })).sort((a, b) => a.km - b.km)[0];
    if (nearest && nearest.km <= 150) { score += 40; reasons.push(`Based at ${nearest.code}, ${Math.round(nearest.km)} km from departure (straight line)`); }
    else if (nearest && nearest.km <= 800) { score += 20; reasons.push(`Nearest base ${nearest.code}, ${Math.round(nearest.km)} km from departure (straight line)`); }
    const areas = (o.areas_served ?? []).map((a) => a.toLowerCase());
    if (o.jurisdiction_country === first.country || areas.some((a) => a.includes(first.country.toLowerCase()) || a.includes(first.city.toLowerCase()) || (first.region && a.includes(first.region.toLowerCase())))) { score += 15; reasons.push("Serves the departure area"); }
    const rangeOk = suited.filter((u) => !u.range_nm || u.range_nm * 1.852 >= longestKm * 1.1);
    if (rangeOk.length) { score += 20; reasons.push(`${rangeOk.length} eligible aircraft with seats for ${maxPax} and range for the longest leg on paper`); }
    else reasons.push(`Seats for ${maxPax}, but the longest leg may need a fuel stop`);
    if (req.category_pref && suited.some((u) => u.category === req.category_pref)) { score += 15; reasons.push(`Has the ${getCategory(req.category_pref)?.name ?? req.category_pref.replace(/[_-]/g, " ")} class requested`); }
    else if (req.category_pref) {
      const want = CATEGORY_RANK[req.category_pref] ?? 0;
      if (suited.some((u) => (CATEGORY_RANK[u.category] ?? 0) >= want)) { score += 5; reasons.push("Has a larger class than requested"); }
    }
    reasons.push("Directory match only. Availability is unknown until the operator quotes.");
    out.push({ orgId: o.id, name: o.trade_name ?? o.legal_name, score, reasons, matchedUnits: suited.length });
  }
  out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  for (const c of out) {
    await q(
      `insert into rfq_shortlists (request_id, org_id, score, reasons, matched_units) values ($1,$2,$3,$4,$5)
       on conflict (request_id, org_id) do update set score = excluded.score, reasons = excluded.reasons, matched_units = excluded.matched_units`,
      [requestId, c.orgId, c.score, JSON.stringify(c.reasons), c.matchedUnits]);
  }
  await audit(actor, "rfq.shortlist_suggested", "mkt_request", requestId, { candidates: out.length });
  return out;
}

export async function shortlistFor(actor: Actor, requestId: string) {
  requireStaff(actor);
  return q<{ org_id: string; name: string; score: number; reasons: string[]; matched_units: number; status: string; dispatched: boolean; rfq_ref: string | null }>(
    `select s.org_id, coalesce(o.trade_name, o.legal_name) name, s.score, s.reasons, s.matched_units, s.status,
            (d.id is not null) dispatched, d.rfq_ref
       from rfq_shortlists s join organizations o on o.id = s.org_id
       left join request_dispatches d on d.request_id = s.request_id and d.org_id = s.org_id
      where s.request_id = $1 order by s.score desc, name`, [requestId]);
}

/** Operations approve or remove operators from the shortlist. */
export async function reviewShortlist(actor: Actor, requestId: string, approveOrgIds: string[], removeOrgIds: string[] = []) {
  requireStaff(actor);
  for (const id of approveOrgIds) {
    const r = await q("update rfq_shortlists set status = 'approved', reviewed_by = $3, reviewed_at = now() where request_id = $1 and org_id = $2 returning org_id", [requestId, id, actor.userId]);
    if (!r.length) throw invalid("Only operators on the suggested shortlist can be approved. Add an operator through the directory first.");
  }
  for (const id of removeOrgIds) await q("update rfq_shortlists set status = 'removed', reviewed_by = $3, reviewed_at = now() where request_id = $1 and org_id = $2", [requestId, id, actor.userId]);
  await audit(actor, "rfq.shortlist_reviewed", "mkt_request", requestId, { approved: approveOrgIds.length, removed: removeOrgIds.length });
}

function rfqRef(requestRef: string) {
  return `${requestRef}-${ref("Q", 4).slice(2)}`;
}

/** Record an outbound email in the sink. This release never delivers RFQ email. */
async function sinkEmail(from: string, to: string, subject: string, body: string, related: string) {
  const status = isStaging() ? "blocked_staging" : "not_configured";
  await q("insert into outbox (to_addr, subject, body, related, status) values ($1,$2,$3,$4,$5)", [to, subject, `From: ${from}\n\n${body}`, related, status]);
}

/**
 * Send one individual RFQ per approved shortlisted operator that has not had
 * one yet. Returns the RFQ references and, in staging, the quote links so the
 * test flow can open them (the links are also in the sink).
 */
export async function sendRfqs(actor: Actor, requestId: string, opts: { now?: Date; baseUrl?: string } = {}) {
  requireStaff(actor);
  const now = opts.now ?? new Date();
  const req = await one<{ id: string; ref: string; trip_id: string; status: string } & RequestPrefs>(
    "select id, ref, trip_id, status, category_pref, to_jsonb(r)->'aircraft_pref' aircraft_pref, to_jsonb(r)->'addons' addons, to_jsonb(r)->'bags' bags from mkt_requests r where id = $1", [requestId]);
  if (!req) throw notFound("Request");
  if (["closed", "cancelled", "booked"].includes(req.status)) throw conflict("This request is closed");
  const legs = await legsForTrip(req.trip_id);
  const approved = await q<{ org_id: string; name: string; contact_id: string; email: string }>(
    `select s.org_id, coalesce(o.trade_name, o.legal_name) name, ct.id contact_id, ct.email
       from rfq_shortlists s join organizations o on o.id = s.org_id
       join org_contacts ct on ct.org_id = o.id and ct.is_quote_desk and ct.verification_status = 'verified'
      where s.request_id = $1 and s.status = 'approved' and o.approved_for_rfq
        and not exists (select 1 from request_dispatches d where d.request_id = s.request_id and d.org_id = s.org_id)`, [requestId]);
  if (!approved.length) throw conflict("No reviewed operators are waiting for an RFQ. Approve operators on the shortlist first.");
  const firstDepart = new Date(legs[0].departUtc);
  const linkExpiry = new Date(Math.min(now.getTime() + LINK_TTL_HOURS * 3600_000, firstDepart.getTime()));
  const base = opts.baseUrl ?? process.env.APP_BASE_URL ?? "";
  const sent: { orgId: string; rfqRef: string; to: string; quoteUrl: string }[] = [];
  await tx(async () => {
    for (const a of approved) {
      const rr = rfqRef(req.ref);
      const d = (await one<{ id: string }>(
        "insert into request_dispatches (request_id, org_id, assigned_by, rfq_ref, contact_id, channel, sent_at) values ($1,$2,$3,$4,$5,'email',$6) returning id",
        [requestId, a.org_id, actor.userId, rr, a.contact_id, now.toISOString()]))!;
      const token = randomBytes(24).toString("base64url");
      await q("insert into quote_links (dispatch_id, token_hash, expires_at) values ($1,$2,$3)", [d.id, sha256(token), linkExpiry.toISOString()]);
      const url = `${base}/quote/${token}`;
      const itinerary = legs.map((l) => `  Leg ${l.seq}: ${l.from.code} ${l.from.city} to ${l.to.code} ${l.to.city}, departs ${l.departLocal.replace("T", " ")} local, ${l.passengers} passengers, ${l.luggage.carryOn ?? 0} carry on, ${l.luggage.checked ?? 0} checked bags`).join("\n");
      const body = [
        `Reference: ${rr}`,
        "",
        "EXJET would like your quote for this charter request. Please quote only aircraft you operate under your own certificate.",
        "",
        itinerary,
        ...requestPrefLines(req, { forOperator: true }),
        "",
        "Please include the aircraft type, year, net price per leg with currency, taxes and fees, cancellation terms, quote expiry, and whether owner approval is still needed.",
        `Reply to this email keeping the reference ${rr} in the subject, or quote securely here without an account (link expires ${linkExpiry.toISOString().slice(0, 16).replace("T", " ")} UTC):`,
        url,
        "",
        "This is a request for a quote, not a booking. The traveler's identity is shared only after booking.",
      ].filter((x) => x !== null).join("\n");
      await sinkEmail(RFQ_MAILBOX(), a.email, `Charter RFQ ${rr}`, body, rr);
      sent.push({ orgId: a.org_id, rfqRef: rr, to: a.email, quoteUrl: url });
    }
    if (req.status === "submitted") await q("update mkt_requests set status = 'waiting_for_quotes' where id = $1", [requestId]);
  });
  await audit(actor, "rfq.sent", "mkt_request", requestId, { count: sent.length, channel: isStaging() ? "email_sink" : "not_configured" });
  return sent;
}

// ------------------------------------------------------------ quote links
type LinkCtx = { linkId: string; dispatchId: string; requestId: string; orgId: string; orgName: string; rfqRef: string; expiresAt: string; usedAt: string | null };

async function linkContext(token: string, now: Date): Promise<LinkCtx> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) throw notFound("Quote link");
  const l = await one<{ id: string; dispatch_id: string; expires_at: string; used_at: string | null; revoked_at: string | null; request_id: string; org_id: string; rfq_ref: string; org_name: string }>(
    `select l.id, l.dispatch_id, l.expires_at, l.used_at, l.revoked_at, d.request_id, d.org_id, d.rfq_ref, coalesce(o.trade_name, o.legal_name) org_name
       from quote_links l join request_dispatches d on d.id = l.dispatch_id join organizations o on o.id = d.org_id where l.token_hash = $1`, [sha256(token)]);
  if (!l || l.revoked_at) throw notFound("Quote link");
  if (new Date(l.expires_at) <= now) throw new (class extends Error { code = "expired"; })("This quote link has expired. Reply to the RFQ email instead.");
  return { linkId: l.id, dispatchId: l.dispatch_id, requestId: l.request_id, orgId: l.org_id, orgName: l.org_name, rfqRef: l.rfq_ref, expiresAt: l.expires_at, usedAt: l.used_at };
}

/** What an operator sees behind the link: the itinerary and their eligible fleet. No traveler identity. */
export async function quoteLinkView(token: string, now = new Date()) {
  const c = await linkContext(token, now);
  const req = (await one<{ trip_id: string; status: string } & RequestPrefs>(
    "select trip_id, status, category_pref, to_jsonb(r)->'aircraft_pref' aircraft_pref, to_jsonb(r)->'addons' addons, to_jsonb(r)->'bags' bags from mkt_requests r where id = $1", [c.requestId]))!;
  const legs = await legsForTrip(req.trip_id);
  const fleet = await q<{ unit_id: string; model_id: string; model: string; manufacturer: string; year: number | null; seats: number | null; registration: string | null }>(
    `select u.id unit_id, m.id model_id, m.model, m.manufacturer, u.year, u.seats, u.current_registration registration
       from aircraft_operator_history h join aircraft_units u on u.id = h.aircraft_id join aircraft_models m on m.id = u.model_id
      where h.org_id = $1 and h.valid_to is null and u.marketplace_status = 'approved' and u.eligibility_status = 'eligible' order by m.model`, [c.orgId]);
  await q("update request_dispatches set status = 'viewed' where id = $1 and status = 'sent'", [c.dispatchId]);
  const quotes = await q<{ ref: string; created_at: string }>("select ref, created_at from offers where request_id = $1 and org_id = $2 order by created_at", [c.requestId, c.orgId]);
  return { ...c, requestStatus: req.status, categoryPref: req.category_pref, prefs: requestPrefLines(req, { forOperator: true }), legs, fleet, quotes };
}

/**
 * Submit a quote through the secure link. The quote is recorded as submitted
 * and waits for EXJET review before a traveler sees it.
 */
export async function submitViaQuoteLink(token: string, raw: unknown, opts: { now?: Date; ip?: string } = {}) {
  const now = opts.now ?? new Date();
  const c = await linkContext(token, now);
  const input = offerInput.parse({ ...(raw as object), orgId: c.orgId, source: "portal" });
  // The link stands in for a logged-in partner of that one organization only.
  const linkActor: Actor = { userId: null as unknown as string, role: "supplier", email: `quote-link:${c.rfqRef}`, orgs: [{ orgId: c.orgId, role: "agent", kind: "operator" }] };
  const res = await submitOffer(linkActor, c.requestId, input, { now });
  await q("update offers set source = 'quote_link', source_note = $2 where id = $1", [res.offerId, `Submitted through secure quote link for ${c.rfqRef}${opts.ip ? ` from ${opts.ip}` : ""}`]);
  await q("update quote_links set used_at = coalesce(used_at, $2) where id = $1", [c.linkId, now.toISOString()]);
  await audit(null, "offer.quote_link", "offer", res.offerId, { rfq: c.rfqRef });
  return res;
}

// ------------------------------------------------------------ inbound email
const REF_RE = /\b(RFQ-[A-Z2-9]{6}-[A-Z2-9]{4})\b/;

export type InboundInput = { messageId: string; from: string; to?: string; subject: string; body: string; attachments?: { name: string; contentType: string; size: number; sha256?: string; text?: string }[]; receivedAt?: Date; mailbox?: string; isTest?: boolean };

/**
 * Store an inbound email exactly as received and try to match it to an RFQ by
 * its reference and sender. Extraction only suggests values; staff review
 * every quote before publication.
 */
export async function receiveInboundEmail(input: InboundInput) {
  if (!input.messageId || input.messageId.length > 300) throw invalid("Missing message id");
  const dup = await one<{ id: string; status: string }>("select id, status from inbound_emails where message_id = $1", [input.messageId]);
  if (dup) return { id: dup.id, status: dup.status, duplicate: true };
  const from = input.from.trim().toLowerCase();
  const refMatch = (input.subject.match(REF_RE) ?? input.body.match(REF_RE))?.[1] ?? null;
  let dispatchId: string | null = null;
  let method: string | null = null;
  if (refMatch) {
    const d = await one<{ id: string; email: string | null }>(
      "select d.id, ct.email from request_dispatches d left join org_contacts ct on ct.id = d.contact_id where d.rfq_ref = $1", [refMatch]);
    if (d) {
      const fromDomain = from.split("@")[1];
      const deskDomain = d.email?.toLowerCase().split("@")[1];
      const known = await one("select 1 from org_contacts ct join request_dispatches d2 on d2.org_id = ct.org_id where d2.id = $1 and lower(ct.email) = $2", [d.id, from]);
      if (known || (deskDomain && fromDomain === deskDomain)) { dispatchId = d.id; method = known ? "reference_and_known_sender" : "reference_and_sender_domain"; }
      else method = "reference_found_sender_unknown";
    }
  }
  const extracted = extractQuoteFields(`${input.subject}\n${input.body}\n${(input.attachments ?? []).map((a) => a.text ?? "").join("\n")}`);
  const row = (await one<{ id: string; status: string }>(
    `insert into inbound_emails (mailbox, message_id, from_addr, to_addr, subject, body, attachments, received_at, is_test, matched_dispatch_id, match_method, status, extracted)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning id, status`,
    [input.mailbox ?? TEST_INBOX, input.messageId, from, input.to ?? null, input.subject.slice(0, 500), input.body.slice(0, 50_000),
      JSON.stringify((input.attachments ?? []).map((a) => ({ name: a.name, contentType: a.contentType, size: a.size, sha256: a.sha256 ?? null, text: a.text?.slice(0, 20_000) ?? null }))),
      (input.receivedAt ?? new Date()).toISOString(), input.isTest ?? true, dispatchId, method, dispatchId ? "matched" : "unmatched", JSON.stringify({ ...extracted, note: "Suggested by pattern matching. Review before use." })]))!;
  await audit(null, "inbound_email.received", "inbound_email", row.id, { matched: !!dispatchId, method });
  return { id: row.id, status: row.status, duplicate: false, matchedRfq: dispatchId ? refMatch : null, method };
}

/** Suggest values from free text. Never trusted without review, never executed. */
export function extractQuoteFields(text: string) {
  const t = text.replace(/\r/g, "");
  const money = [...t.matchAll(/\b(USD|EUR|GBP|CHF|MXN|US\$|\$|€|£)\s?([0-9]{1,3}(?:[,. ][0-9]{3})*(?:\.[0-9]{2})?)\b/g)].map((m) => ({
    currency: m[1] === "$" || m[1] === "US$" ? "USD" : m[1] === "€" ? "EUR" : m[1] === "£" ? "GBP" : m[1], amount: m[2].replace(/[ ,]/g, ""),
  }));
  const aircraft = t.match(/\b(Challenger\s?\d{3,4}|Global\s?\d{4}|G\d{3}(?:ER)?|Gulfstream\s?G?\w+|Citation\s?[A-Z0-9+ ]{1,10}|Phenom\s?\d{3}|Falcon\s?\d{1,4}\w*|Learjet\s?\d{2}\w*|Praetor\s?\d{3}|Legacy\s?\d{3})/i)?.[1]?.trim() ?? null;
  const expiry = t.match(/(?:valid until|expires?|expiry)[:\s]+([0-9]{4}-[0-9]{2}-[0-9]{2}(?:[ T][0-9]{2}:[0-9]{2})?)/i)?.[1] ?? null;
  const year = t.match(/\b(?:year|built|yom)[:\s]+((?:19|20)[0-9]{2})\b/i)?.[1] ?? null;
  const ownerApproval = /subject to owner approval|pending owner approval|owner approval required/i.test(t) ? "pending" : /owner approved|approved by owner/i.test(t) ? "stated_approved" : null;
  const cancellation = t.match(/cancell?ation[^\n]{0,200}/i)?.[0] ?? null;
  return { prices: money.slice(0, 6), aircraft, year, expiry, ownerApproval, cancellation };
}

export async function inboundQueue(actor: Actor, status: "unmatched" | "matched" | "all" = "all") {
  requireStaff(actor);
  return q<{ id: string; from_addr: string; subject: string; received_at: string; status: string; match_method: string | null; rfq_ref: string | null; org_name: string | null; extracted: Record<string, unknown>; attachments: { name: string }[] }>(
    `select e.id, e.from_addr, e.subject, e.received_at, e.status, e.match_method, d.rfq_ref, coalesce(o.trade_name, o.legal_name) org_name, e.extracted, e.attachments
       from inbound_emails e left join request_dispatches d on d.id = e.matched_dispatch_id left join organizations o on o.id = d.org_id
      where ($1 = 'all' or e.status = $1) order by e.received_at desc limit 200`, [status]);
}

export async function inboundEmail(actor: Actor, id: string) {
  requireStaff(actor);
  const e = await one<Record<string, unknown>>("select * from inbound_emails where id = $1", [id]);
  if (!e) throw notFound("Email");
  await audit(actor, "inbound_email.viewed", "inbound_email", id, {});
  return e;
}

export async function matchInbound(actor: Actor, emailId: string, rfqRefValue: string) {
  requireStaff(actor);
  const d = await one<{ id: string }>("select id from request_dispatches where rfq_ref = $1", [rfqRefValue.trim().toUpperCase()]);
  if (!d) throw notFound("RFQ");
  await q("update inbound_emails set matched_dispatch_id = $2, match_method = 'manual', status = 'matched', reviewed_by = $3, reviewed_at = now() where id = $1", [emailId, d.id, actor.userId]);
  await audit(actor, "inbound_email.matched", "inbound_email", emailId, { rfq: rfqRefValue });
}

export async function ignoreInbound(actor: Actor, emailId: string) {
  requireStaff(actor);
  await q("update inbound_emails set status = 'ignored', reviewed_by = $2, reviewed_at = now() where id = $1", [emailId, actor.userId]);
  await audit(actor, "inbound_email.ignored", "inbound_email", emailId, {});
}

/** Staff turn a reviewed email reply into a submitted quote (still unpublished). */
export async function quoteFromEmail(actor: Actor, emailId: string, raw: unknown, opts: { now?: Date } = {}) {
  requireStaff(actor);
  const e = await one<{ matched_dispatch_id: string | null; status: string; from_addr: string }>("select matched_dispatch_id, status, from_addr from inbound_emails where id = $1", [emailId]);
  if (!e) throw notFound("Email");
  if (!e.matched_dispatch_id) throw conflict("Match this email to an RFQ first");
  if (e.status === "converted") throw conflict("A quote was already entered from this email");
  const d = (await one<{ request_id: string; org_id: string; rfq_ref: string }>("select request_id, org_id, rfq_ref from request_dispatches where id = $1", [e.matched_dispatch_id]))!;
  const res = await submitOffer(actor, d.request_id, { ...(raw as object), orgId: d.org_id, source: "email_entry", sourceNote: `Entered by EXJET from email reply to ${d.rfq_ref} (${e.from_addr})` }, opts);
  await q("update offers set source = 'email_reply', inbound_email_id = $2 where id = $1", [res.offerId, emailId]);
  await q("update inbound_emails set status = 'converted', offer_version_id = $2, reviewed_by = $3, reviewed_at = now() where id = $1", [emailId, res.versionId, actor.userId]);
  return res;
}

export async function rfqSink(actor: Actor, related?: string) {
  requireStaff(actor);
  return q<{ id: string; to_addr: string; subject: string; body: string; status: string; created_at: string }>(
    "select id, to_addr, subject, body, status, created_at from outbox where ($1::text is null or related = $1) and subject like 'Charter RFQ %' order by created_at desc limit 100", [related ?? null]);
}
