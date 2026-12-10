import { ShieldCheck } from "lucide-react";

export function SampleBadge() {
  return <span className="pill bg-white/95 text-charcoal ring-1 ring-silver" title="Placeholder data until the real database is imported">Sample</span>;
}

export function SafetyBadge({ tier }: { tier?: string | null }) {
  if (!tier) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-charcoal">
      <ShieldCheck size={15} /> {tier === "Not rated" ? "Not rated" : `Rated ${tier}`}
    </span>
  );
}

const TONES: Record<string, string> = {
  ok: "bg-[#e7f3ec] text-ok", warn: "bg-[#fbf1dc] text-warn", bad: "bg-[#f8e6e5] text-bad", neutral: "bg-mist text-charcoal", dark: "bg-ink text-white",
};
export function StatusPill({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={`pill ${TONES[tone]}`}>{children}</span>;
}
