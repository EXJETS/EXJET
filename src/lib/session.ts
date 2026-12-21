import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { one } from "./db";

const COOKIE = "exjet_session";
const MAX_AGE = 60 * 60 * 12; // 12 hours

// Without SESSION_SECRET, non production servers use a random per process key,
// so no known secret can be used to forge a session cookie.
let ephemeral: Uint8Array | null = null;
function secret() {
  const s = process.env.SESSION_SECRET;
  if (s) return new TextEncoder().encode(s);
  if (process.env.VERCEL_ENV === "production") throw new Error("SESSION_SECRET is required in production");
  if (!ephemeral) ephemeral = crypto.getRandomValues(new Uint8Array(32));
  return ephemeral;
}

export type User = {
  id: string; email: string; role: "client" | "admin" | "ops" | "finance" | "supplier"; account_type: string;
  first_name: string | null; middle_name: string | null; last_name: string | null; company_name: string | null;
  phone: string | null; date_of_birth: string | null;
  email_verified_at: string | null; phone_verified_at: string | null;
  kyc_status: "not_started" | "submitted" | "approved" | "rejected"; kyc_note: string | null;
  sms_consent_at: string | null; terms_accepted_at: string | null; created_at: string; marketing_opt_in: boolean;
  approval_status?: "pending" | "approved" | "declined"; approved_at?: string | null; approval_note?: string | null;
};

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return await one<User>("select * from users where id = $1 and deletion_requested_at is null", [payload.sub]);
  } catch {
    return null;
  }
}

export async function requireUser(next = "/account") {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "admin" || !user.email_verified_at) redirect("/account");
  return user;
}

export function verificationState(u: User) {
  const email = !!u.email_verified_at;
  // The phone code is required once text messages can be sent (Twilio set, or
  // EXJET_REQUIRE_PHONE_CODE=on). Until then the email code alone opens requests,
  // so the charter form works on launch day. Dec 21 2026.
  const phoneRequired = process.env.EXJET_REQUIRE_PHONE_CODE === "on" || !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM);
  const phone = !!u.phone_verified_at || !phoneRequired;
  const kyc = u.kyc_status === "submitted" || u.kyc_status === "approved";
  // Trip requests (RFQs) need a confirmed email code and phone code. The driver's license
  // check is only required to list an aircraft for sale.
  const codes = !email ? "/verify?channel=email" : !phone ? "/verify?channel=phone" : null;
  // Every account is reviewed by EXJET operations before it can send requests.
  // Staff accounts are never held for review.
  // Account review lives in the marketplace operations desk, so it applies only while
  // the marketplace is on. The website sends requests once both codes are confirmed.
  const reviewed = process.env.EXJET_MARKETPLACE === "on";
  const approval: "pending" | "approved" | "declined" = u.role !== "client" || !reviewed ? "approved" : (u.approval_status ?? "approved");
  const approved = approval === "approved";
  return {
    email, phone, kyc, approval, approved,
    canRequest: email && phone && approved,
    nextStep: codes ?? (approved ? null : "/account/status"),
    canList: email && phone && kyc,
    listNextStep: codes ?? (!kyc ? "/verify/identity" : null),
  };
}

export function displayName(u: Pick<User, "first_name" | "last_name" | "email">) {
  return [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email;
}
