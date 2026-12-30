/** "Global Access, On-Demand.™" with the mark set small, so it sits as a small superscript in Michroma and Inter alike. */
export function Slogan({ className = "" }: { className?: string }) {
  return <span className={className}>Global Access, <span className="whitespace-nowrap">On-Demand.<sup className="ml-[0.08em] align-[0.9em] text-[0.32em] tracking-normal">™</sup></span></span>;
}
