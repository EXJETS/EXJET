"use client";
import { useActionState } from "react";
import { updateProfileAction, changePasswordAction, requestDeletionAction, type FormState } from "@/lib/auth-actions";

function Msg({ s }: { s: FormState }) {
  if (s?.error) return <p role="alert" className="text-[13px] font-medium text-bad">{s.error}</p>;
  if (s?.ok) return <p role="status" className="text-[13px] font-medium text-ok">{s.ok}</p>;
  return null;
}

export function ProfileForm({ company, marketing, business }: { company: string; marketing: boolean; business: boolean }) {
  const [s, act, pending] = useActionState(updateProfileAction, undefined);
  return (
    <form action={act} className="space-y-4">
      {business && <label className="block"><span className="label">Company legal name</span><input name="company_name" defaultValue={company} className="field" /></label>}
      <label className="flex gap-3 text-[14px]"><input type="checkbox" name="marketing" defaultChecked={marketing} className="mt-0.5 h-4 w-4 accent-black" /> Email me occasional offers and news</label>
      <div className="flex items-center gap-3"><button className="btn-secondary btn-sm" disabled={pending}>Save</button><Msg s={s} /></div>
    </form>
  );
}

export function PasswordForm() {
  const [s, act, pending] = useActionState(changePasswordAction, undefined);
  return (
    <form action={act} className="space-y-3">
      <label className="block"><span className="label">Current password</span><input type="password" name="current" autoComplete="current-password" required className="field" /></label>
      <label className="block"><span className="label">New password</span><input type="password" name="new" autoComplete="new-password" required className="field" /></label>
      <div className="flex items-center gap-3"><button className="btn-secondary btn-sm" disabled={pending}>Update password</button><Msg s={s} /></div>
    </form>
  );
}

export function DeleteForm() {
  const [s, act, pending] = useActionState(requestDeletionAction, undefined);
  return (
    <form action={act} className="space-y-3">
      <p className="muted text-[14px]">We close your account and delete personal data we are not required to keep. Trip records may be kept as required by law. Type DELETE to confirm.</p>
      <input name="confirm" placeholder="DELETE" className="field max-w-[200px]" aria-label="Type DELETE to confirm" />
      <div className="flex items-center gap-3"><button className="btn-ghost btn-sm text-bad ring-1 ring-silver" disabled={pending}>Request account deletion</button><Msg s={s} /></div>
    </form>
  );
}
