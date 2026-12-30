// The four charter steps from the website wireframe (Dec 20 2026): Search, Category,
// Passengers, RFQ submitted. The same white step bar the booking steps use.
export const FLOW = ["Search", "Category", "Passengers", "RFQ submitted"] as const;

export function FlowSteps({ at, done = false }: { at: number; done?: boolean }) {
  return (
    <div className="e-steps">
      <div className="e-wrap" role="list" aria-label="Charter request steps">
        {FLOW.map((s, k) => (
          <span key={s} role="listitem" className={k < at || (done && k === at) ? "e-done" : k === at ? "e-on" : undefined} aria-current={k === at ? "step" : undefined}>
            <b>{k < at || (done && k === at) ? "✓" : k + 1}</b><i>{s}</i>
          </span>
        ))}
      </div>
    </div>
  );
}
