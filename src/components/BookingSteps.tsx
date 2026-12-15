// The charter journey, laid out like an airline booking: search, select, request,
// quote, passengers and payment, confirmation. This is the only progress control on a
// booking screen. Phones show "Step 3 of 6", the step name and a thin bar; desktop shows
// the six steps in a row. `sub` names the screen inside a step (Review, Agreement).
export const JOURNEY = ["Search", "Select aircraft", "Request", "Quote", "Passengers & pay", "Confirmed"] as const;
export type JourneyStep = 1 | 2 | 3 | 4 | 5 | 6;

export function BookingSteps({ at, sub, fraction = 0, dark = false }: { at: JourneyStep; sub?: string; fraction?: number; dark?: boolean }) {
  const f = Math.max(0, Math.min(1, fraction));
  const pct = at === JOURNEY.length ? 100 : ((at - 1 + 0.5 + f * 0.5) / JOURNEY.length) * 100;
  return (
    <div className="min-w-0 flex-1">
      <div className="lg:hidden">
        <p className={`text-[11px] font-medium uppercase tracking-[0.16em] ${dark ? "text-white/60" : "text-graphite"}`}>Step {at} of {JOURNEY.length}</p>
        <p className={`mt-1 truncate text-[15px] font-medium ${dark ? "text-white" : "text-ink"}`}>{JOURNEY[at - 1]}{sub ? <span className={dark ? "text-white/60" : "text-graphite"}> · {sub}</span> : null}</p>
        <div className={`mt-2 h-0.5 ${dark ? "bg-white/15" : "bg-line"}`} aria-hidden><div className={`h-full transition-all ${dark ? "bg-white" : "bg-navy"}`} style={{ width: `${pct}%` }} /></div>
      </div>
      <ol aria-label="Booking steps" className={`hidden items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] lg:flex ${dark ? "text-white/50" : "text-graphite"}`}>
        {JOURNEY.map((s, i) => {
          const n = i + 1;
          const on = n === at;
          const done = n < at;
          return (
            <li key={s} className="flex min-w-0 items-center gap-3" aria-current={on ? "step" : undefined}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] tracking-normal ${on ? (dark ? "bg-white text-ink" : "bg-navy text-white") : done ? (dark ? "bg-white/20 text-white" : "bg-mist text-ink") : (dark ? "border border-white/25" : "border border-rule")}`}>{n}</span>
              <span className={`whitespace-nowrap ${on ? (dark ? "text-white" : "text-ink") : `hidden xl:inline ${done ? (dark ? "text-white/70" : "text-ink/70") : ""}`}`}>{s}{on && sub ? <span className={dark ? "text-white/60" : "text-graphite"}> · {sub}</span> : null}</span>
              {n < JOURNEY.length && <span className={`h-px w-4 xl:w-6 ${dark ? "bg-white/25" : "bg-rule"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
