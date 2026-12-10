import { SCHEMA_SQL } from "./schema";
import { seedIfEmpty } from "./seed";

type Row = Record<string, unknown>;
export interface Db {
  query<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
  exec(text: string): Promise<void>;
  driver: "postgres" | "pglite";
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
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  // Serverless test mode: in memory, resets on cold start. Local: kept on disk.
  const dataDir = process.env.VERCEL ? undefined : process.env.PGLITE_DIR ?? ".data/pglite";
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
  };
}

async function init(): Promise<Db> {
  const db = await connect();
  await db.exec(SCHEMA_SQL);
  await seedIfEmpty(db);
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

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  return db.query<T>(text, params);
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

export function isTestDatabase() {
  return !process.env.DATABASE_URL;
}
