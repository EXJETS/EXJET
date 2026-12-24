// Automation rules. Every customer action runs through here so routing,
// acknowledgements, SLAs and the audit trail happen without manual work.
import { q, one } from "./db";
import { ADDON_LABEL, SERVICE_LABEL, cargoSummary, parseService, serviceClassName, type CargoDetails } from "./services";
import { sendEmail } from "./mail";
import { logEvent } from "./events";
import { inboxAddress, categoryName, getService, deskFor } from "./catalog";
import { CONCIERGE_TOPICS } from "./concierge";
import { TRIP_TYPES, money, type Leg } from "./format";
import { displayName, type User } from "./session";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://exjet.com";
const QUOTE_SLA_HOURS = 2;

function legLines(legs: Leg[]) {
  return legs.map((l, i) => `  Leg ${i + 1}: ${l.from} to ${l.to}, ${l.date}${l.time ? " " + l.time : ""}`).join("\n");
}

export async function onRfqCreated(rfqId: string, user: User) {
  const rfq = await one<{ ref: string; trip_type: keyof typeof TRIP_TYPES; legs: Leg[]; passengers: number; category: string | null; aircraft_id: string | null; bags: Record<string, number>; pets: boolean; types: string[] | null; addons: string[] | null; notes: string | null; service: string | null; cargo: CargoDetails | null }>(
    "select * from rfqs where id = $1", [rfqId]);
  if (!rfq) return;
  const svc = parseService(rfq.service);
  const cls = svc === "jet" ? categoryName(rfq.category) : (serviceClassName(svc, rfq.category) ?? "Any class");
  // 1. Match aircraft in the requested category (or the chosen tail's category). The fleet table holds
  // private jets only, so airliner and cargo requests are sourced by the desk directly.
  const matched = svc === "jet" ? await one<{ n: number }>(
    `select count(*)::int as n from aircraft where active${process.env.EXJET_SAMPLE_TAILS === "on" ? "" : " and not sample"} and ($1::text is null or category = $1) and seats >= $2`,
    [rfq.category, rfq.passengers]) : { n: 0 };
  const sla = new Date(Date.now() + QUOTE_SLA_HOURS * 3600_000);
  await q("update rfqs set status = 'sourcing', matched_aircraft = $2, sla_due_at = $3, updated_at = now() where id = $1",
    [rfqId, matched?.n ?? 0, sla.toISOString()]);
  let chosen = "";
  if (rfq.aircraft_id) {
    const a = await one<{ type: string; base_icao: string }>("select type, base_icao from aircraft where id = $1", [rfq.aircraft_id]);
    if (a) chosen = `\nRequested aircraft: ${a.type} based ${a.base_icao}`;
  }
  const who = svc === "cargo" ? `Shipment: ${cargoSummary(rfq.cargo)}` : `${rfq.passengers} passengers`;
  const bagLine = svc === "cargo" ? "" : `\nBags: ${Object.entries(rfq.bags).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(", ") || "none listed"}`;
  const summary = `${SERVICE_LABEL[svc]}\n${TRIP_TYPES[rfq.trip_type]}, ${who}, ${cls}${chosen}\n${legLines(rfq.legs)}${bagLine}${rfq.pets ? "\nTraveling with pets" : ""}${rfq.types?.length ? `\nPreferred types (blast operators of these): ${rfq.types.join(", ")}` : ""}${rfq.addons?.length ? `\nAdd ons: ${rfq.addons.map((x) => ADDON_LABEL[x] ?? x).join(", ")}` : ""}${rfq.notes ? `\nNotes: ${rfq.notes}` : ""}`;
  // 2. Route to the charter desk with everything needed to blast operators.
  await sendEmail(deskFor(svc).email, `${svc === "cargo" ? "Cargo RFQ" : svc === "airliner" ? "Airliner RFQ" : "RFQ"} ${rfq.ref}: ${rfq.legs[0]?.from} to ${rfq.legs[0]?.to}`,
    `New charter request from ${displayName(user)} (${user.email}, ${user.phone ?? "no phone"}).\nKYC: ${user.kyc_status}\n\n${summary}\n\nMatched aircraft in database: ${matched?.n ?? 0}\nQuote target: ${sla.toISOString()}\n\nOpen: ${SITE}/admin/rfqs/${rfq.ref}`, rfq.ref);
  // 3. Acknowledge the client.
  await sendEmail(user.email, `We received your request ${rfq.ref}`,
    `Your request ${rfq.ref} is with our ${deskFor(svc).name} at ${deskFor(svc).email}.\n\n${summary}\n\nQuotes appear in your trip as operators respond. Track it at ${SITE}/trips/${rfq.ref}`, rfq.ref);
  await q("insert into messages (rfq_id, sender, body) values ($1,'system',$2)", [rfqId,
    svc === "jet"
    ? `Request received. We are sourcing ${categoryName(rfq.category).toLowerCase()} aircraft from certificated operators.${(matched?.n ?? 0) > 0 ? ` ${matched?.n} aircraft in our network match your trip so far.` : " Quotes appear here as operators respond."}`
    : `Request received. We are sourcing ${cls.toLowerCase()} ${svc === "cargo" ? "freighters" : "airliners"} from certificated operators and will send quotes here.`]);
  await logEvent("rfq.created", rfq.ref, user.email, { matched: matched?.n ?? 0, sla: sla.toISOString() });
}

