"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { CategorySlug } from "@/lib/catalog";
import { Photo } from "./Photo";
import { JetArt } from "./JetArt";

/** Swipe on touch screens (scroll snap), arrow buttons on hover for mouse users. */
export function PhotoSlider({ photos, alt, category, labels = ["Exterior", "Cabin", "Cabin", "Floor plan"] }: { photos: string[]; alt: string; category?: CategorySlug; labels?: string[] }) {
  const slides: (string | null)[] = photos.length ? photos : [null, null, null];
  const [i, setI] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const goTo = (n: number) => {
    const el = track.current;
    if (!el) return;
    const next = (n + slides.length) % slides.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setI(next);
  };
  const go = (d: number) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); goTo(i + d); };
  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== i) setI(n);
  };
  return (
    <div className="group/slider relative overflow-hidden">
      <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {slides.map((s, j) => (
          <div key={j} className="w-full shrink-0 snap-start snap-always">
            {s || !category || j > 0
              ? <Photo src={s} alt={`${alt}, photo ${j + 1}`} label={photos.length ? undefined : labels[j] ?? "Photo"} />
              : <JetArt category={category} className="aspect-[4/3]" label="Exterior" />}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={go(-1)} className="absolute left-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-md border border-platinum bg-white/95 opacity-0 transition group-hover/slider:opacity-100 lg:grid"><ChevronLeft size={14} /></button>
          <button type="button" aria-label="Next photo" onClick={go(1)} className="absolute right-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-md border border-platinum bg-white/95 opacity-0 transition group-hover/slider:opacity-100 lg:grid"><ChevronRight size={14} /></button>
          <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {slides.map((_, j) => <span key={j} className={`h-1 rounded-full transition-all ${j === i ? "w-4 bg-white" : "w-1 bg-white/60"}`} />)}
          </div>
        </>
      )}
    </div>
  );
}
