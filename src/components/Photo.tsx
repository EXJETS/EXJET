import { JetArt } from "@/components/JetArt";

// Photo slot. Shows the real photo when one exists; otherwise a navy
// line drawing at the exact card ratio, marked "Photos on request".
export function Photo({ src, alt, label, className = "", ratio = "aspect-[4/3]" }: { src?: string | null; alt: string; label?: string; className?: string; ratio?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" className={`${ratio} w-full object-cover ${className}`} />;
  }
  return (
    <div role="img" aria-label={alt} className={`${ratio} relative w-full overflow-hidden bg-[linear-gradient(160deg,#0a1f44_0%,#13306a_100%)] ${className}`}>
      <div className="absolute inset-0 grid place-items-center px-6 pb-4"><JetArt dark className="h-full w-full max-w-[420px] opacity-90" label={alt} /></div>
      <span className="absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-[0.12em] text-white/70">{label ? `${label} · photos on request` : "Photos on request"}</span>
    </div>
  );
}