export async function onQuoteAdded(rfqId: string, quoteId: string, actor: string) {
  const rfq = await one<{ ref: string; user_id: string }>("select ref, user_id from rfqs where id = $1", [rfqId]);
  const quote = await one<{ aircraft_type: string; price_cents: string; taxes_cents: string }>("select * from quotes where id = $1", [quoteId]);
  const user = await one<{ email: string }>("select email from users where id = $1", [rfq?.user_id]);
  if (!rfq || !quote || !user) return;
  await q("update rfqs set status = 'quoted', updated_at = now() where id = $1 and status in ('submitted','sourcing','quoted')", [rfqId]);
  await q("insert into messages (rfq_id, sender, body) values ($1,'system',$2)", [rfqId,
    `New quote: ${quote.aircraft_type}, ${money(Number(quote.price_cents) + Number(quote.taxes_cents))} including taxes and fees.`]);
  await sendEmail(user.email, `New quote for ${rfq.ref}`,
    `A ${quote.aircraft_type} quote is ready for your trip ${rfq.ref}. Review and accept it at ${SITE}/trips/${rfq.ref}`, rfq.ref);
  await logEvent("quote.added", rfq.ref, actor, { quoteId });
}

export async function onQuoteAccepted(rfqId: string, quoteId: string, user: User) {
  const rfq = await one<{ ref: string; service: string | null }>("select ref, service from rfqs where id = $1", [rfqId]);
  const quote = await one<{ aircraft_type: string; operator_name: string | null; price_cents: string; taxes_cents: string }>("select * from quotes where id = $1", [quoteId]);
  if (!rfq || !quote) return;
  await q("update quotes set status = case when id = $2 then 'accepted' else 'declined' end where rfq_id = $1 and status = 'offered'", [rfqId, quoteId]);
  await q("update rfqs set status = 'accepted', updated_at = now() where id = $1", [rfqId]);
  await q("insert into messages (rfq_id, sender, body) values ($1,'system',$2)", [rfqId,
    `You accepted the ${quote.aircraft_type} quote. The operator's charter contract, in your name, and the payment link come next.`]);
  await sendEmail(deskFor(rfq.service).email, `Quote accepted on ${rfq.ref}`,
    `${displayName(user)} accepted the ${quote.aircraft_type} quote (${money(Number(quote.price_cents) + Number(quote.taxes_cents))}) from ${quote.operator_name ?? "operator"}.\nNext: request the operator contract naming the client and the payment link.\n${SITE}/admin/rfqs/${rfq.ref}`, rfq.ref);
  await logEvent("quote.accepted", rfq.ref, user.email, { quoteId });
}

