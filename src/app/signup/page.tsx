import type { Metadata } from "next";
import { safeNext } from "@/lib/safe-next";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/auth/Forms";
import { currentUser } from "@/lib/session";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/account" } = await searchParams;
  const safe = safeNext(next, "/account");
  if (await currentUser()) redirect(safe);
  return (
    <AuthShell eyebrow="Membership application" title="Create your account" intro="About two minutes. Verified members can request any aircraft on EXJET."
      aside={
        <aside className="mt-10 border-t border-ink pt-6">
          <p className="eyebrow">Why we verify</p>
          <ol className="mt-4 space-y-3 text-[14px] leading-relaxed text-graphite">
            <li><b className="font-medium text-ink">Email code.</b> Confirms we can reach you.</li>
            <li><b className="font-medium text-ink">Phone code.</b> For day of travel updates.</li>
            <li><b className="font-medium text-ink">Driver&apos;s license.</b> Operators must know who is flying, and US rules require us to know our customers.</li>
          </ol>
        </aside>
      }>
      <SignupForm next={safe} />
    </AuthShell>
  );
}
