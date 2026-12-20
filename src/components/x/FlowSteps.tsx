// The four charter steps from the website wireframe (Dec 20 2026): Search, Category,
// Passengers, RFQ submitted. The same navy step bar the request screens use.
export const FLOW = ["Search", "Category", "Passengers", "RFQ submitted"] as const;

export function FlowSteps({ at, done = false }: { at: number; done?: boolean }) {
  return (
    <div className="x-prog x-progb x-flowst">
      <div className="x-wrap" role="list" aria-label="Charter request steps">
        {FLOW.map((s, k) => (
          <span key={s} role="listitem" className={k < at || (done && k === at) ? "x-done" : k === at ? "x-on" : undefined} aria-current={k === at ? "step" : undefined}>
            <b>{k < at || (done && k === at) ? "✓" : k + 1}</b><i className="x-t">{s}</i>
          </span>
        ))}
      </div>
    </div>
  );
}
