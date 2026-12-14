// Shown while a dynamic page loads: a thin bar under the top bar and a
// skeleton in the page's own grid, so nothing jumps when content arrives.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="h-0.5 w-full overflow-hidden bg-platinum"><div className="h-full w-1/3 animate-[load-bar_1.1s_ease-in-out_infinite] bg-navy" /></div>
      <div className="bg-navy">
        <div className="wrap py-10 lg:py-16">
          <div className="h-2.5 w-24 bg-white/15" />
          <div className="mt-6 h-px w-10 bg-silver/60" />
          <div className="mt-6 h-7 w-2/3 max-w-md bg-white/15" />
          <div className="mt-3 h-4 w-1/2 max-w-xs bg-white/10" />
        </div>
      </div>
      <div className="wrap grid gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border border-platinum">
            <div className="aspect-[16/10] animate-pulse bg-mist" />
            <div className="space-y-3 p-4"><div className="h-2.5 w-20 bg-platinum" /><div className="h-4 w-3/4 bg-platinum" /><div className="h-3 w-1/2 bg-mist" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
