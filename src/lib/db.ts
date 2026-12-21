import { AsyncLocalStorage } from "node:async_hooks";
import { runMigrations } from "./migrations";
import { seedIfEmpty } from "./seed";

type Row = Record<string, unknown>;
export interface Db {
  query<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
  exec(text: string): Promise<void>;
  driver: "postgres" | "pglite";
  transaction?: <T>(fn: (db: Db) => Promise<T>) => Promise<T>;
}

declare global {
  // eslint-disable-next-line no-var
  var __exjetDb: Promise<Db> | undefined;
}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { max: 5, prepare: false, idle_timeout: 20 });
    return {
      driver: "postgres",
      async query<T>(text: string, params: unknown[] = []) {
        return (await sql.unsafe(text, params as never[])) as unknown as T[];
      },
      async exec(text: string) {
        await sql.unsafe(text);
      },
      async transaction<T>(fn: (db: Db) => Promise<T>) {
        return (await sql.begin(async (t) => {
          const inner: Db = {
            driver: "postgres",
            async query<R>(text: string, params: unknown[] = []) { return (await t.unsafe(text, params as never[])) as unknown as R[]; },
            async exec(text: string) { await t.unsafe(text); },
          };
          return fn(inner);
        })) as T;
      },
    };
  }
  // Production keeps client requests, so it never runs on the in-memory test database.
  // (The build step may, since it only renders public pages.)
  if (process.env.VERCEL_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
    throw new Error("DATABASE_URL is not set. Production needs a Postgres database so requests are kept.");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  // Serverless test mode: in memory, resets on cold start. Local: kept on disk.
  // PGLITE_DIR=memory gives a fresh in memory database (tests, CI).
  const dirEnv = process.env.PGLITE_DIR;
  const dataDir = process.env.VERCEL || dirEnv === "memory" ? undefined : dirEnv ?? ".data/pglite";
  if (dataDir) (await import("node:fs")).mkdirSync(dataDir, { recursive: true });
  const pg = dataDir ? new PGlite(dataDir) : new PGlite();
  await pg.waitReady;
  return {
    driver: "pglite",
    async query<T>(text: string, params: unknown[] = []) {
      const res = await pg.query(text, params);
      return res.rows as T[];
    },
    async exec(text: string) {
      await pg.exec(text);
    },
    async transaction<T>(fn: (db: Db) => Promise<T>) {
      return pg.transaction(async (t) => {
        const inner: Db = {
          driver: "pglite",
          async query<R>(text: string, params: unknown[] = []) { return (await t.query(text, params)).rows as R[]; },
          async exec(text: string) { await t.exec(text); },
        };
        return fn(inner);
      }) as Promise<T>;
    },
  };
}

async function init(): Promise<Db> {
  const db = await connect();
  await runMigrations(db);
  if (process.env.DB_AUTOSEED === "off") return db; // CLI migrate/status
  await seedIfEmpty(db);
  // Sample charter tails around KDAL, masked operators. Local and staging databases only.
  const { marketplaceDbAllowed } = await import("./mkt/dbguard");
  if (marketplaceDbAllowed() && (!process.env.DATABASE_URL || process.env.EXJET_SAMPLE_TAILS === "on")) {
    const { seedDepartureTails } = await import("./departure");
    await seedDepartureTails(db);
  }
  // Staging marketplace seed: clearly fictional records. Never runs in production.
  const { marketplaceSeedAllowed, seedMarketplace } = await import("./mkt/seed");
  if (marketplaceSeedAllowed()) await seedMarketplace(db);
  return db;
}

export function getDb(): Promise<Db> {
  if (!globalThis.__exjetDb) {
    globalThis.__exjetDb = init().catch((err) => {
      globalThis.__exjetDb = undefined;
      throw err;
    });
  }
  return globalThis.__exjetDb;
}

// The open transaction for the current async call chain, if any. q() and one()
// use it automatically so service code does not need to pass handles around.
const txStore = new AsyncLocalStorage<Db>();

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const inTx = txStore.getStore();
  if (inTx) return inTx.query<T>(text, params);
  const db = await getDb();
  return db.query<T>(text, params);
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

// Run several statements in one transaction. PGlite and postgres.js both
// support BEGIN/COMMIT through a single connection here because PGlite is
// single connection and the postgres driver is pinned by sql.begin.
export async function tx<T>(fn: () => Promise<T>): Promise<T> {
  const open = txStore.getStore();
  if (open) return fn(); // nested: join the outer transaction
  const db = await getDb();
  if (!db.transaction) return fn();
  return db.transaction((inner) => txStore.run(inner, fn));
}

export function isTestDatabase() {
  return !process.env.DATABASE_URL;
}
