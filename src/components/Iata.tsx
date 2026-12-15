// Airport codes. Brand style (default), from the empty leg post in the identity: the
// code in Michroma, a long hairline between the two ends. Status style keeps the
// yellow pill for departure and arrival on live flight status and trip tracking.
export function Iata({ code, className = "", tone = "brand" }: { code: string | null | undefined; className?: string; tone?: "brand" | "status" }) {
  const c = (code || "----").toUpperCase();
  if (tone === "status") return <span className={`iata ${className}`}>{c}</span>;
  return <span className={`code-wide text-[13px] text-current ${className}`}>{c}</span>;
}

export function RoutePair({ from, to, className = "", tone = "brand" }: { from: string | null | undefined; to: string | null | undefined; className?: string; tone?: "brand" | "status" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Iata code={from} tone={tone} /><span className={`h-px ${tone === "status" ? "w-4 bg-palladium" : "w-8 bg-current opacity-40"}`} aria-hidden /><Iata code={to} tone={tone} />
    </span>
  );
}

/** Route as on the empty leg post: large codes either side of a long rule, cities under them. */
export function RouteHero({ from, to, fromCity, toCity, size = "md", light = false }: {
  from: string; to: string; fromCity?: string; toCity?: string; size?: "md" | "lg"; light?: boolean;
}) {
  const t = size === "lg" ? "text-[24px] lg:text-[34px]" : "text-[19px] lg:text-[21px]";
  return (
    <div className={light ? "text-white" : "text-navy"}>
      <div className="flex items-center gap-3">
        <span className={`code-wide shrink-0 ${t}`}>{from.toUpperCase()}</span>
        <span className={`h-px flex-1 ${light ? "bg-white/40" : "bg-navy/30"}`} aria-hidden />
        <span className={`code-wide shrink-0 ${t}`}>{to.toUpperCase()}</span>
      </div>
      {(fromCity || toCity) && (
        <div className={`mt-1.5 flex justify-between gap-3 text-[12px] ${light ? "text-silver" : "text-palladium"}`}>
          <span className="truncate">{fromCity}</span><span className="truncate text-right">{toCity}</span>
        </div>
      )}
    </div>
  );
}
