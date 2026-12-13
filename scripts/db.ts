// Database CLI for staging and local work.
//   npm run db:migrate            apply pending versioned migrations
//   npm run db:status             list applied migrations and checksums
//   npm run db:seed               load the fictional staging marketplace seed
//   npm run import -- <kind> <file.csv> [--apply]
//   npm run import -- faa_part135 <file.xlsx> [--apply] [--rejected]
//   npm run import -- fleet_roster <file.csv> [--apply]
//                                 dry run by default; --apply writes rows
// Uses DATABASE_URL when set, otherwise the local PGlite in .data/pglite.
process.env.DB_AUTOSEED = "off";
import { readFileSync } from "node:fs";

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { getDb } = await import("../src/lib/db");
  const db = await getDb();
  if (cmd === "migrate") {
    const { migrationStatus } = await import("../src/lib/migrations");
    console.table(await migrationStatus(db));
    return;
  }
  if (cmd === "status") {
    const { migrationStatus } = await import("../src/lib/migrations");
    console.table(await migrationStatus(db));
    return;
  }
  if (cmd === "seed") {
    if (process.env.VERCEL_ENV === "production") throw new Error("The staging seed never runs in production.");
    const { seedIfEmpty } = await import("../src/lib/seed");
    await seedIfEmpty(db);
    const { seedMarketplace } = await import("../src/lib/mkt/seed");
    const did = await seedMarketplace(db);
    console.log(did ? "Fictional staging seed loaded." : "Staging seed already loaded; nothing to do.");
    return;
  }
  if (cmd === "import" && (rest[0] === "faa_part135" || rest[0] === "fleet_roster")) {
    const [kind, file] = rest;
    if (!file) throw new Error("usage: npm run import -- faa_part135|fleet_roster <file.xlsx|file.csv> [--apply]");
    const { runFleetImport } = await import("../src/lib/mkt/fleet-import");
    const started = Date.now();
    const res = await runFleetImport({ kind: kind as "faa_part135" | "fleet_roster", input: new Uint8Array(readFileSync(file)), dryRun: !rest.includes("--apply"), fileName: file.split("/").pop(), actor: null });
    console.log(rest.includes("--apply") ? "Applied." : "Dry run only. Nothing was written. Add --apply to write.");
    console.log(JSON.stringify({ rows: res.results.length, outcomes: res.counts, operators: res.operators, aircraft: res.aircraft, contacts: res.contacts, seconds: Math.round((Date.now() - started) / 1000) }, null, 2));
    const rejected = res.results.filter((x) => x.outcome === "rejected" || x.outcome === "duplicate_in_file");
    const reasons: Record<string, number> = {};
    for (const r of rejected) for (const e of r.errors) { const k = e.replace(/row \d+/g, "row N").replace(/registration \S+/, "registration X"); reasons[k] = (reasons[k] ?? 0) + 1; }
    console.log("Rejected and duplicate rows by reason:", JSON.stringify(reasons, null, 2));
    if (rest.includes("--rejected")) for (const r of rejected) console.log(`row ${r.row}: ${r.outcome}: ${r.errors.join("; ")}`);
    return;
  }
  if (cmd === "import") {
    const [kind, file] = rest;
    if (!kind || !file) throw new Error("usage: npm run import -- <airports|fbos|operators|aircraft|vehicles> <file.csv> [--apply]");
    const { runImport } = await import("../src/lib/mkt/importer");
    const res = await runImport({ kind: kind as never, input: readFileSync(file, "utf8"), dryRun: !rest.includes("--apply"), source: "cli", fileName: file, actor: null });
    console.log(rest.includes("--apply") ? "Applied." : "Dry run only. Nothing was written. Add --apply to write.");
    console.log(JSON.stringify(res.counts, null, 2));
    for (const r of res.results.filter((x) => x.outcome === "rejected")) console.log(`row ${r.row}: rejected: ${r.errors.join("; ")}`);
    return;
  }
  throw new Error("usage: db.ts migrate|status|seed|import");
}
main().then(() => process.exit(0), (e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
