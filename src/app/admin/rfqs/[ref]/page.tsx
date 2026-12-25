import Link from "next/link";
import { ADDON_LABEL, SERVICE_LABEL, cargoSummary, parseService, serviceClassName, type CargoDetails } from "@/lib/services";
import { notFound } from "next/navigation";
import { q, one } from "@/lib/db";
import { dateTime, money, RFQ_STATUS, TRIP_TYPES, type Leg } from "@/lib/format";
import { CATEGORIES, SAFETY_TIERS, categoryName, deskFor } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { AdminTitle, Table, td, rfqTone } from "../../_ui/Table";
import { addQuote, setStatus, sendDeskMessage } from "./actions";
import { requireAdmin } from "@/lib/session";

type Rfq = {
  id: string; ref: string; trip_type: keyof typeof TRIP_TYPES; legs: Leg[]; passengers: number; category: string | null; aircraft_id: string | null;
  bags: Record<string, number>; pets: boolean; types: string[] | null; addons: string[] | null; notes: string | null; status: string; inbox: string; matched_aircraft: number; sla_due_at: string | null; created_at: string; service: string | null; cargo: CargoDetails | null;
  email: string; first_name: string | null; last_name: string | null; phone: string | null; kyc_status: string; company_name: string | null;
};
type Quote = { id: string; aircraft_type: string; category: string | null; year: number | null; seats: number | null; operator_name: string | null; safety_tier: string | null; price_cents: string; taxes_cents: string; valid_until: string | null; status: string; created_at: string };
type Msg = { id: string; sender: string; body: string; created_at: string };
type Match = { slug: string; type: string; seats: number; base_icao: string | null; operator_name: string | null; safety_tier: string | null; sample: boolean };

