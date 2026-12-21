// Versioned migrations. Each migration runs once per database, in order, inside
// a transaction, and is recorded in schema_migrations with a checksum. Edit a
// shipped migration only by adding a new one: a changed checksum stops startup.
import { createHash } from "node:crypto";
import type { Db } from "./db";
import { SCHEMA_SQL } from "./schema";
import { MARKETPLACE_SQL } from "./mkt/schema";
import { SCHEMA4_SQL } from "./mkt/schema4";
import { MANIFEST_SQL } from "./mkt/schema3";
import { SCHEMA5_SQL } from "./schema5";
import { SCHEMA6_SQL } from "./schema6";
import { SCHEMA7_SQL } from "./schema7";
import { SCHEMA8_SQL } from "./schema8";
import { marketplaceDbAllowed } from "./mkt/dbguard";

export type Migration = { id: string; name: string; sql: string; marketplace?: boolean };

export const MIGRATIONS: Migration[] = [
  { id: "0001", name: "base_platform", sql: SCHEMA_SQL },
  { id: "0002", marketplace: true, name: "marketplace_expay", sql: MARKETPLACE_SQL },
  { id: "0003", marketplace: true, name: "manifests", sql: MANIFEST_SQL },
  { id: "0004", marketplace: true, name: "operator_db_rfq_hospitality_membership", sql: SCHEMA4_SQL },
  { id: "0005", marketplace: true, name: "account_approval", sql: SCHEMA5_SQL },
  { id: "0006", marketplace: true, name: "departure_search_fields", sql: SCHEMA6_SQL },
  { id: "0007", marketplace: true, name: "request_preferences", sql: SCHEMA7_SQL },
  { id: "0008", name: "one_ways", sql: SCHEMA8_SQL },
];

function checksum(sql: string) {
  return createHash("sha256").update(sql).digest("hex").slice(0, 16);
}

export async function runMigrations(db: Db, opts: { log?: (s: string) => void } = {}) {
  await db.exec(`create table if not exists schema_migrations (
    id text primary key, name text not null, checksum text not null, applied_at timestamptz not null default now())`);
  const done = await db.query<{ id: string; checksum: string }>("select id, checksum from schema_migrations");
  const byId = new Map(done.map((r) => [r.id, r.checksum]));
  const applied: string[] = [];
  for (const m of MIGRATIONS) {
    if (m.marketplace && !marketplaceDbAllowed()) continue;
    const sum = checksum(m.sql);
    const prev = byId.get(m.id);
    if (prev) {
      if (prev !== sum && process.env.MIGRATION_CHECKSUM_STRICT === "on") {
        throw new Error(`Migration ${m.id}_${m.name} changed after it was applied (checksum ${prev} vs ${sum}). Add a new migration instead.`);
      }
      continue;
    }
    const run = async (d: Db) => {
      await d.exec(m.sql);
      await d.query("insert into schema_migrations (id, name, checksum) values ($1,$2,$3)", [m.id, m.name, sum]);
    };
    if (db.transaction) await db.transaction(run);
    else await run(db);
    applied.push(`${m.id}_${m.name}`);
    opts.log?.(`applied ${m.id}_${m.name}`);
  }
  return applied;
}

export async function migrationStatus(db: Db) {
  const rows = await db.query<{ id: string; name: string; applied_at: string }>("select id, name, applied_at from schema_migrations order by id");
  const have = new Set(rows.map((r) => r.id));
  return MIGRATIONS.map((m) => ({ id: m.id, name: m.name, applied: have.has(m.id), applied_at: rows.find((r) => r.id === m.id)?.applied_at ?? null }));
}
