import type { Metadata } from "next";
import Link from "next/link";
import { Check, Circle, Clock } from "@/components/icons";
import { requireUser, verificationState, displayName } from "@/lib/session";
import { Notice } from "@/components/Section";
import { ApprovalCard } from "@/components/auth/ApprovalCard";
import { ProfileForm, PasswordForm, DeleteForm } from "@/components/auth/AccountForms";
import { XHead } from "@/components/x/page";
import { dateShort } from "@/lib/format";

export const metadata: Metadata = { title: "Account", robots: { index: false } };
export const dynamic = "force-dynamic";

// Dec 25 2026: account page moved to the new design (plain head, settings rail on desktop, hairline panels).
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
  const done = items.filter((i) => i.done).length;
  return (
    <>
      <XHead cap="Account" title={displayName(user)}
        intro={`${user.account_type === "business" ? `${user.company_name ?? "Business"} account` : "Individual account"} · Member since ${dateShort(user.created_at)}`}
        actions={<><Link href="/trips" className="e-btn">My trips</Link><Link href="/book" className="e-btn e-ol">Book a jet</Link></>} />
      <div className="e-wrap e-acct">
        <nav aria-label="Account sections" className="e-acnav">
          <a href="#verification">Verification <span>{done} of {items.length}</span></a>
          <a href="#profile">Profile</a>
          <a href="#security">Security</a>
          <a href="#privacy">Privacy and legal</a>
        </nav>
        <div className="e-acmain">
          {sp.verified && <Notice tone="ok">Thanks. Your license is in review. You can list an aircraft once it is approved.</Notice>}

          {/* Membership card section is kept in MemberCard.tsx and returns when Membership is shown again. */}

          <ApprovalCard approval={v.approval} codesDone={v.email && v.phone} />

          <section id="verification" className="e-panel">
            <h2>Verification</h2>
            <p className="e-sub">{done} of {items.length} done. Email and phone codes are needed to send requests.</p>
            <ul className="e-vlist">
              {items.map((i) => (
                <li key={i.label}>
                  <span className={`e-vic${i.done ? " e-ok" : i.pending ? " e-wait" : ""}`}>{i.done ? <Check size={14} aria-hidden /> : i.pending ? <Clock size={14} aria-hidden /> : <Circle size={14} aria-hidden />}</span>
                  <div><p>{i.label}</p><small>{i.detail}</small></div>
                  {!i.done && !i.pending && <Link href={i.href} className="e-btn e-ol e-sm">Verify</Link>}
                </li>
              ))}
            </ul>
          </section>

          <section id="profile" className="e-panel">
            <h2>Profile</h2>
            <p className="e-sub">Your legal name and date of birth come from your license. Message the desk to correct them.</p>
            <ProfileForm company={user.company_name ?? ""} marketing={user.marketing_opt_in} business={user.account_type === "business"} />
          </section>

          <section id="security" className="e-panel">
            <h2>Security</h2>
            <PasswordForm />
          </section>

          <section id="privacy" className="e-panel">
            <h2>Privacy and legal</h2>
            <ul className="e-plist">
              <li>Terms accepted {dateShort(user.terms_accepted_at)} · <Link href="/legal/terms">Terms of Service</Link></li>
              <li><Link href="/legal/privacy">Privacy Policy</Link> · <Link href="/legal/privacy#your-choices">Your privacy choices</Link></li>
              <li>Text messages: reply STOP to any EXJET text to opt out.</li>
            </ul>
            <div className="e-pdel"><DeleteForm /></div>
          </section>

          <form action="/logout" method="post">
            <button className="e-btn e-ol">Sign out</button>
          </form>
        </div>
      </div>
    </>
  );
}
