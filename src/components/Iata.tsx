import { ArrowRight } from "@/components/icons";

// Airport codes: yellow pill, navy text. Yellow is kept for departure and arrival.
export function Iata({ code, className = "" }: { code: string | null | undefined; className?: string }) {
  return <span className={`iata ${className}`}>{(code || "----").toUpperCase()}</span>;
}

export function RoutePair({ from, to, className = "" }: { from: string | null | undefined; to: string | null | undefined; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Iata code={from} /><ArrowRight size={13} className="text-palladium" aria-hidden /><Iata code={to} />
    </span>
  );
}
