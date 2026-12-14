import type { Metadata } from "next";
import Link from "next/link";
import { Check, Circle, Clock } from "@/components/icons";
import { requireUser, verificationState, displayName } from "@/lib/session";
import { Notice } from "@/components/Section";
import { ApprovalCard } from "@/components/auth/ApprovalCard";
import { ProfileForm, PasswordForm, DeleteForm } from "@/components/auth/AccountForms";
import { dateShort } from "@/lib/format";
import { MemberCardConcept } from "@/components/MemberCard";

export const metadata: Metadata = { title: "Account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Account({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/account");
  const v = verificationState(user);
  const kycLabel = { not_started: "Not started", submitted: "In review", approved: "Approved", rejected: "Not approved" }[user.kyc_status];
  const items = [
    { label: "Email", done: v.email, detail: user.email, href: "/verify?channel=email" },
    { label: "Phone", done: v.phone, detail: user.phone ?? "", href: "/verify?channel=phone" },
    { label: "Driver's license (to list a jet)", done: user.kyc_status === "approved", pending: user.kyc_status === "submitted", detail: kycLabel, href: "/verify/identity" },
  ];
  return (
    <div className="wrap max-w-3xl py-8 lg:py-12">
      <h1 className="h1">{displayName(user)}</h1>
      <p className="muted mt-1">{user.account_type === "business" ? `${user.company_name ?? "Business"} account` : "Individual account"} · Member since {dateShort(user.created_at)}</p>
      {sp.verified && <div className="mt-5"><Notice tone="ok">Thanks. Your license is in review. You can list an aircraft once it is approved.</Notice></div>}

      <section className="card mt-6 grid gap-5 p-6 sm:grid-cols-[1fr_minmax(0,320px)] sm:items-center">
        <div>
          <p className="label-caps">Membership</p>
          <h2 className="h3 mt-1.5">The EXJET card</h2>
          <p className="muted mt-1.5 text-[14px] leading-relaxed">A study of how a member card could look. Benefits, issuer and terms are not set, and nothing here is an offer.</p>
          <Link href="/membership" className="btn-secondary btn-sm mt-4">Membership</Link>
        </div>
        <MemberCardConcept name={displayName(user)} />
      </section>

      <div className="mt-6"><ApprovalCard approval={v.approval} codesDone={v.email && v.phone} /></div>

      <section className="card mt-6 p-6">
        <h2 className="h3">Verification</h2>
        <ul className="mt-4 divide-y divide-platinum">
          {items.map((i) => (
            <li key={i.label} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3">
                {i.done ? <Check size={16} className="text-ok" /> : i.pending ? <Clock size={16} className="text-warn" /> : <Circle size={16} className="text-palladium" />}
                <div><p className="font-medium">{i.label}</p><p className="muted text-[13px]">{i.detail}</p></div>
              </div>
              {!i.done && !i.pending && <Link href={i.href} className="btn-secondary btn-sm">Verify</Link>}
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="h3">Profile</h2>
        <p className="muted mt-1 mb-4 text-[14px]">Your legal name and date of birth come from your license. Message the desk to correct them.</p>
        <ProfileForm company={user.company_name ?? ""} marketing={user.marketing_opt_in} business={user.account_type === "business"} />
      </section>

      <section className="card mt-6 p-6">
        <h2 className="h3">Security</h2>
        <div className="mt-4"><PasswordForm /></div>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="h3">Privacy and legal</h2>
        <ul className="mt-3 space-y-2 text-[14px]">
          <li>Terms accepted {dateShort(user.terms_accepted_at)} · <Link href="/legal/terms" className="underline">Terms of Service</Link></li>
          <li><Link href="/legal/privacy" className="underline">Privacy Policy</Link> · <Link href="/legal/privacy#your-choices" className="underline">Your privacy choices</Link></li>
          <li>Text messages: reply STOP to any EXJET text to opt out.</li>
        </ul>
        <div className="mt-6 border-t border-platinum pt-6"><DeleteForm /></div>
      </section>

      <form action="/logout" method="post" className="mt-8">
        <button className="btn-secondary w-full sm:w-auto">Sign out</button>
      </form>
    </div>
  );
}
