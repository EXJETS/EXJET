export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string | false }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[14px]">
        <thead className="border-b border-platinum bg-mist/70 text-[12px] uppercase tracking-wider text-graphite">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-platinum">{children}</tbody>
      </table>
      {empty && <p className="muted px-4 py-8 text-center text-[14px]">{empty}</p>}
    </div>
  );
}

export const td = "px-4 py-3 align-top";

export function AdminTitle({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">{title}</h1>
        {intro && <p className="muted mt-1 max-w-2xl text-[15px]">{intro}</p>}
      </div>
      {children}
    </div>
  );
}

export function rfqTone(status: string): "ok" | "warn" | "bad" | "neutral" | "dark" {
  if (status === "completed" || status === "contracted") return "ok";
  if (status === "accepted" || status === "quoted") return "dark";
  if (status === "cancelled") return "bad";
  if (status === "submitted" || status === "sourcing") return "warn";
  return "neutral";
}