export async function onClientMessage(rfqId: string, user: User, body: string) {
  const rfq = await one<{ ref: string; service: string | null }>("select ref, service from rfqs where id = $1", [rfqId]);
  if (!rfq) return;
  await sendEmail(deskFor(rfq.service).email, `Message on ${rfq.ref}`, `${displayName(user)} wrote:\n\n${body}\n\n${SITE}/admin/rfqs/${rfq.ref}`, rfq.ref);
  await logEvent("message.client", rfq.ref, user.email, {});
}

export async function onDeskMessage(rfqId: string, actor: string, body: string) {
  const rfq = await one<{ ref: string; user_id: string }>("select ref, user_id from rfqs where id = $1", [rfqId]);
  const user = await one<{ email: string }>("select email from users where id = $1", [rfq?.user_id]);
  if (!rfq || !user) return;
  await sendEmail(user.email, `Update on ${rfq.ref}`, `${body}\n\nReply in your trip: ${SITE}/trips/${rfq.ref}`, rfq.ref);
  await logEvent("message.desk", rfq.ref, actor, {});
}

export async function onInquiryCreated(inquiryId: string) {
  const inq = await one<{ ref: string; service: string; name: string; email: string; phone: string | null; company: string | null; details: Record<string, string>; inbox: string }>(
    "select * from inquiries where id = $1", [inquiryId]);
  if (!inq) return;
  const svc = getService(inq.service);
  const label = svc?.name ?? CONCIERGE_TOPICS[inq.service] ?? (inq.service === "membership" ? "Membership" : inq.service);
  const concierge = !!CONCIERGE_TOPICS[inq.service];
  const lines = Object.entries(inq.details).filter(([k, v]) => v && !k.startsWith("_")).map(([k, v]) => `  ${k}: ${v}`).join("\n");
  await sendEmail(inq.inbox, `${concierge ? `Concierge, ${label.toLowerCase()}` : `${label} inquiry`} ${inq.ref}: ${inq.name}${inq.details.trip ? ` (trip ${inq.details.trip})` : ""}`,
    `${inq.name}${inq.company ? `, ${inq.company}` : ""}\n${inq.email}${inq.phone ? `, ${inq.phone}` : ""}\n\n${lines}\n\n${SITE}/admin/inquiries`, inq.ref);
  await sendEmail(inq.email, concierge ? `Your ${label.toLowerCase()} request, ${inq.ref}` : `We received your ${svc?.name ?? ""} inquiry`,
    concierge
      ? `Thank you. Your reference is ${inq.ref}. The EXJET desk is arranging this and will reply from ${inq.inbox} with options, each with its price and terms. Nothing is held or charged until you confirm.`
      : `Thank you. Your reference is ${inq.ref}. A member of the EXJET team will reply from ${inq.inbox}.`, inq.ref);
  await logEvent("inquiry.created", inq.ref, inq.email, { service: inq.service, inbox: inq.inbox });
}

export async function onListingSubmitted(listingId: string, user: User) {
  const l = await one<{ slug: string; type: string; year: number }>("select slug, type, year from sale_listings where id = $1", [listingId]);
  if (!l) return;
  await sendEmail(inboxAddress("sales"), `Listing for review: ${l.year} ${l.type}`,
    `${displayName(user)} (${user.email}) submitted a listing. Check ownership proof, mandate and maintenance records before approving.\n${SITE}/admin/listings`, l.slug);
  await logEvent("listing.submitted", l.slug, user.email, {});
}

export async function onKycSubmitted(user: User) {
  await logEvent("kyc.submitted", null, user.email, {});
}
