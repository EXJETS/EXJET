import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { IdentityForm } from "@/components/auth/Forms";
import { requireUser, verificationState } from "@/lib/session";
import { Steps } from "@/components/auth/Steps";

export const metadata: Metadata = { title: "Verify your identity", robots: { index: false } };
export const dynamic = "force-dynamic";

function isoDate(d: unknown) {
  if (!d) return "";
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

export default async function Identity({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/verify/identity");
  const v = verificationState(user);
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/account";
  if (!v.email) redirect(`/verify?channel=email&next=${encodeURIComponent(next)}`);
  if (!v.phone) redirect(`/verify?channel=phone&next=${encodeURIComponent(next)}`);
  if (v.kyc) redirect(next);
  return (
    <div className="wrap max-w-xl py-12 lg:py-16">
      <Steps at={2} withIdentity />
      <h1 className="text-[28px] font-semibold tracking-[-0.04em]">Verify your identity</h1>
      <p className="muted mt-1 mb-6">Add your driver's license. It is required to list an aircraft for sale.</p>
      {user.kyc_status === "rejected" && <p className="mb-4 rounded-xl bg-[#f8e6e5] px-4 py-3 text-[14px] text-bad">Your last submission was not approved{user.kyc_note ? `: ${user.kyc_note}` : ""}. Please try again.</p>}
      <IdentityForm next={next} defaults={{ first: user.first_name ?? "", middle: user.middle_name ?? "", last: user.last_name ?? "", dob: isoDate(user.date_of_birth) }} />
    </div>
  );
}
