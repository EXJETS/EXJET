// Minimal, dependency-light XLSX reader for import files: reads the first
// worksheet (or a named one) into rows of cell values. Formulas are read as
// their cached values; styles are ignored. Inputs are treated as data only.
import { unzipSync, strFromU8 } from "fflate";

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&amp;/g, "&");

function colIndex(ref: string) {
  const letters = ref.replace(/[0-9]/g, "");
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export type Cell = string | number | null;

export function readXlsx(buf: Uint8Array, sheetName?: string): { sheet: string; rows: Cell[][] } {
  if (buf.length > 25 * 1024 * 1024) throw new Error("File is larger than 25 MB");
  const files = unzipSync(buf, { filter: (f) => f.name.startsWith("xl/") && (f.name.endsWith(".xml") || f.name.endsWith(".rels")) });
  const text = (name: string) => (files[name] ? strFromU8(files[name]) : "");
  const shared: string[] = [];
  const sst = text("xl/sharedStrings.xml");
  for (const si of sst.match(/<si>[\s\S]*?<\/si>/g) ?? []) shared.push(decode((si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) ?? []).map((t) => t.replace(/<t[^>]*>|<\/t>/g, "")).join("")));
  const wb = text("xl/workbook.xml");
  const rels = text("xl/_rels/workbook.xml.rels");
  const sheets = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map((m) => ({ name: decode(m[1]), rid: m[2] }));
  if (!sheets.length) throw new Error("No worksheets found");
  const pick = sheetName ? sheets.find((s) => s.name === sheetName) : sheets[0];
  if (!pick) throw new Error(`Worksheet ${sheetName} not found`);
  const target = rels.match(new RegExp(`Id="${pick.rid}"[^>]*Target="([^"]+)"`))?.[1] ?? rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${pick.rid}"`))?.[1];
  const path = target ? (target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`) : "xl/worksheets/sheet1.xml";
  const xml = text(path);
  if (!xml) throw new Error("Worksheet data not found");
  const rows: Cell[][] = [];
  for (const rm of xml.matchAll(/<row[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const row: Cell[] = [];
    for (const cm of (rm[1] ?? "").matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1];
      const ref = attrs.match(/r="([A-Z]+\d+)"/)?.[1];
      const type = attrs.match(/t="([^"]+)"/)?.[1];
      const inner = cm[2] ?? "";
      let v: Cell = null;
      if (type === "inlineStr") v = decode((inner.match(/<t[^>]*>([\s\S]*?)<\/t>/)?.[1]) ?? "");
      else {
        const raw = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        if (raw !== undefined) v = type === "s" ? shared[Number(raw)] ?? "" : type === "str" || type === "b" || type === "e" ? decode(raw) : Number.isFinite(Number(raw)) ? Number(raw) : decode(raw);
      }
      const idx = ref ? colIndex(ref) : row.length;
      while (row.length < idx) row.push(null);
      row[idx] = v;
    }
    rows.push(row);
  }
  return { sheet: pick.name, rows };
}

/** Turn a header row plus data rows into objects keyed by header text. */
export function rowsToObjects(rows: Cell[][]): Record<string, Cell>[] {
  const [head, ...data] = rows;
  if (!head) return [];
  const keys = head.map((h) => String(h ?? "").trim());
  return data.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? null])));
}
