import { JetProfile } from "@/components/icons/jet";

// Wireframe photo slot. Shows the real photo when one exists, otherwise a
// labeled placeholder at the exact card ratio so layouts stay true.
export function Photo({ src, alt, label, className = "", ratio = "aspect-[4/3]" }: { src?: string | null; alt: string; label?: string; className?: string; ratio?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" className={`${ratio} w-full object-cover ${className}`} />;
  }
  return (
    <div role="img" aria-label={alt} className={`${ratio} grid w-full place-items-center bg-mist ${className}`}>
      <div className="flex flex-col items-center gap-2 text-palladium">
        <JetProfile size={20} />
        <span className="font-mono text-[11px] uppercase tracking-[0.08em]">{label ?? "Photo"}</span>
      </div>
    </div>
  );
}
