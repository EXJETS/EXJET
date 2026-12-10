"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { logEvent } from "@/lib/events";
import { parseInput, validate, insertRows, removeSampleData, type ImportKind, type RowError } from "@/lib/importer";

export type ImportState = { kind?: ImportKind; total?: number; valid?: number; errors?: RowError[]; inserted?: number; message?: string; error?: string };

export async function runImport(_prev: ImportState, form: FormData): Promise<ImportState> {
  const admin = await requireAdmin();
  const kind = form.get("kind") === "operators" ? "operators" : "aircraft";
  const mode = form.get("mode") === "import" ? "import" : "check";
  const text = String(form.get("data") ?? "");
  if (!text.trim()) return { kind, error: "Paste CSV or JSON, or choose a file." };
  if (text.length > 5_000_000) return { kind, error: "That file is over 5 MB. Split it into smaller files." };
  let rows: Record<string, unknown>[];
  try {
    rows = parseInput(text).rows;
  } catch {
    return { kind, error: "That JSON could not be read. Check the format, or use CSV." };
  }
  if (!rows.length) return { kind, error: "No rows found. The first line must be the column headers." };
  const { ok, errors } = validate(kind, rows);
  if (mode === "check" || errors.length) {
    return { kind, total: rows.length, valid: ok.length, errors: errors.slice(0, 50),
      message: errors.length ? "Fix these rows, then check again. Nothing was imported." : `All ${rows.length} rows look good. Import them when ready.` };
  }
  const inserted = await insertRows(kind, ok);
  await logEvent("import.completed", null, admin.email, { kind, inserted });
  revalidatePath("/", "layout");
  return { kind, total: rows.length, valid: ok.length, errors: [], inserted, message: `Imported ${inserted} ${kind}.` };
}

export async function clearSamples(_prev: ImportState, form: FormData): Promise<ImportState> {
  const admin = await requireAdmin();
  if (form.get("confirm") !== "yes") return { error: "Tick the box to confirm." };
  const n = await removeSampleData();
  await logEvent("import.samples_removed", null, admin.email, n);
  revalidatePath("/", "layout");
  return { message: `Removed ${n.aircraft} sample aircraft, ${n.listings} sample listings and ${n.operators} sample operators.` };
}
