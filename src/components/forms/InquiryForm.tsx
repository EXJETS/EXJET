"use client";

import { Fragment, useActionState } from "react";
import { CheckCircle2 } from "@/components/icons";
import { submitInquiry, type FormState } from "./actions";

export type InquiryField = { name: string; label: string; type?: "text" | "number" | "date" | "time" | "select" | "textarea" | "checkbox"; options?: string[]; required?: boolean; defaultValue?: string; wide?: boolean; section?: string };

export function InquiryForm({
  service, fields = [], hidden = {}, topics, submitLabel = "Send inquiry", inboxLabel, defaults = {}, doneLine, messageLabel, detailsFirst = false, bare = false,
}: {
  doneLine?: string;
  messageLabel?: string;
  detailsFirst?: boolean;
  bare?: boolean;
  service?: string;
  fields?: InquiryField[];
  hidden?: Record<string, string>;
  topics?: { value: string; label: string }[];
  submitLabel?: string;
  inboxLabel?: string;
  defaults?: { name?: string; email?: string; phone?: string; company?: string };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitInquiry, { ok: false });

  if (state.ok) {
    return (
      <div className="card p-6" role="status">
        <CheckCircle2 className="text-ok" size={20} />
        <h3 className="h3 mt-3">Request received</h3>
        <p className="muted mt-1 text-[15px]">Your reference is <span className="font-semibold text-ink">{state.ref}</span>. We sent a copy to your email{inboxLabel ? ` and a member of the team will reply from ${inboxLabel}` : ""}.</p>
        {doneLine && <p className="muted mt-2 text-[15px]">{doneLine}</p>}
      </div>
    );
  }

  const contactBlock = (
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Full name</span><input name="name" className="field" required autoComplete="name" defaultValue={defaults.name} /></label>
        <label className="block"><span className="label">Email</span><input name="email" type="email" className="field" required autoComplete="email" defaultValue={defaults.email} /></label>
        <label className="block"><span className="label">Phone (optional)</span><input name="phone" type="tel" className="field" autoComplete="tel" defaultValue={defaults.phone} /></label>
        <label className="block"><span className="label">Company (optional)</span><input name="company" className="field" autoComplete="organization" defaultValue={defaults.company} /></label>
      </div>
  );
  const detailBlock = fields.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f, i) => f.type === "checkbox" && fields[i - 1]?.type === "checkbox" ? null : (
            <Fragment key={f.name}>
            {f.section && <p className="x-fsec sm:col-span-2">{f.section}</p>}
            {f.type === "checkbox" ? (
              <div className="x-chks sm:col-span-2">
                {fields.slice(i).filter((_, j, a) => a.slice(0, j + 1).every((x) => x.type === "checkbox")).map((c) => (
                  <label key={c.name} className="x-chk"><input type="checkbox" name={`d_${c.name}`} value="Yes" defaultChecked={c.defaultValue === "Yes"} /><span>{c.label}</span></label>
                ))}
              </div>
            ) : (
            <label className={`block ${f.type === "textarea" || f.wide ? "sm:col-span-2" : ""}`}>
              <span className="label">{f.label}</span>
              {f.type === "select" ? (
                <select name={`d_${f.name}`} className="field" defaultValue={f.defaultValue ?? ""} required={f.required}>
                  <option value="">Select</option>
                  {f.options?.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.type === "textarea" ? (
                <textarea name={`d_${f.name}`} className="field" rows={4} required={f.required} defaultValue={f.defaultValue} />
              ) : (
                <input name={`d_${f.name}`} type={f.type ?? "text"} className="field" min={f.type === "number" ? 0 : undefined} required={f.required} defaultValue={f.defaultValue} />
              )}
            </label>
            )}
            </Fragment>
          ))}
        </div>
  ) : null;

  return (
    <form action={action} className={bare ? "space-y-4 p-5 sm:p-6" : "card space-y-4 p-5 sm:p-6"}>
      {service && <input type="hidden" name="service" value={service} />}
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={`d_${k}`} value={v} />)}
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {topics && (
        <label className="block">
          <span className="label">Topic</span>
          <select name="service" className="field" required defaultValue="">
            <option value="" disabled>Choose a topic</option>
            {topics.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
      )}

      {detailsFirst ? <>{detailBlock}{fields.some((f) => f.section) && <p className="x-fsec">Your details</p>}{contactBlock}</> : <>{contactBlock}{detailBlock}</>}


      <label className="block">
        <span className="label">{messageLabel ?? `Message${topics ? "" : " (optional)"}`}</span>
        <textarea name="d_message" className="field" rows={4} required={!!topics} maxLength={2000} />
      </label>

      <p className="text-[12px] leading-relaxed text-graphite">If you give a phone number, EXJET may call or text you about this request only. Message and data rates may apply; reply STOP to opt out. By sending you agree to the <a href="/legal/terms" className="underline">Terms</a> and <a href="/legal/privacy" className="underline">Privacy policy</a>.</p>
      {state.error && <p className="text-[14px] font-medium text-bad" role="alert">{state.error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button className="btn-primary" disabled={pending}>{pending ? "Sending" : submitLabel}</button>
      </div>
    </form>
  );
}
