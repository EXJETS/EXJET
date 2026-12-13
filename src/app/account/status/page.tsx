import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser, verificationState, displayName } from "@/lib/session";
import { ApprovalCard } from "@/components/auth/ApprovalCard";

export const metadata: Metadata = { title: "Account status", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountStatus({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/account/status");
  const v = verificationState(user);
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
  if (v.canRequest && sp.next) redirect(next);
  return (
    <div className="wrap max-w-md py-10 lg:py-16">
      <p className="eyebrow">Welcome, {user.first_name ?? displayName(user)}</p>
      <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.04em]">{v.approved ? "You are all set" : v.approval === "declined" ? "Account status" : "Thanks for joining EXJET"}</h1>
      <div className="mt-6"><ApprovalCard approval={v.approval} codesDone={v.email && v.phone} /></div>
      <div className="mt-6 grid gap-2">
        {v.canRequest ? <Link href="/book" className="btn-primary btn-lg w-full">Request a jet</Link> : <Link href={next === "/account/status" ? "/" : next} className="btn-primary btn-lg w-full">Keep exploring</Link>}
        <Link href="/inbox" className="btn-secondary w-full">Message the EXJET desk</Link>
      </div>
      <p className="mt-6 text-center text-[13px] text-graphite">Staging build. No approval email is sent; operations approve accounts in the staff workspace.</p>
    </div>
  );
}