export default async function AdminRfq({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const { ref } = await params;
  const sp = await searchParams;
  const r = await one<Rfq>(
    `select r.*, u.email, u.first_name, u.last_name, u.phone, u.kyc_status, u.company_name from rfqs r join users u on u.id = r.user_id where r.ref = $1`, [ref]);
  if (!r) notFound();
  const svc = parseService(r.service);
  const [quotes, msgs, matches, chosen] = await Promise.all([
    q<Quote>("select * from quotes where rfq_id = $1 order by created_at", [r.id]),
    q<Msg>("select * from messages where rfq_id = $1 order by created_at", [r.id]),
    q<Match>(`select a.slug, a.type, a.seats, a.base_icao, a.sample, o.name as operator_name, o.safety_tier from aircraft a left join operators o on o.id = a.operator_id
      where a.active and ($1::text is null or a.category = $1) and a.seats >= $2 order by a.featured desc, a.type limit 12`, [r.category, r.passengers]),
    r.aircraft_id ? one<{ type: string; slug: string; base_icao: string | null }>("select type, slug, base_icao from aircraft where id = $1", [r.aircraft_id]) : Promise.resolve(null),
  ]);
  const bags = Object.entries(r.bags ?? {}).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(", ");
  const name = [r.first_name, r.last_name].filter(Boolean).join(" ") || r.email;
  return (
    <>
      <Link href="/admin/rfqs" className="text-[14px] font-semibold underline underline-offset-4">All requests</Link>
      <AdminTitle title={`Request ${r.ref}`} intro={`${SERVICE_LABEL[svc]}. ${TRIP_TYPES[r.trip_type]}, ${svc === "cargo" ? cargoSummary(r.cargo) : `${r.passengers} passengers`}, ${svc === "jet" ? categoryName(r.category) : (serviceClassName(svc, r.category) ?? "Any class")}. Received ${dateTime(r.created_at)}.`}>
        <StatusPill tone={rfqTone(r.status)}>{RFQ_STATUS[r.status]?.label ?? r.status}</StatusPill>
      </AdminTitle>
      {sp.error && <Notice tone="bad">{sp.error}</Notice>}
      {sp.ok && <Notice tone="ok">{sp.ok}</Notice>}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="h3 mb-3">Itinerary</h2>
          <ol className="space-y-2 text-[15px]">
            {r.legs.map((l, i) => (
              <li key={i} className="flex justify-between gap-3"><span className="font-semibold">Leg {i + 1}: {l.from} to {l.to}</span><span className="muted">{l.date}{l.time ? ` ${l.time}` : ""}</span></li>
            ))}
          </ol>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-[14px]">
            <dt className="muted">Bags</dt><dd>{bags || "None listed"}</dd>
            <dt className="muted">Pets</dt><dd>{r.pets ? "Yes" : "No"}</dd>
            <dt className="muted">Preferred types</dt><dd>{r.types?.length ? r.types.join(", ") : "Any"}</dd>
            <dt className="muted">Add ons</dt><dd>{r.addons?.length ? r.addons.map((x) => ADDON_LABEL[x] ?? x).join(", ") : "None"}</dd>
            <dt className="muted">Requested aircraft</dt><dd>{chosen ? <Link className="underline" href={`/jets/${chosen.slug}`}>{chosen.type} at {chosen.base_icao}</Link> : "Any in category"}</dd>
            <dt className="muted">Quote target</dt><dd>{r.sla_due_at ? dateTime(r.sla_due_at) : ""}</dd>
            <dt className="muted">Routed to</dt><dd>{deskFor(r.service).email}</dd>
          </dl>
          {r.notes && <p className="mt-4 rounded-lg bg-mist p-3 text-[14px]">{r.notes}</p>}
        </div>
        <div className="card p-5">
          <h2 className="h3 mb-3">Client</h2>
          <dl className="grid grid-cols-2 gap-2 text-[14px]">
            <dt className="muted">Name</dt><dd>{name}</dd>
            {r.company_name && <><dt className="muted">Company</dt><dd>{r.company_name}</dd></>}
            <dt className="muted">Email</dt><dd className="break-all">{r.email}</dd>
            <dt className="muted">Phone</dt><dd>{r.phone ?? "Not given"}</dd>
            <dt className="muted">Identity check</dt><dd>{r.kyc_status.replace("_", " ")}</dd>
          </dl>
          <form action={setStatus} className="mt-5 flex gap-2">
            <input type="hidden" name="ref" value={r.ref} />
            <label className="sr-only" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={r.status} className="field h-10">
              {Object.entries(RFQ_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <button className="btn-secondary btn-sm h-10">Update status</button>
          </form>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="h3">Quotes</h2>
        <Table head={["Aircraft", "Operator", "Total", "Valid until", "Status"]} empty={!quotes.length && "No quotes yet. Add the first one below."}>
          {quotes.map((x) => (
            <tr key={x.id}>
              <td className={td}><span className="font-semibold">{x.year ? `${x.year} ` : ""}{x.aircraft_type}</span><p className="muted text-[12px]">{categoryName(x.category)}{x.seats ? `, ${x.seats} seats` : ""}</p></td>
              <td className={td}>{x.operator_name}<p className="muted text-[12px]">{x.safety_tier}</p></td>
              <td className={td}>{money(Number(x.price_cents) + Number(x.taxes_cents))}<p className="muted text-[12px]">{money(x.price_cents)} plus {money(x.taxes_cents)} taxes and fees</p></td>
              <td className={td}>{x.valid_until ? dateTime(x.valid_until) : ""}</td>
              <td className={td}><StatusPill tone={x.status === "accepted" ? "ok" : x.status === "offered" ? "dark" : "neutral"}>{x.status}</StatusPill></td>
            </tr>
          ))}
        </Table>
        <form action={addQuote} className="card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="ref" value={r.ref} />
          <p className="h3 sm:col-span-2 lg:col-span-4">Add a quote</p>
          <label><span className="label">Aircraft type</span><input name="aircraft_type" required className="field" placeholder="Challenger 350" /></label>
          <label><span className="label">Category</span>
            <select name="category" className="field" defaultValue={r.category ?? ""}>
              <option value="">Not set</option>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label><span className="label">Year</span><input name="year" type="number" min={1960} max={2035} className="field" /></label>
          <label><span className="label">Seats</span><input name="seats" type="number" min={1} className="field" /></label>
          <label><span className="label">Operator name</span><input name="operator_name" className="field" /></label>
          <label><span className="label">Safety rating</span>
            <select name="safety_tier" className="field" defaultValue="">
              <option value="">Not set</option>
              {SAFETY_TIERS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label><span className="label">Charter price (USD)</span><input name="price" type="number" min={1} step="0.01" required className="field" /></label>
          <label><span className="label">Taxes and fees (USD)</span><input name="taxes" type="number" min={0} step="0.01" className="field" defaultValue={0} /></label>
          <label className="sm:col-span-2"><span className="label">Valid until</span><input name="valid_until" type="datetime-local" className="field" /></label>
          <div className="flex items-end sm:col-span-2"><button className="btn-primary w-full sm:w-auto">Send quote to client</button></div>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="h3">Aircraft in the database that fit</h2>
        <Table head={["Aircraft", "Seats", "Base", "Operator"]} empty={!matches.length && "No aircraft in the database match this trip yet."}>
          {matches.map((m) => (
            <tr key={m.slug}>
              <td className={td}><Link href={`/jets/${m.slug}`} className="underline">{m.type}</Link>{m.sample && <span className="muted"> (sample)</span>}</td>
              <td className={td}>{m.seats}</td>
              <td className={td}>{m.base_icao}</td>
              <td className={td}>{m.operator_name}<p className="muted text-[12px]">{m.safety_tier}</p></td>
            </tr>
          ))}
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="h3">Messages</h2>
        <div className="card divide-y divide-line">
          {msgs.map((m) => (
            <div key={m.id} className="p-4">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-palladium">{m.sender === "exjet" ? "EXJET desk" : m.sender === "client" ? name : "Automated"} · {dateTime(m.created_at)}</p>
              <p className="mt-1 whitespace-pre-wrap text-[15px]">{m.body}</p>
            </div>
          ))}
          {!msgs.length && <p className="muted p-4 text-[14px]">No messages yet.</p>}
        </div>
        <form action={sendDeskMessage} className="card space-y-3 p-5">
          <input type="hidden" name="ref" value={r.ref} />
          <label className="block"><span className="label">Message the client</span><textarea name="body" required rows={3} maxLength={4000} className="field" /></label>
          <button className="btn-primary btn-sm">Send message</button>
        </form>
      </section>
    </>
  );
}
