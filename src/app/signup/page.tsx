import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "@/components/icons";
import { SignupForm } from "@/components/auth/Forms";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/account" } = await searchParams;
  const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (await currentUser()) redirect(safe);
  return (
    <div className="wrap grid max-w-5xl gap-10 py-12 lg:grid-cols-[1fr_320px] lg:py-16">
      <div>
        <h1 className="text-[23px] font-display tracking-[0.01em]">Create your account</h1>
        <p className="muted mt-1 mb-6">Takes about two minutes. Verified accounts can request any jet on EXJET.</p>
        <SignupForm next={safe} />
      </div>
      <aside className="card h-fit p-6">
        <ShieldCheck size={16} />
        <h2 className="h3 mt-3">Why we verify</h2>
        <ol className="muted mt-3 space-y-3 text-[14px] leading-relaxed">
          <li><b className="text-ink">1. Email code.</b> Confirms we can reach you.</li>
          <li><b className="text-ink">2. Phone code.</b> For day of travel updates.</li>
          <li><b className="text-ink">3. Driver's license.</b> Operators must know who is flying, and US rules require us to know our customers.</li>
        </ol>
      </aside>
    </div>
  );
}
