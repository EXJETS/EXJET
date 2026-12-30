// The charter journey, laid out like an airline booking: search, select, request,
// quote, passengers and payment, confirmation. This is the only progress control on a
// booking screen. Phones show "Step 3 of 6", the step name and a thin bar; desktop shows
// the six steps in a row. `sub` names the screen inside a step (Review, Agreement).
export const JOURNEY = ["Search", "Select aircraft", "Request", "Quote", "Passengers & pay", "Confirmed"] as const;
export type JourneyStep = 1 | 2 | 3 | 4 | 5 | 6;

export function BookingSteps({ at, sub, dark = false }: { at: JourneyStep; sub?: string; fraction?: number; dark?: boolean }) {
  return (
    <div className="min-w-0 flex-1">
      {/* Wireframe v3 (phone): the step number large, its name beside it, and a six part bar. */}
      <div className="lg:hidden">
        <div className="flex items-end gap-3">
          <span className={`font-display text-[26px] leading-none ${dark ? "text-white" : "text-navy"}`}>{String(at).padStart(2, "0")}</span>
          <div className="min-w-0 pb-0.5">
            <p className={`text-[10px] font-medium uppercase tracking-[0.2em] ${dark ? "text-white/60" : "text-graphite"}`}>Step {at} of {JOURNEY.length}</p>
            <p className={`mt-1 truncate text-[15px] font-medium ${dark ? "text-white" : "text-ink"}`}>{JOURNEY[at - 1]}{sub ? <span className={dark ? "text-white/60" : "text-graphite"}> · {sub}</span> : null}</p>
          </div>
        </div>
        <div className={`xseg mt-3 ${dark ? "xseg-dark" : ""}`} aria-hidden>
          {JOURNEY.map((s, i) => <i key={s} className={i < at ? "on" : ""} />)}
        </div>
      </div>
      <ol aria-label="Booking steps" className={`hidden items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] lg:flex ${dark ? "text-white/50" : "text-graphite"}`}>
        {JOURNEY.map((s, i) => {
          const n = i + 1;
          const on = n === at;
          const done = n < at;
          return (
            <li key={s} className="flex min-w-0 items-center gap-3" aria-current={on ? "step" : undefined}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center font-display text-[10px] tracking-normal ${on ? (dark ? "bg-white text-ink" : "bg-navy text-white") : done ? (dark ? "bg-white/20 text-white" : "bg-mist text-ink") : (dark ? "border border-white/25" : "border border-rule")}`}>{n}</span>
              <span className={`whitespace-nowrap ${on ? (dark ? "text-white" : "text-ink") : `hidden xl:inline ${done ? (dark ? "text-white/70" : "text-ink/70") : ""}`}`}>{s}{on && sub ? <span className={dark ? "text-white/60" : "text-graphite"}> · {sub}</span> : null}</span>
              {n < JOURNEY.length && <span className={`h-px w-4 xl:w-6 ${dark ? "bg-white/25" : "bg-rule"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
