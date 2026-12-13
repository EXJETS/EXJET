import { Notice } from "@/components/Section";

export function Flash({ sp }: { sp: { ok?: string; err?: string } }) {
  return (
    <>
      {sp.ok && <div className="mb-4" role="status"><Notice tone="ok">{sp.ok}</Notice></div>}
      {sp.err && <div className="mb-4" role="alert"><Notice tone="bad">{sp.err}</Notice></div>}
    </>
  );
}

export function H({ children, id }: { children: React.ReactNode; id?: string }) {
  return <h2 id={id} className="h3 mb-3 mt-8 first:mt-0">{children}</h2>;
}

export function T({ head, rows, empty = "Nothing here yet." }: { head: string[]; rows: React.ReactNode[][]; empty?: string }) {
  if (!rows.length) return <p className="muted text-[14px]">{empty}</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-mist text-[12px] text-graphite"><tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-platinum align-top">{r.map((c, j) => <td key={j} className="px-3 py-2">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export const Back = ({ path }: { path: string }) => <input type="hidden" name="back" value={path} />;

export { ts } from "@/components/mkt/status";
