"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Photo } from "./Photo";

export function PhotoSlider({ photos, alt, labels = ["Exterior", "Cabin", "Cabin", "Floor plan"] }: { photos: string[]; alt: string; labels?: string[] }) {
  const slides: (string | null)[] = photos.length ? photos : [null, null, null];
  const [i, setI] = useState(0);
  const go = (d: number) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); setI((i + d + slides.length) % slides.length); };
  return (
    <div className="group relative overflow-hidden">
      <div className="flex transition-transform duration-300" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, j) => (
          <div key={j} className="w-full shrink-0"><Photo src={s} alt={`${alt}, photo ${j + 1}`} label={photos.length ? undefined : labels[j] ?? "Photo"} /></div>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={go(-1)} className="absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition sm:opacity-0 group-hover:opacity-100"><ChevronLeft size={16} /></button>
          <button type="button" aria-label="Next photo" onClick={go(1)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition sm:opacity-0 group-hover:opacity-100"><ChevronRight size={16} /></button>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {slides.map((_, j) => <span key={j} className={`h-1.5 w-1.5 rounded-full ${j === i ? "bg-white" : "bg-white/50"}`} />)}
          </div>
        </>
      )}
    </div>
  );
}
