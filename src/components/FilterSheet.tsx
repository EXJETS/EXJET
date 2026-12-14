"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SlidersHorizontal, X, Check } from "@/components/icons";

export type FilterGroup = { title: string; items: { href: string; label: string; on: boolean }[] };

// Phones: one "Filters" button that opens a bottom sheet with every group.
// Desktop renders the chip rows inline instead (see the fleet page).
export function FilterSheet({ groups, count, clearHref }: { groups: FilterGroup[]; count: number; clearHref: string }) {
  const [open, setOpen] = useState(false);
  const active = groups.reduce((n, g) => n + g.items.filter((i) => i.on && i.href !== clearHref).length, 0);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-secondary btn-sm">
        <SlidersHorizontal size={16} /> Filters{active ? <span className="code grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] text-white">{active}</span> : null}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-ink/40" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()} className="sheet-enter flex max-h-[85dvh] flex-col rounded-t-2xl bg-white">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-platinum px-4">
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-platinum"><X size={16} /></button>
              <p className="text-[16px] font-semibold">Filters</p>
              <Link href={clearHref} onClick={() => setOpen(false)} className="text-[14px] font-medium underline underline-offset-4">Clear</Link>
            </div>
            <div className="min-h-0 flex-1 divide-y divide-platinum overflow-y-auto px-4">
              {groups.map((g) => (
                <section key={g.title} className="py-4">
                  <p className="mb-3 text-[15px] font-semibold">{g.title}</p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((it) => (
                      <Link key={it.label} href={it.href} onClick={() => setOpen(false)} className={`chip h-9! ${it.on ? "chip-on" : ""}`}>{it.on && <Check size={13} />}{it.label}</Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <div className="pb-safe border-t border-platinum px-4 py-3">
              <button type="button" onClick={() => setOpen(false)} className="btn-primary btn-lg w-full">Show {count} aircraft</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
