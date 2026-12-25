"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SlidersHorizontal, X, Check } from "@/components/icons";

export type FilterGroup = { title: string; items: { href: string; label: string; on: boolean }[] };

// One "Filters" button for everything beyond class: a bottom sheet on phones and a
// centered panel on larger screens, so the results page keeps a single filter row.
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
        <SlidersHorizontal size={16} /> Filters{active ? <span className="code grid h-5 min-w-5 place-items-center rounded-sm bg-ink px-1 text-[11px] text-white">{active}</span> : null}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-ink/40 sm:items-center sm:justify-center sm:p-6" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()} className="sheet-enter flex max-h-[85dvh] w-full flex-col rounded-t-2xl bg-white sm:max-w-xl sm:rounded-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-line"><X size={16} /></button>
              <p className="text-[16px] font-semibold">Filters</p>
              <Link href={clearHref} onClick={() => setOpen(false)} className="inline-flex h-11 items-center px-2 text-[15px] font-medium text-ink">Clear</Link>
            </div>
            <div className="min-h-0 flex-1 divide-y divide-line overflow-y-auto px-4">
              {groups.map((g) => (
                <section key={g.title} className="py-5">
                  <p className="mb-3 text-[15px] font-semibold">{g.title}</p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((it) => (
                      <Link key={it.label} href={it.href} onClick={() => setOpen(false)} className={`chip ${it.on ? "chip-on" : ""}`}>{it.on && <Check size={13} />}{it.label}</Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <div className="pb-safe border-t border-line px-4 py-3">
              <button type="button" onClick={() => setOpen(false)} className="btn-primary btn-lg w-full">Show {count} aircraft</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
