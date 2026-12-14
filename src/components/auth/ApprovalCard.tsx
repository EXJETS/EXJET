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
        <ol className="mt-5 grid grid-cols-3 gap-3 text-[11px] font-medium uppercase tracking-[0.14em]">
          {[["Sign up", true], ["Codes", codesDone], ["Approved", codesDone && approval === "approved"]].map(([l, done], i) => {
            const waiting = !done && i === 2 && approval === "pending" && codesDone;
            return (
              <li key={String(l)} className={`border-t-2 pt-2 ${done ? "border-navy text-navy" : waiting ? "border-warn text-warn" : "border-platinum text-graphite"}`}>
                <span className="tabular-nums">0{i + 1}</span> <span className="ml-1">{String(l)}</span>
              </li>
            );
          })}
        </ol>
      )}
      {!codesDone && <Link href="/verify?channel=email" className="btn-primary mt-4 w-full">Confirm codes</Link>}
    </section>
  );
}
