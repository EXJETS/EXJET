import { getDb, isTestDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    const db = await getDb();
    await db.query("select 1");
    return Response.json({ ok: true, driver: db.driver, testDatabase: isTestDatabase(), ms: Date.now() - started });
  } catch {
    return Response.json({ ok: false, testDatabase: isTestDatabase() }, { status: 503 });
  }
}
