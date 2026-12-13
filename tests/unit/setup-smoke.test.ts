import { describe, it, expect } from "vitest";
import { q, getDb } from "@/lib/db";

describe("database bootstrap", () => {
  it("applies migrations and loads the fictional seed", async () => {
    await getDb();
    const mig = await q<{ id: string }>("select id from schema_migrations order by id");
    expect(mig.map((m) => m.id)).toEqual(["0001", "0002", "0003", "0004", "0005"]);
    const [{ n }] = await q<{ n: number }>("select count(*)::int n from mkt_airports");
    expect(n).toBeGreaterThan(40);
    const ops = await q<{ legal_name: string; fictional: boolean }>("select legal_name, fictional from organizations where kind='operator'");
    expect(ops.every((o) => o.fictional && o.legal_name.includes("(Fictional)"))).toBe(true);
  });
});
