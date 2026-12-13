// Staging banner shown on every marketplace screen.
export function StagingNote({ children }: { children?: React.ReactNode }) {
  return (
    <p role="note" className="rounded-lg border border-platinum bg-mist px-3 py-2 text-[12px] text-graphite">
      <span className="font-semibold text-charcoal">Staging.</span>{" "}
      {children ?? "Partners, aircraft and prices here are fictional test data. No real emails, texts or payments are sent."}
    </p>
  );
}
