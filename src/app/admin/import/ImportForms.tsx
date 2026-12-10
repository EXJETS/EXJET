"use client";
import { useActionState, useState } from "react";
import { runImport, clearSamples, type ImportState } from "./actions";

export function ImportForm({ templates }: { templates: Record<"aircraft" | "operators", string> }) {
  const [state, action, pending] = useActionState<ImportState, FormData>(runImport, {});
  const [kind, setKind] = useState<"aircraft" | "operators">("aircraft");
  const [data, setData] = useState("");
  const template = templates[kind];
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) setData(await f.text());
  }
  return (
    <form action={action} className="card space-y-4 p-5">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What are you importing">
        {(["aircraft", "operators"] as const).map((k) => (
          <label key={k} className={`chip cursor-pointer ${kind === k ? "chip-on" : ""}`}>
            <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
            {k === "aircraft" ? "Aircraft" : "Operators"}
          </label>
        ))}
      </div>
      <div className="rounded-xl bg-mist p-3 text-[13px]">
        <p className="font-semibold">Columns</p>
        <p className="mt-1 break-all font-mono text-graphite">{template}</p>
        <a download={`exjet-${kind}-template.csv`} href={`data:text/csv;charset=utf-8,${encodeURIComponent(template + "\n")}`} className="mt-2 inline-block font-semibold underline underline-offset-4">Download the CSV template</a>
      </div>
      <label className="block">
        <span className="label">Choose a CSV or JSON file</span>
        <input type="file" accept=".csv,.json,text/csv,application/json" onChange={onFile} className="block text-[14px]" />
      </label>
      <label className="block">
        <span className="label">Or paste the data</span>
        <textarea name="data" value={data} onChange={(e) => setData(e.target.value)} rows={10} className="field font-mono text-[13px]" placeholder={template} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button name="mode" value="check" disabled={pending} className="btn-secondary">Check data</button>
        <button name="mode" value="import" disabled={pending || !state.valid || !!state.errors?.length || state.kind !== kind} className="btn-primary">Import {state.valid ? `${state.valid} rows` : ""}</button>
      </div>
      {state.error && <p className="rounded-xl bg-[#f8e6e5] px-4 py-3 text-[14px] text-bad">{state.error}</p>}
      {state.message && <p className={`rounded-xl px-4 py-3 text-[14px] ${state.errors?.length ? "bg-[#fbf1dc] text-warn" : "bg-[#e7f3ec] text-ok"}`}>{state.message} {state.total ? `${state.valid} of ${state.total} rows valid.` : ""}</p>}
      {!!state.errors?.length && (
        <ul className="max-h-64 space-y-1 overflow-auto text-[13px]">
          {state.errors.map((e) => <li key={e.row} className="rounded-lg bg-mist px-3 py-2"><span className="font-semibold">Row {e.row}:</span> {e.message}</li>)}
        </ul>
      )}
    </form>
  );
}

export function ClearSamplesForm({ counts }: { counts: { aircraft: number; listings: number; operators: number } }) {
  const [state, action, pending] = useActionState<ImportState, FormData>(clearSamples, {});
  const total = counts.aircraft + counts.listings + counts.operators;
  return (
    <form action={action} className="card space-y-3 p-5">
      <p className="h3">Remove sample data</p>
      <p className="muted text-[14px]">The site shows placeholder data marked Sample: {counts.aircraft} aircraft, {counts.listings} sale listings and {counts.operators} operators. Remove it once your real data is in. Charter requests and accounts are not touched.</p>
      <label className="flex items-center gap-2 text-[14px]">
        <input type="checkbox" name="confirm" value="yes" /> I understand this deletes every row marked Sample.
      </label>
      <button disabled={pending || total === 0} className="btn-secondary">Remove sample data</button>
      {state.error && <p className="text-[14px] text-bad">{state.error}</p>}
      {state.message && <p className="text-[14px] text-ok">{state.message}</p>}
    </form>
  );
}
