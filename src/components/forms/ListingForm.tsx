"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileCheck2, Upload } from "@/components/icons";
import { submitListing, type FormState } from "./actions";

type Doc = { kind: "ownership" | "mandate" | "maintenance"; file: string; size: number; sha256: string };

const DOC_SLOTS: { kind: Doc["kind"]; label: string; hint: string; multiple?: boolean }[] = [
  { kind: "ownership", label: "Proof of ownership", hint: "FAA registration (AC 8050-3) and bill of sale or title report" },
  { kind: "mandate", label: "Sales mandate", hint: "Signed exclusive or non exclusive mandate from the registered owner" },
  { kind: "maintenance", label: "Maintenance records", hint: "Logbooks, inspection status and engine program statements", multiple: true },
];

async function fingerprint(f: File) {
  const buf = await f.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function ListingForm({ groups }: { groups: { category: string; types: string[] }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitListing, { ok: false });
  const [docs, setDocs] = useState<Doc[]>([]);
  const [reading, setReading] = useState(false);

  async function onFiles(kind: Doc["kind"], files: FileList | null) {
    if (!files) return;
    setReading(true);
    const next: Doc[] = [];
    for (const f of Array.from(files)) next.push({ kind, file: f.name, size: f.size, sha256: await fingerprint(f) });
    setDocs((d) => [...d.filter((x) => x.kind !== kind), ...next]);
    setReading(false);
  }

  if (state.ok) {
    return (
      <div className="card p-6" role="status">
        <CheckCircle2 className="text-ok" size={20} />
        <h2 className="h3 mt-3">Listing submitted for review</h2>
        <p className="muted mt-1 text-[15px]">We check ownership, the mandate and maintenance records before a listing goes live. You will hear from sales@exjet.com.</p>
        <Link href="/jets-for-sale" className="btn-secondary mt-5">Back to jets for sale</Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="documents" value={JSON.stringify(docs)} />
      <fieldset className="card space-y-4 p-5 sm:p-6">
        <legend className="h3 px-1">Aircraft</legend>
        <label className="block">
          <span className="label">Aircraft type (approved types only)</span>
          <select name="type" className="field" required defaultValue="">
            <option value="" disabled>Choose a type</option>
            {groups.map((g) => (
              <optgroup key={g.category} label={g.category}>
                {g.types.map((t) => <option key={t} value={t}>{t}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block"><span className="label">Year</span><input name="year" type="number" className="field" required min={1990} /></label>
          <label className="block"><span className="label">Serial number</span><input name="serial" className="field" required /></label>
          <label className="block"><span className="label">Location (ICAO)</span><input name="location" className="field" maxLength={40} placeholder="KDAL" /></label>
          <label className="block"><span className="label">Total time (hours)</span><input name="totalTime" type="number" className="field" required min={0} /></label>
          <label className="block"><span className="label">Landings</span><input name="landings" type="number" className="field" required min={0} /></label>
          <label className="block"><span className="label">Engine program</span><input name="engineProgram" className="field" placeholder="Enrolled, program name" /></label>
        </div>
        <label className="block"><span className="label">Asking price in USD (leave blank for price on request)</span><input name="price" inputMode="numeric" className="field" /></label>
        <label className="block"><span className="label">Description</span><textarea name="description" rows={4} className="field" maxLength={3000} /></label>
      </fieldset>

      <fieldset className="card space-y-4 p-5 sm:p-6">
        <legend className="h3 px-1">Seller</legend>
        <label className="block">
          <span className="label">Your role</span>
          <select name="sellerRole" className="field" required defaultValue="">
            <option value="" disabled>Choose your role</option>
            <option>Owner</option>
            <option>Officer of owning entity</option>
            <option>Authorized broker with mandate</option>
          </select>
        </label>
      </fieldset>

      <fieldset className="card space-y-4 p-5 sm:p-6">
        <legend className="h3 px-1">Documents</legend>
        <p className="muted text-[14px]">In this test version files stay on your device. We record only the file name, size and a fingerprint so the review team can match the originals you send to sales@exjet.com.</p>
        {DOC_SLOTS.map((s) => {
          const mine = docs.filter((d) => d.kind === s.kind);
          return (
            <div key={s.kind} className="rounded-lg p-4 ring-1 ring-platinum">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">{s.label}</p>
                  <p className="muted text-[13px]">{s.hint}</p>
                </div>
                <label className="btn-secondary btn-sm cursor-pointer">
                  <Upload size={15} /> Choose file{s.multiple ? "s" : ""}
                  <input type="file" className="sr-only" multiple={s.multiple} accept=".pdf,.jpg,.jpeg,.png,.zip" onChange={(e) => onFiles(s.kind, e.target.files)} />
                </label>
              </div>
              {mine.length > 0 && (
                <ul className="mt-3 space-y-1 text-[13px]">
                  {mine.map((d) => <li key={d.sha256 + d.file} className="flex items-center gap-2 text-charcoal"><FileCheck2 size={14} className="text-ok" /> {d.file} ({Math.max(1, Math.round(d.size / 1024))} KB)</li>)}
                </ul>
              )}
            </div>
          );
        })}
      </fieldset>

      <label className="flex items-start gap-3 text-[14px]">
        <input type="checkbox" name="authority" className="mt-1 h-4 w-4 accent-black" />
        <span>I am the owner of this aircraft, an officer of the owning entity, or hold a written mandate from the owner to market it.</span>
      </label>

      {state.error && <p className="text-[14px] font-medium text-bad" role="alert">{state.error}</p>}
      <button className="btn-primary w-full sm:w-auto" disabled={pending || reading}>{reading ? "Reading files" : pending ? "Submitting" : "Submit for review"}</button>
    </form>
  );
}
