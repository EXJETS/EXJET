import { AuthShell } from "@/components/auth/AuthShell";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CodeForms } from "@/components/auth/Forms";
import { Steps } from "@/components/auth/Steps";
import { requireUser, verificationState } from "@/lib/session";

export const metadata: Metadata = { title: "Verify your account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Verify({ searchParams }: { searchParams: Promise<{ channel?: string; next?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/verify");
  const v = verificationState(user);
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/account";
  const channel = sp.channel === "phone" ? "phone" : "email";
  if ((channel === "email" && v.email) || (channel === "phone" && v.phone)) redirect(v.nextStep ? `${v.nextStep}${v.nextStep.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}` : next);
  return (
    <AuthShell eyebrow={channel === "email" ? "Step 1 of 3" : "Step 2 of 3"} title={channel === "email" ? "Verify your email" : "Verify your phone"} intro="Enter the 6 digit code we send you. Codes expire after 10 minutes.">
      <Steps at={channel === "email" ? 0 : 1} />
      <CodeForms channel={channel} next={next} destination={channel === "email" ? user.email : user.phone ? `the number ending ${user.phone.slice(-4)}` : "your phone"} />
    </AuthShell>
  );
}
