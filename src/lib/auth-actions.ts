"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { q, one } from "./db";
import { hashPassword, verifyPassword, passwordProblem, sixDigitCode, sha256 } from "./security";
import { createSession, destroySession, currentUser, verificationState, type User } from "./session";
import { sendEmail, sendSms, deliveryMode } from "./mail";
import { logEvent } from "./events";
import { onKycSubmitted } from "./automation";
import { TERMS_VERSION } from "./catalog";
import { safeNext } from "./safe-next";

export type FormState = { error?: string; ok?: string; testCode?: string; fields?: Record<string, string> } | undefined;


// Test mode shows codes on screen when no email or SMS provider is set.
// Never in production.
function adminEmails() {
  return (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

function canShowTestCode(kind: "email" | "sms") {
  if (process.env.VERCEL_ENV === "production") return false;
  const m = deliveryMode();
  return kind === "email" ? !m.email : !m.sms;
}

function normalizePhone(raw: string) {
  const digits = raw.replace(/[^\d+]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  const d = digits.replace(/\D/g, "");
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  return null;
}

function ageOn(dob: string) {
  const b = new Date(dob + "T12:00:00Z");
  const now = new Date();
  let age = now.getUTCFullYear() - b.getUTCFullYear();
  const m = now.getUTCMonth() - b.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < b.getUTCDate())) age--;
  return age;
}

const Signup = z.object({
  account_type: z.enum(["individual", "business"]),
  first_name: z.string().trim().min(1, "Enter your legal first name").max(80),
  middle_name: z.string().trim().max(80).optional().default(""),
  last_name: z.string().trim().min(1, "Enter your legal last name").max(80),
  company_name: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  phone: z.string().trim().min(7, "Enter a mobile number").max(30),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth"),
  password: z.string().min(1, "Create a password"),
});

export async function signupAction(_: FormState, fd: FormData): Promise<FormState> {
  const raw = Object.fromEntries(["account_type", "first_name", "middle_name", "last_name", "company_name", "email", "phone", "date_of_birth", "password"].map((k) => [k, String(fd.get(k) ?? "")]));
  const keep = { ...raw, password: "" };
  if (fd.get("website")) return { error: "Something went wrong. Try again.", fields: keep };
  const p = Signup.safeParse(raw);
  if (!p.success) return { error: p.error.issues[0]?.message, fields: keep };
  const d = p.data;
  if (d.account_type === "business" && !d.company_name) return { error: "Enter your company's legal name.", fields: keep };
  if (ageOn(d.date_of_birth) < 18) return { error: "You must be 18 or older to create an account.", fields: keep };
  const phone = normalizePhone(d.phone);
  if (!phone) return { error: "Enter a mobile number with area code, for example 214 555 0100.", fields: keep };
  const pw = passwordProblem(d.password, d.email);
  if (pw) return { error: pw, fields: keep };
  if (fd.get("terms") !== "on") return { error: "Accept the terms and privacy policy to continue.", fields: keep };
  if (fd.get("adult") !== "on") return { error: "Confirm that you are 18 or older.", fields: keep };
  if (fd.get("sms") !== "on") return { error: "We text a one time code to verify your phone. Agree to verification texts to continue.", fields: keep };

  const exists = await one("select 1 from users where email = $1", [d.email]);
  if (exists) return { error: "An account with this email already exists. Sign in instead.", fields: keep };

  // Admin rights are granted only after the email code is confirmed (verifyCodeAction).
  const role = "client";
  const [u] = await q<{ id: string }>(
    `insert into users (email, password_hash, role, account_type, first_name, middle_name, last_name, company_name, phone, date_of_birth,
      terms_version, terms_accepted_at, sms_consent_at, marketing_opt_in)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,now(),now(),$12) returning id`,
    [d.email, await hashPassword(d.password), role, d.account_type, d.first_name, d.middle_name || null, d.last_name,
      d.company_name || null, phone, d.date_of_birth, TERMS_VERSION, fd.get("marketing") === "on"]);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "";
  await logEvent("user.signup", null, d.email, { role, terms: TERMS_VERSION, ip_hash: ip ? sha256(ip).slice(0, 16) : null });
  await createSession(u.id);
  redirect(`/verify?channel=email&next=${encodeURIComponent(safeNext(fd.get("next"), "/account"))}`);
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(fd.get("next"));
  if (!email || !password) return { error: "Enter your email and password.", fields: { email } };
  const recent = await one<{ n: number }>("select count(*)::int as n from login_attempts where email = $1 and not ok and created_at > now() - interval '15 minutes'", [email]);
  if ((recent?.n ?? 0) >= 8) return { error: "Too many attempts. Wait 15 minutes and try again.", fields: { email } };
  const u = await one<{ id: string; password_hash: string; locked_until: string | null; failed_logins: number; deletion_requested_at: string | null }>(
    "select id, password_hash, locked_until, failed_logins, deletion_requested_at from users where email = $1", [email]);
  const ok = !!u && !u.deletion_requested_at && (await verifyPassword(password, u.password_hash));
  await q("insert into login_attempts (email, ok) values ($1,$2)", [email, ok]);
  if (u?.locked_until && new Date(u.locked_until) > new Date()) return { error: "This account is locked for 15 minutes after several failed attempts.", fields: { email } };
  if (!ok || !u) {
    if (u) {
      const fails = u.failed_logins + 1;
      await q("update users set failed_logins = $2, locked_until = case when $2 >= 5 then now() + interval '15 minutes' else locked_until end where id = $1", [u.id, fails]);
    }
    return { error: "Email or password is incorrect.", fields: { email } };
  }
  await q("update users set failed_logins = 0, locked_until = null where id = $1", [u.id]);
  await createSession(u.id);
  await logEvent("user.login", null, email, {});
  const user = await currentUser();
  const v = user ? verificationState(user) : null;
  if (v?.nextStep && !next.startsWith("/admin")) redirect(`${v.nextStep}${v.nextStep.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}`);
  redirect(next);
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function sendCodeAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const channel = fd.get("channel") === "phone" ? "phone" : "email";
  const recent = await one<{ n: number }>("select count(*)::int as n from verification_codes where user_id = $1 and channel = $2 and created_at > now() - interval '10 minutes'", [user.id, channel]);
  if ((recent?.n ?? 0) >= 5) return { error: "Too many codes requested. Wait 10 minutes." };
  const code = sixDigitCode();
  await q("update verification_codes set consumed_at = now() where user_id = $1 and channel = $2 and consumed_at is null", [user.id, channel]);
  await q("insert into verification_codes (user_id, channel, code_hash, expires_at) values ($1,$2,$3, now() + interval '10 minutes')", [user.id, channel, sha256(`${user.id}:${code}`)]);
  if (channel === "email") {
    await sendEmail(user.email, "Your EXJET verification code", `Your EXJET code is ${code}. It expires in 10 minutes. If you did not request it, ignore this email.`);
  } else if (user.phone) {
    await sendSms(user.phone, `EXJET code: ${code}. Expires in 10 min. Reply STOP to opt out, HELP for help.`);
  }
  const show = canShowTestCode(channel === "email" ? "email" : "sms");
  return { ok: `We sent a 6 digit code to ${channel === "email" ? user.email : maskPhone(user.phone)}.`, testCode: show ? code : undefined };
}

function maskPhone(p: string | null) {
  return p ? `${p.slice(0, -4).replace(/\d/g, "•")}${p.slice(-4)}` : "your phone";
}

export async function verifyCodeAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const channel = fd.get("channel") === "phone" ? "phone" : "email";
  const code = String(fd.get("code") ?? "").replace(/\D/g, "");
  const next = safeNext(fd.get("next"));
  if (code.length !== 6) return { error: "Enter the 6 digit code." };
  const row = await one<{ id: string; code_hash: string; attempts: number }>(
    "select id, code_hash, attempts from verification_codes where user_id = $1 and channel = $2 and consumed_at is null and expires_at > now() order by created_at desc limit 1",
    [user.id, channel]);
  if (!row) return { error: "That code expired. Send a new one." };
  if (row.attempts >= 5) return { error: "Too many tries. Send a new code." };
  if (row.code_hash !== sha256(`${user.id}:${code}`)) {
    await q("update verification_codes set attempts = attempts + 1 where id = $1", [row.id]);
    return { error: "That code is not right. Check it and try again." };
  }
  await q("update verification_codes set consumed_at = now() where id = $1", [row.id]);
  await q(`update users set ${channel === "email" ? "email_verified_at" : "phone_verified_at"} = now() where id = $1`, [user.id]);
  if (channel === "email" && user.role === "client" && adminEmails().includes(user.email.toLowerCase())) {
    await q("update users set role = 'admin' where id = $1", [user.id]);
    await logEvent("user.admin_granted", null, user.email, {});
  }
  await logEvent(`verify.${channel}`, null, user.email, {});
  const fresh = (await currentUser()) as User;
  const v = verificationState(fresh);
  redirect(v.nextStep ? `${v.nextStep}${v.nextStep.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}` : next);
}

