"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CategorySlug } from "@/lib/catalog";
import { Photo } from "./Photo";
import { JetArt } from "./JetArt";

export function PhotoSlider({ photos, alt, category, labels = ["Exterior", "Cabin", "Cabin", "Floor plan"] }: { photos: string[]; alt: string; category?: CategorySlug; labels?: string[] }) {
  const slides: (string | null)[] = photos.length ? photos : [null, null, null];
  const [i, setI] = useState(0);
  const go = (d: number) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); setI((i + d + slides.length) % slides.length); };
  return (
    <div className="group/slider relative overflow-hidden">
      <div className="flex transition-transform duration-300" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, j) => (
          <div key={j} className="w-full shrink-0">
            {s || !category || j > 0
              ? <Photo src={s} alt={`${alt}, photo ${j + 1}`} label={photos.length ? undefined : labels[j] ?? "Photo"} />
              : <JetArt category={category} className="aspect-[4/3]" label="Exterior" />}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={go(-1)} className="absolute left-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md border border-platinum bg-white/95 transition sm:opacity-0 group-hover/slider:opacity-100"><ChevronLeft size={14} /></button>
          <button type="button" aria-label="Next photo" onClick={go(1)} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md border border-platinum bg-white/95 transition sm:opacity-0 group-hover/slider:opacity-100"><ChevronRight size={14} /></button>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {slides.map((_, j) => <span key={j} className={`h-1 rounded-full transition-all ${j === i ? "w-4 bg-white" : "w-1 bg-white/60"}`} />)}
          </div>
        </>
      )}
    </div>
  );
}
