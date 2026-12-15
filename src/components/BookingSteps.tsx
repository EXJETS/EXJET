// The charter journey, laid out like an airline booking: search, select, request,
// quote, passengers and payment, confirmation. Shown on every booking screen so a
// member always sees where they are, as on an airline site.
export const JOURNEY = ["Search", "Select aircraft", "Request", "Quote", "Passengers & pay", "Confirmed"] as const;

export function BookingSteps({ at, dark = false }: { at: 1 | 2 | 3 | 4 | 5 | 6; dark?: boolean }) {
  return (
    <ol aria-label="Booking steps" className={`no-scrollbar flex items-center gap-2 overflow-x-auto text-[10px] font-medium uppercase tracking-[0.18em] sm:gap-3 ${dark ? "text-white/50" : "text-palladium"}`}>
      {JOURNEY.map((s, i) => {
        const n = i + 1;
        const on = n === at;
        const done = n < at;
        return (
          <li key={s} className="flex shrink-0 items-center gap-2 sm:gap-3" aria-current={on ? "step" : undefined}>
            <span className={`grid h-5 w-5 place-items-center text-[9px] tracking-normal ${on ? (dark ? "bg-white text-navy" : "bg-navy text-white") : done ? (dark ? "border border-white/50 text-white" : "border border-navy text-navy") : (dark ? "border border-white/25" : "border border-rule")}`}>{n}</span>
            <span className={`${on ? (dark ? "text-white" : "text-navy") : done ? (dark ? "text-white/70" : "text-navy/70") : ""} ${on ? "" : "hidden xl:inline"}`}>{s}</span>
            {n < JOURNEY.length && <span className={`h-px w-3 sm:w-6 ${dark ? "bg-white/25" : "bg-rule"}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
