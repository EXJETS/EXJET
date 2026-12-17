import { fitPhoto } from "@/lib/service-visuals";

// Every photo card on the site: the whole aircraft stays inside the card. Where a crop would
// cut the aircraft, the photo is shown whole and a soft, blurred copy of itself fills the
// card behind it, so there are no empty bands. The parent must be a sized, relative box.
export function FitImg({ src, alt, frame, className = "", loading, eager }: { src: string; alt: string; frame: number; className?: string; loading?: "lazy" | "eager"; eager?: boolean }) {
  const f = fitPhoto(src, frame);
  if (f.fit === "cover") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={f.src} alt={alt} loading={loading} fetchPriority={eager ? "high" : undefined} className={`h-full w-full object-cover ${className}`} style={{ objectPosition: f.position }} />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.src} alt="" aria-hidden loading={loading} className="absolute inset-0 h-full w-full scale-110 object-cover opacity-90 blur-2xl" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.src} alt={alt} loading={loading} fetchPriority={eager ? "high" : undefined} className={`relative h-full w-full object-contain ${className}`} />
    </>
  );
}
