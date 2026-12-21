import { q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { CATEGORIES, categoryName } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { Notice } from "@/components/Section";
import { AdminTitle, Table, td } from "../_ui/Table";
import { oneWayWindow } from "@/lib/one-ways";
import { createOneWay, deleteOneWay, setOneWayStatus } from "./actions";
import { usToday } from "@/lib/today";

export const dynamic = "force-dynamic";

type Row = { id: string; ref: string; from_icao: string; from_city: string; to_icao: string; to_city: string; depart_date: string; window_days: number;
  maker: string; type: string; category: string; seats: number; price_cents: string | null; operator_name: string | null; status: string; past: boolean };

const PHOTOS: [string, string][] = [
  ["", "No photo"],
  ["/images/gulfstream-g700-water.webp", "Gulfstream G700"],
  ["/images/gulfstream-g450-coast.webp", "Gulfstream G450"],
  ["/images/bombardier-global-8000-coast.webp", "Bombardier Global 8000"],
  ["/images/bombardier-challenger-3500-water.webp", "Bombardier Challenger 3500"],
  ["/images/embraer-phenom-300-water.webp", "Embraer Phenom 300"],
];

export default async function AdminOneWays({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const rows = await q<Row>(`select id, ref, from_icao, from_city, to_icao, to_city, to_char(depart_date, 'YYYY-MM-DD') as depart_date, window_days, maker, type, category, seats,
      price_cents, operator_name, status, (depart_date + window_days - 1 < (now() at time zone 'America/Chicago')::date) as past
    from one_ways order by depart_date desc, created_at desc limit 200`);
  const live = rows.filter((r) => r.status === "live" && !r.past).length;
  return (
    <>
      <AdminTitle title="Confirmed one ways" intro={`${live} live on the website. Flights leave the site by themselves after their last date. The operator name stays here and never shows publicly.`} />
      {sp.ok && <Notice tone="ok">{sp.ok} is live on the website.</Notice>}
      {sp.err && <Notice tone="warn">{sp.err}</Notice>}

      <form action={createOneWay} className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label><span className="label">From (ICAO)</span><input name="from" required className="field uppercase" placeholder="KDAL" maxLength={4} /></label>
        <label><span className="label">From city</span><input name="from_city" className="field" placeholder="Filled from the code" /></label>
        <label><span className="label">To (ICAO)</span><input name="to" required className="field uppercase" placeholder="KASE" maxLength={4} /></label>
        <label><span className="label">To city</span><input name="to_city" className="field" placeholder="Filled from the code" /></label>
        <label><span className="label">First date</span><input name="date" type="date" required min={usToday()} className="field" /></label>
        <label><span className="label">Window (days)</span><input name="window" type="number" min={1} max={14} defaultValue={1} required className="field" /></label>
        <label><span className="label">Manufacturer</span><input name="maker" required className="field" placeholder="Bombardier" /></label>
        <label><span className="label">Aircraft type</span><input name="type" required className="field" placeholder="Challenger 350" /></label>
        <label><span className="label">Category</span>
          <select name="category" required className="field" defaultValue="super-midsize">{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
        <label><span className="label">Seats</span><input name="seats" type="number" min={1} max={19} required className="field" /></label>
        <label><span className="label">Price, USD incl. FET</span><input name="price" inputMode="decimal" className="field" placeholder="Empty shows On request" /></label>
        <label><span className="label">Operator (desk only)</span><input name="operator" className="field" placeholder="Never shown publicly" /></label>
        <label className="sm:col-span-2"><span className="label">Photo</span>
          <select name="photo" className="field" defaultValue="">{PHOTOS.map(([v, l]) => <option key={l} value={v}>{l}</option>)}</select></label>
        <div className="flex items-end sm:col-span-2 lg:col-span-2"><button className="btn-primary w-full sm:w-auto">Post to the website</button></div>
      </form>

      <Table head={["Flight", "Dates", "Aircraft", "Price", "Operator", "Status", ""]} empty={!rows.length && "No one ways yet. Post the first one above."}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className={td}><b>{r.from_icao} to {r.to_icao}</b><p className="muted text-[12px]">{r.ref} · {r.from_city} to {r.to_city}</p></td>
            <td className={td}>{oneWayWindow(r)}</td>
            <td className={td}>{r.maker} {r.type}<p className="muted text-[12px]">{categoryName(r.category)} · {r.seats} seats</p></td>
            <td className={td}>{r.price_cents ? `$${Math.round(Number(r.price_cents) / 100).toLocaleString("en-US")}` : "On request"}</td>
            <td className={td}>{r.operator_name ?? ""}</td>
            <td className={td}><StatusPill tone={r.past ? "neutral" : r.status === "live" ? "ok" : r.status === "booked" ? "dark" : "neutral"}>{r.past ? "Past" : r.status === "live" ? "Live" : r.status === "booked" ? "Booked" : "Hidden"}</StatusPill></td>
            <td className={td}>
              <div className="flex flex-wrap gap-2">
                {(["live", "hidden", "booked"] as const).filter((s) => s !== r.status).map((s) => (
                  <form key={s} action={setOneWayStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={s} />
                    <button className="btn-secondary btn-sm">{s === "live" ? "Show" : s === "hidden" ? "Hide" : "Mark booked"}</button></form>
                ))}
                <form action={deleteOneWay}><input type="hidden" name="id" value={r.id} /><button className="btn-secondary btn-sm">Delete</button></form>
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
