"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "@/components/icons";
import { signupAction, loginAction, sendCodeAction, verifyCodeAction, submitIdentityAction, type FormState } from "@/lib/auth-actions";

function Err({ s }: { s: FormState }) {
  if (!s?.error) return null;
  return <p role="alert" className="rounded-lg bg-[#f8e6e5] px-4 py-3 text-[14px] font-medium text-bad">{s.error}</p>;
}

function Password({ name, label, autoComplete, hint }: { name: string; label: string; autoComplete: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        <input name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required className="field pr-12" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-palladium hover:text-ink">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </span>
      {hint && <span className="muted mt-1 block text-[12px]">{hint}</span>}
    </label>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [s, act, pending] = useActionState(loginAction, undefined);
  return (
    <form action={act} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Err s={s} />
      <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" required defaultValue={s?.fields?.email} className="field" /></label>
      <Password name="password" label="Password" autoComplete="current-password" />
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
      <p className="muted text-center text-[14px]">New to EXJET? <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline">Create an account</Link></p>
    </form>
  );
}

export function SignupForm({ next }: { next: string }) {
  const [s, act, pending] = useActionState(signupAction, undefined);
  const [type, setType] = useState(s?.fields?.account_type || "individual");
  const f = s?.fields ?? {};
  return (
    <form action={act} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Err s={s} />
      <fieldset>
        <legend className="label">Account type</legend>
        <div className="grid grid-cols-2 gap-2">
          {[["individual", "Individual"], ["business", "Business"]].map(([v, l]) => (
            <label key={v} className={`flex h-12 cursor-pointer items-center justify-center rounded-lg text-[15px] font-semibold ring-1 ${type === v ? "ring-2 ring-ink" : "ring-silver"}`}>
              <input type="radio" name="account_type" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" /> {l}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className="label">Full legal name, as it appears on your driver's license</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <input name="first_name" placeholder="First" autoComplete="given-name" required defaultValue={f.first_name} className="field" aria-label="Legal first name" />
          <input name="middle_name" placeholder="Middle (optional)" autoComplete="additional-name" defaultValue={f.middle_name} className="field" aria-label="Middle name" />
          <input name="last_name" placeholder="Last" autoComplete="family-name" required defaultValue={f.last_name} className="field" aria-label="Legal last name" />
        </div>
      </div>
      {type === "business" && <label className="block"><span className="label">Company legal name</span><input name="company_name" autoComplete="organization" defaultValue={f.company_name} className="field" /></label>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" required defaultValue={f.email} className="field" /></label>
        <label className="block"><span className="label">Mobile phone</span><input name="phone" type="tel" autoComplete="tel" placeholder="214 555 0100" required defaultValue={f.phone} className="field" /></label>
      </div>
      <label className="block"><span className="label">Date of birth</span><input name="date_of_birth" type="date" autoComplete="bday" required defaultValue={f.date_of_birth} className="field" /></label>
      <Password name="password" label="Password" autoComplete="new-password" hint="At least 12 characters. A short phrase works well." />
      <div className="space-y-3 rounded-lg bg-mist p-4 text-[13px] leading-relaxed text-charcoal">
        <label className="flex gap-3"><input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 shrink-0 accent-black" /><span>I agree to the <Link href="/legal/terms" target="_blank" className="font-semibold underline">Terms of Service</Link> and <Link href="/legal/marketplace" target="_blank" className="font-semibold underline">Broker Disclosure</Link>, and I have read the <Link href="/legal/privacy" target="_blank" className="font-semibold underline">Privacy Policy</Link>.</span></label>
        <label className="flex gap-3"><input type="checkbox" name="adult" required className="mt-0.5 h-4 w-4 shrink-0 accent-black" /><span>I am 18 or older.</span></label>
        <label className="flex gap-3"><input type="checkbox" name="sms" required className="mt-0.5 h-4 w-4 shrink-0 accent-black" /><span>I agree to receive verification codes and trip texts from EXJET at the number above. These are required to verify your phone. No marketing texts. Message and data rates may apply. Frequency varies. Reply STOP to cancel, HELP for help.</span></label>
        <label className="flex gap-3"><input type="checkbox" name="marketing" className="mt-0.5 h-4 w-4 shrink-0 accent-black" /><span>Send me occasional offers and news by email (optional). Unsubscribe at any time.</span></label>
      </div>
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Creating account" : "Create account"}</button>
      <p className="muted text-center text-[14px]">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline">Sign in</Link></p>
    </form>
  );
}

export function CodeForms({ channel, next, destination }: { channel: "email" | "phone"; next: string; destination: string }) {
  const [sent, send, sending] = useActionState(sendCodeAction, undefined);
  const [v, verify, verifying] = useActionState(verifyCodeAction, undefined);
  return (
    <div className="space-y-5">
      <form action={send} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mist p-4">
        <input type="hidden" name="channel" value={channel} />
        <p className="text-[14px]">{sent?.ok ?? `We will send a code to ${destination}.`}</p>
        <button className="btn-secondary btn-sm" disabled={sending}>{sent?.ok ? "Send again" : "Send code"}</button>
        {sent?.error && <p className="w-full text-[13px] text-bad">{sent.error}</p>}
        {sent?.testCode && <p className="w-full rounded-lg bg-white px-3 py-2 text-[13px]"><b>Test mode:</b> {channel === "email" ? "email" : "text"} delivery is not connected yet, so your code is <b className="tracking-widest">{sent.testCode}</b>.</p>}
      </form>
      <form action={verify} className="space-y-4">
        <input type="hidden" name="channel" value={channel} />
        <input type="hidden" name="next" value={next} />
        <Err s={v} />
        <label className="block"><span className="label">6 digit code</span>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} required className="field text-center text-2xl font-semibold tracking-[0.5em]" />
        </label>
        <button className="btn-primary w-full" disabled={verifying}>{verifying ? "Checking" : "Verify"}</button>
      </form>
    </div>
  );
}

async function hashFile(file: File) {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR".split(" ");

export function IdentityForm({ next, defaults }: { next: string; defaults: { first: string; middle: string; last: string; dob: string } }) {
  const [s, act, pending] = useActionState(submitIdentityAction, undefined);
  const [docs, setDocs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  async function pick(side: "front" | "back", file: File | undefined) {
    if (!file) return;
    setBusy(true);
    const meta = { file: file.name.slice(0, 200), size: file.size, sha256: await hashFile(file), type: file.type || "application/octet-stream" };
    setDocs((d) => ({ ...d, [side]: JSON.stringify(meta) }));
    setBusy(false);
  }
  return (
    <form action={act} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="doc_front" value={docs.front ?? ""} />
      <input type="hidden" name="doc_back" value={docs.back ?? ""} />
      <Err s={s} />
      <div className="grid gap-2 sm:grid-cols-3">
        <label><span className="label">Legal first name</span><input name="first_name" required defaultValue={defaults.first} className="field" /></label>
        <label><span className="label">Middle name</span><input name="middle_name" defaultValue={defaults.middle} className="field" /></label>
        <label><span className="label">Legal last name</span><input name="last_name" required defaultValue={defaults.last} className="field" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">Date of birth</span><input type="date" name="date_of_birth" required defaultValue={defaults.dob} className="field" /></label>
        <label><span className="label">License issuing state</span>
          <select name="issuing_state" required className="field" defaultValue=""><option value="" disabled>Select</option>{STATES.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {(["front", "back"] as const).map((side) => (
          <label key={side} className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed p-6 text-center ${docs[side] ? "border-ink" : "border-silver"}`}>
            <span className="font-semibold">{docs[side] ? "Added" : `License ${side}`}</span>
            <span className="muted text-[12px]">{docs[side] ? JSON.parse(docs[side]).file : "Photo or PDF"}</span>
            <input type="file" accept="image/*,application/pdf" capture="environment" className="sr-only" onChange={(e) => pick(side, e.target.files?.[0])} />
          </label>
        ))}
      </div>
      <p className="muted text-[12px] leading-relaxed">
        Test build: only the file name, size and a fingerprint are recorded. The image itself is not uploaded or stored until a licensed identity verification provider is connected.
      </p>
      <label className="flex gap-3 text-[13px]"><input type="checkbox" name="attest" required className="mt-0.5 h-4 w-4 shrink-0 accent-black" /><span>The name and date of birth above match my driver's license, and the license is mine.</span></label>
      <button className="btn-primary w-full" disabled={pending || busy}>{pending ? "Submitting" : "Submit for review"}</button>
    </form>
  );
}
