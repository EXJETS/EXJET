import type { Metadata } from "next";
import { safeNext } from "@/lib/safe-next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/Forms";
import { currentUser } from "@/lib/session";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/account" } = await searchParams;
  const safe = safeNext(next, "/account");
  if (await currentUser()) redirect(safe);
  return (
    <AuthShell eyebrow="Member sign in" title="Welcome back" intro="Request aircraft, compare quotes and manage trips.">
      <LoginForm next={safe} />
    </AuthShell>
  );
}
