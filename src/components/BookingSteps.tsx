// Where the member is in the charter booking: search, choose a tail, review, request.
const STEPS = ["Search", "Choose aircraft", "Review", "Request"];

export function BookingSteps({ at, dark = false }: { at: 1 | 2 | 3 | 4; dark?: boolean }) {
  return (
    <ol aria-label="Booking steps" className={`flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] sm:gap-3 ${dark ? "text-white/50" : "text-palladium"}`}>
      {STEPS.map((s, i) => {
        const n = i + 1;
        const on = n === at;
        const done = n < at;
        return (
          <li key={s} className="flex items-center gap-2 sm:gap-3" aria-current={on ? "step" : undefined}>
            <span className={`grid h-5 w-5 place-items-center font-semibold text-[9px] ${on ? (dark ? "bg-white text-navy" : "bg-navy text-white") : done ? (dark ? "border border-white/50 text-white" : "border border-navy text-navy") : (dark ? "border border-white/25" : "border border-silver")}`}>{n}</span>
            <span className={`${on ? (dark ? "text-white" : "text-ink") : ""} ${on ? "" : "hidden sm:inline"}`}>{s}</span>
            {n < STEPS.length && <span className={`h-px w-4 sm:w-8 ${dark ? "bg-white/25" : "bg-silver"}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
