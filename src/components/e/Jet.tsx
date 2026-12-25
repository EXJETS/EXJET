import { cardPhoto } from "@/lib/service-visuals";
import { FitImg } from "@/components/FitImg";

// One jet photo frame for the whole site (Dec 25 2026, EXJET: "the jets must fit in the photo card
// even the g700 all of it must show for mobile and desktop"). Always 16:10, always the card crop, so
// the whole aircraft shows on every screen. No text or gradient is laid over it.
export function Jet({ src, alt, eager = false, round = true, className = "" }: { src: string; alt: string; eager?: boolean; round?: boolean; className?: string }) {
  const c = cardPhoto(src);
  return (
    <div className={`e-jet${round ? "" : " e-sq"}${className ? ` ${className}` : ""}`}>
      {c
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={c.src} srcSet={c.srcSet} sizes="(min-width:960px) 50vw, 100vw" alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
        : <FitImg src={src} alt={alt} frame={16 / 10} loading={eager ? "eager" : "lazy"} eager={eager} />}
    </div>
  );
}
