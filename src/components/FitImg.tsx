import { CARD_RATIO, cardPhoto, fitPhoto } from "@/lib/service-visuals";

// Every photo card on the site: the whole aircraft stays inside the card. Where a crop would
// cut the aircraft, the photo is shown whole and a soft, blurred copy of itself fills the
// card behind it, so there are no empty bands. The parent must be a sized, relative box.
export function FitImg({ src, alt, frame, className = "", loading, eager }: { src: string; alt: string; frame: number; className?: string; loading?: "lazy" | "eager"; eager?: boolean }) {
  // A 16:10 frame takes the 16:10 card crop: the whole aircraft, no math at render time.
  const card = Math.abs(frame - CARD_RATIO) < 0.05 ? cardPhoto(src) : null;
  if (card) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={card.src} srcSet={card.srcSet} sizes="(min-width:960px) 40vw, 100vw" alt={alt} loading={loading} fetchPriority={eager ? "high" : undefined} className={`h-full w-full object-cover ${className}`} style={{ objectPosition: "50% 50%" }} />;
  }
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
