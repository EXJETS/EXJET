import { JetArt } from "@/components/JetArt";
import { FitImg } from "@/components/FitImg";
import { fitPhoto, ratioOf } from "@/lib/service-visuals";
import type { CategorySlug } from "@/lib/catalog";

// Photo slot. Shows the real photo when one exists; otherwise the aircraft type's own side
// drawing on a light neutral well, sized by its class, marked "Photos on request".
export function Photo({ src, alt, label, category, className = "", ratio = "aspect-[4/3]" }: { src?: string | null; alt: string; label?: string; category?: CategorySlug; className?: string; ratio?: string }) {
  if (src) {
    const f = fitPhoto(src, ratioOf(ratio));
    // eslint-disable-next-line @next/next/no-img-element
    if (f.fit === "cover") return <img src={f.src} alt={alt} loading="lazy" className={`${ratio} w-full object-cover ${className}`} style={{ objectPosition: f.position }} />;
    return <div className={`${ratio} relative w-full overflow-hidden bg-night ${className}`}><FitImg src={src} alt={alt} loading="lazy" frame={ratioOf(ratio)} /></div>;
  }
  return (
    <div role="img" aria-label={alt} className={`${ratio} relative w-full overflow-hidden rounded-xl bg-mist ${className}`}>
      <div className="absolute inset-0 grid place-items-center px-6 pb-4"><JetArt category={category} type={alt} className="h-full w-full max-w-[460px]" label={alt} /></div>
      <span className="absolute bottom-3 left-4 text-[12px] text-graphite">{label ? `${label} · photos on request` : "Photos on request"}</span>
    </div>
  );
}
