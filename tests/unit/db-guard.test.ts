// A staging build pointed at a shared database must not create marketplace
// tables, seed fictional users, or switch the marketplace on by itself.
import { afterEach, describe, expect, it } from "vitest";
import { runMigrations } from "@/lib/migrations";
import { marketplaceEnabled } from "@/lib/mkt/core";
import { marketplaceSeedAllowed } from "@/lib/mkt/seed";
import type { Db } from "@/lib/db";

const saved = { url: process.env.DATABASE_URL, db: process.env.EXJET_MARKETPLACE_DB, flag: process.env.EXJET_MARKETPLACE };
afterEach(() => {
  for (const [k, v] of [["DATABASE_URL", saved.url], ["EXJET_MARKETPLACE_DB", saved.db], ["EXJET_MARKETPLACE", saved.flag]] as const) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
});

function recorder() {
  const ran: string[] = [];
  const db: Db = {
    driver: "postgres",
    async query<T>(text: string, params: unknown[] = []) {
      if (text.startsWith("insert into schema_migrations")) ran.push(String(params[0]));
      return [] as T[];
    },
    async exec() {},
  };
  return { db, ran };
}

describe("shared database guard", () => {
  it("with a DATABASE_URL that is not confirmed, runs only the base migration and keeps the marketplace off", async () => {
    process.env.DATABASE_URL = "postgres://example.invalid/shared";
    delete process.env.EXJET_MARKETPLACE_DB;
    process.env.EXJET_MARKETPLACE = "on";
    const { db, ran } = recorder();
    await runMigrations(db);
    expect(ran).toEqual(["0001", "0008"]);
    expect(marketplaceEnabled()).toBe(false);
    expect(marketplaceSeedAllowed()).toBe(false);
  });

  it("runs every migration once the database is confirmed for the marketplace", async () => {
    process.env.DATABASE_URL = "postgres://example.invalid/staging";
    process.env.EXJET_MARKETPLACE_DB = "confirmed";
    process.env.EXJET_MARKETPLACE = "on";
    const { db, ran } = recorder();
    await runMigrations(db);
    expect(ran).toEqual(["0001", "0002", "0003", "0004", "0005", "0006", "0007", "0008"]);
    expect(marketplaceEnabled()).toBe(true);
  });
});
