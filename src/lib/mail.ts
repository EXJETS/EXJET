import { q } from "./db";
import { isStaging, safeRecipient } from "./mkt/core";

// Outside production, real delivery is allowed only to safe test recipients
// (STAGING_SAFE_RECIPIENT_DOMAINS, default example.test). Everything else is
// recorded in the outbox as blocked and never leaves the app.
function stagingBlocks(to: string) {
  return isStaging() && !safeRecipient(to);
}

export function deliveryMode() {
  return {
    email: !!process.env.RESEND_API_KEY,
    sms: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM),
  };
}

export async function sendEmail(to: string, subject: string, body: string, related?: string) {
  const [row] = await q<{ id: string }>(
    "insert into outbox (to_addr, subject, body, related, status) values ($1,$2,$3,$4,'queued') returning id",
    [to, subject, body, related ?? null],
  );
  if (stagingBlocks(to)) {
    await q("update outbox set status = 'blocked_staging' where id = $1", [row.id]);
    return { delivered: false };
  }
  if (!process.env.RESEND_API_KEY) {
    await q("update outbox set status = 'not_configured' where id = $1", [row.id]);
    return { delivered: false };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "EXJET <no-reply@exjet.com>", to: [to], subject, text: body }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
    await q("update outbox set status = 'sent' where id = $1", [row.id]);
    return { delivered: true };
  } catch (e) {
    await q("update outbox set status = 'failed', error = $2 where id = $1", [row.id, String(e)]);
    return { delivered: false };
  }
}

export async function sendSms(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID, token = process.env.TWILIO_AUTH_TOKEN, from = process.env.TWILIO_FROM;
  if (!sid || !token || !from) return { delivered: false };
  if (isStaging()) return { delivered: false }; // no real texts outside production
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: to, From: from, Body: body }),
  });
  return { delivered: res.ok };
}