const DocMeta = z.object({ file: z.string().min(1).max(200), size: z.number().int().min(1).max(25 * 1024 * 1024), sha256: z.string().regex(/^[a-f0-9]{64}$/), type: z.string().max(80) });

export async function submitIdentityAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const next = safeNext(fd.get("next"));
  const first = String(fd.get("first_name") ?? "").trim();
  const last = String(fd.get("last_name") ?? "").trim();
  const middle = String(fd.get("middle_name") ?? "").trim();
  const dob = String(fd.get("date_of_birth") ?? "");
  const state = String(fd.get("issuing_state") ?? "").trim().toUpperCase().slice(0, 2);
  if (!first || !last) return { error: "Enter your full legal name exactly as it appears on your license." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || ageOn(dob) < 18) return { error: "Enter a valid date of birth. You must be 18 or older." };
  if (!/^[A-Z]{2}$/.test(state)) return { error: "Pick the issuing state." };
  const docs: z.infer<typeof DocMeta>[] = [];
  for (const side of ["front", "back"]) {
    try {
      const m = DocMeta.parse(JSON.parse(String(fd.get(`doc_${side}`) || "null")));
      if (!/^image\/|application\/pdf/.test(m.type)) return { error: "Upload a photo or PDF of your license." };
      docs.push(m);
    } catch {
      return { error: `Add a photo of the ${side} of your driver's license.` };
    }
  }
  if (fd.get("attest") !== "on") return { error: "Confirm the information is accurate." };
  await q("update users set first_name = $2, middle_name = $3, last_name = $4, date_of_birth = $5, kyc_status = 'submitted', kyc_note = $6 where id = $1",
    [user.id, first, middle || null, last, dob, `Driver's license issued by ${state}`]);
  for (const [i, m] of docs.entries()) {
    await q("insert into kyc_documents (user_id, doc_type, file_name, file_size, sha256) values ($1,$2,$3,$4,$5)",
      [user.id, i === 0 ? "drivers_license_front" : "drivers_license_back", m.file, m.size, m.sha256]);
  }
  await onKycSubmitted(user);
  redirect(next.startsWith("/account") ? `/account?verified=1` : next);
}

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const marketing = fd.get("marketing") === "on";
  const company = String(fd.get("company_name") ?? "").trim().slice(0, 160);
  await q("update users set marketing_opt_in = $2, company_name = coalesce(nullif($3,''), company_name) where id = $1", [user.id, marketing, company]);
  return { ok: "Saved." };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const cur = String(fd.get("current") ?? "");
  const nw = String(fd.get("new") ?? "");
  const row = await one<{ password_hash: string }>("select password_hash from users where id = $1", [user.id]);
  if (!row || !(await verifyPassword(cur, row.password_hash))) return { error: "Your current password is not right." };
  const prob = passwordProblem(nw, user.email);
  if (prob) return { error: prob };
  await q("update users set password_hash = $2 where id = $1", [user.id, await hashPassword(nw)]);
  await logEvent("user.password_changed", null, user.email, {});
  return { ok: "Password updated." };
}

export async function requestDeletionAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (fd.get("confirm") !== "DELETE") return { error: "Type DELETE to confirm." };
  await q("update users set deletion_requested_at = now() where id = $1", [user.id]);
  await logEvent("user.deletion_requested", null, user.email, {});
  await destroySession();
  redirect("/?deleted=1");
}
