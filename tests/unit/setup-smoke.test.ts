import { describe, it, expect } from "vitest";
import { q, getDb } from "@/lib/db";

describe("database bootstrap", () => {
  it("applies migrations and loads the fictional seed", async () => {
    await getDb();
    const mig = await q<{ id: string }>("select id from schema_migrations order by id");
    expect(mig.map((m) => m.id)).toEqual(["0001", "0002", "0003", "0004", "0005", "0006", "0007", "0008"]);
    const [{ n }] = await q<{ n: number }>("select count(*)::int n from mkt_airports");
    expect(n).toBeGreaterThan(40);
    const ops = await q<{ legal_name: string; fictional: boolean }>("select legal_name, fictional from organizations where kind='operator'");
    expect(ops.every((o) => o.fictional && o.legal_name.includes("(Fictional)"))).toBe(true);
    const dep = await q<{ name: string; sample: boolean; n: number; live: number }>(
      "select o.name, o.sample, count(a.id)::int n, count(a.id) filter (where a.active)::int live from operators o join aircraft a on a.operator_id = o.id where a.slug like '%-d%' group by o.name, o.sample");
    expect(dep.reduce((t, r) => t + r.n, 0)).toBe(176);
    expect(dep.every((r) => r.sample && /^Sample Operator \d{2}$/.test(r.name))).toBe(true);
  });
});
