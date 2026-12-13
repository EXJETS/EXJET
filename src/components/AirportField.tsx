"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Runway } from "@/components/icons/jet";
import { findAirport, searchAirports } from "@/lib/airports";

// Airport combobox. Accepts a known airport by code, city or name, or any
// 3 to 4 character code typed directly.
export function AirportField({ label, value, onChange, placeholder, icon, className = "" }: {
  label: string; value: string; onChange: (code: string) => void; placeholder: string; icon?: React.ReactNode; className?: string;
}) {
  const id = useId();
  const [q, setQ] = useState(() => display(value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setQ(display(value)); }, [value]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const list = searchAirports(q === display(value) ? "" : q, 6);

  function pick(code: string) { onChange(code); setQ(display(code)); setOpen(false); }
  function commit() {
    // Leaving the field after a pick keeps the pick. Without this, the first
    // airport in the default list replaced the chosen one on blur.
    if (value && q === display(value)) return setOpen(false);
    const raw = q.trim().toUpperCase();
    if (/^[A-Z0-9]{3,4}$/.test(raw)) return pick(findAirport(raw)?.code ?? raw);
    if (list[0] && q.trim()) return pick(list[0].code);
    if (!q.trim()) onChange("");
    setOpen(false);
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <label htmlFor={id} className="flex h-full cursor-text items-center gap-3 px-3.5 py-2.5">
        <span className="text-palladium">{icon ?? <Runway size={16} />}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium uppercase tracking-[0.06em] text-palladium">{label}</span>
          <input id={id} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} autoComplete="off"
            className="w-full truncate bg-transparent text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-palladium"
            placeholder={placeholder} value={q}
            onFocus={(e) => { setOpen(true); e.target.select(); }}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
            onBlur={() => setTimeout(() => { if (ref.current && !ref.current.contains(document.activeElement)) commit(); }, 120)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === "Enter" && open) { e.preventDefault(); if (list[active]) pick(list[active].code); else commit(); }
              if (e.key === "Escape") setOpen(false);
            }} />
        </span>
      </label>
      {open && list.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1 min-w-[300px] overflow-hidden rounded-lg border border-platinum bg-white p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,.25)]">
          {list.map((a, i) => (
            <li key={a.code} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(a.code)} onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left ${i === active ? "bg-mist" : ""}`}>
                <span className="code w-12 shrink-0 rounded border border-platinum bg-white py-0.5 text-center text-[12px] font-medium">{a.code}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-medium">{a.name}</span>
                  <span className="block truncate text-[12px] text-graphite">{a.city}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function display(code: string) {
  if (!code) return "";
  const a = findAirport(code);
  return a ? `${a.city.split(",")[0]} (${a.code})` : code;
}
