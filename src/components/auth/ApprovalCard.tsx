import Link from "next/link";
import { Check, Clock, X } from "@/components/icons";

type Props = { approval: "pending" | "approved" | "declined"; codesDone: boolean; compact?: boolean };

/** The one place that tells a traveler where their EXJET account stands. */
export function ApprovalCard({ approval, codesDone, compact }: Props) {
  const s = !codesDone
    ? { icon: <Clock size={18} aria-hidden />, tone: "bg-mist text-charcoal", title: "Finish signing up", body: "Confirm the codes we sent to your email and phone. EXJET reviews your account right after." }
    : approval === "approved"
      ? { icon: <Check size={18} aria-hidden />, tone: "bg-[#e8f4ee] text-ok", title: "Account approved", body: "You can request any jet. Operators reply with quotes, and you pick the one you want." }
      : approval === "declined"
        ? { icon: <X size={18} aria-hidden />, tone: "bg-[#fbeceb] text-bad", title: "Account not approved", body: "This account can browse but cannot send requests. Message the EXJET desk if you think this is a mistake." }
        : { icon: <Clock size={18} aria-hidden />, tone: "bg-[#fbf3e3] text-warn", title: "Under review", body: "EXJET reviews every new account before it can send trip requests. You can browse and save trips while you wait." };
  return (
    <section className={`card ${compact ? "p-4" : "p-5"}`} aria-live="polite">
      <div className="flex items-start gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${s.tone}`}>{s.icon}</span>
        <div className="min-w-0">
          <p className="font-semibold">{s.title}</p>
          <p className="mt-0.5 text-[14px] leading-snug text-graphite">{s.body}</p>
        </div>
      </div>
      {!compact && (
        <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px]">
          {[["Sign up", true], ["Codes", codesDone], ["Approved", codesDone && approval === "approved"]].map(([l, done], i) => (
            <li key={String(l)} className={`rounded-lg px-2 py-2 ${done ? "bg-navy text-white" : i === 2 && approval === "pending" && codesDone ? "bg-[#fbf3e3] text-warn" : "bg-mist text-graphite"}`}>{String(l)}</li>
          ))}
        </ol>
      )}
      {!codesDone && <Link href="/verify?channel=email" className="btn-primary mt-4 w-full">Confirm codes</Link>}
    </section>
  );
}
