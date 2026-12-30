import Link from "next/link";
import { q } from "@/lib/db";
import { categoryName } from "@/lib/catalog";
import { StatusPill } from "@/components/Badges";
import { AdminTitle, Table, td } from "../_ui/Table";
import { toggleAircraft } from "../actions";
import { requireAdmin } from "@/lib/session";

type A = { id: string; slug: string; type: string; category: string; year: number | null; tail: string | null; seats: number; base_icao: string | null; active: boolean; featured: boolean; sample: boolean; operator_name: string | null };

export default async function AdminAircraft() {
  await requireAdmin();
  const rows = await q<A>(`select a.id, a.slug, a.type, a.category, a.year, a.tail, a.seats, a.base_icao, a.active, a.featured, a.sample, o.name as operator_name
    from aircraft a left join operators o on o.id = a.operator_id
    order by array_position(array['light','midsize','super-midsize','heavy','ultra-long-range','vip'], a.category), a.type`);
  return (
    <>
      <AdminTitle title="Aircraft" intro={`${rows.length} aircraft. Hidden aircraft stay in the database but leave search.`}>
        <Link href="/admin/import" className="btn-primary btn-sm">Import aircraft</Link>
      </AdminTitle>
      <Table head={["Aircraft", "Category", "Seats", "Base", "Operator", "Search", "Featured"]} empty={!rows.length && "No aircraft yet. Import your fleet data."}>
        {rows.map((a) => (
          <tr key={a.id}>
            <td className={td}><Link href={`/jets/${a.slug}`} className="font-semibold underline-offset-4 hover:underline">{a.year ? `${a.year} ` : ""}{a.type}</Link>{a.tail && <p className="muted text-[12px]">{a.tail}</p>}{a.sample && <p className="text-[12px] text-warn">Sample</p>}</td>
            <td className={td}>{categoryName(a.category)}</td>
            <td className={td}>{a.seats}</td>
            <td className={td}>{a.base_icao}</td>
            <td className={td}>{a.operator_name}</td>
            <td className={td}>
              <form action={toggleAircraft}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="field" value="active" />
                <button className="text-left"><StatusPill tone={a.active ? "ok" : "neutral"}>{a.active ? "Shown" : "Hidden"}</StatusPill></button></form>
            </td>
            <td className={td}>
              <form action={toggleAircraft}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="field" value="featured" />
                <button className="text-left"><StatusPill tone={a.featured ? "dark" : "neutral"}>{a.featured ? "Featured" : "Not featured"}</StatusPill></button></form>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
