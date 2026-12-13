/** "Global Access, On-Demand.™" with the mark set small, since Urbanist draws ™ at cap height. */
export function Slogan({ className = "" }: { className?: string }) {
  return <span className={className}>Global Access, On-Demand.<sup className="ml-[0.1em] align-super text-[0.55em] tracking-normal">™</sup></span>;
}
