// Staging marker shown on every marketplace screen: one quiet line, never a box.
export function StagingNote({ children }: { children?: React.ReactNode }) {
  return (
    <p role="note" className="inline-flex max-w-full items-start gap-2 rounded-full bg-mist px-3 py-1.5 text-[12px] leading-snug text-graphite">
      <span aria-hidden className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
      <span><span className="font-semibold text-charcoal">Sandbox.</span>{" "}{children ?? "Fictional partners and prices. No real emails, texts or payments."}</span>
    </p>
  );
}
