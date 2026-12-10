import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/Forms";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/account" } = await searchParams;
  const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (await currentUser()) redirect(safe);
  return (
    <div className="wrap max-w-md py-12 md:py-16">
      <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Welcome back</h1>
      <p className="muted mt-1 mb-6">Sign in to request jets, compare quotes and manage trips.</p>
      <LoginForm next={safe} />
    </div>
  );
}
