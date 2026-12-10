import { ShieldCheck } from "lucide-react";

export function SampleBadge() {
  return <span className="pill bg-white/95 text-charcoal ring-1 ring-platinum" title="Placeholder data until the real database is imported">Sample</span>;
}

// Safety rating. On photos it sits top right as a white chip.
export function SafetyBadge({ tier, overlay = false }: { tier?: string | null; overlay?: boolean }) {
  if (!tier) return null;
  const text = tier === "Not rated" ? "Not rated" : tier;
  return (
    <span className={`inline-flex items-center gap-1 text-[12px] font-medium text-charcoal ${overlay ? "h-6 rounded-md bg-white/95 px-2 shadow-[0_1px_2px_rgba(0,0,0,.08)] ring-1 ring-platinum backdrop-blur" : ""}`}>
      <ShieldCheck size={13} /> {text}
    </span>
  );
}

const TONES: Record<string, string> = {
  ok: "bg-[#e7f3ec] text-ok", warn: "bg-[#fbf1dc] text-warn", bad: "bg-[#f8e6e5] text-bad", neutral: "bg-mist text-charcoal ring-1 ring-platinum", dark: "bg-ink text-white",
};
export function StatusPill({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={`pill ${TONES[tone]}`}>{children}</span>;
}
