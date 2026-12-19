"use client";
import { useEffect, useId, useRef, useState } from "react";
import { findAirport, searchAirports } from "@/lib/airports";
import { XI } from "./icons";

// Airport field in the booking box. Takes a code, city or airport name; any
// 3 or 4 character code typed directly is accepted.
export function XAirport({ label, icon, value, onChange, placeholder = "City or airport" }: {
  label: string; icon: string; value: string; onChange: (code: string) => void; placeholder?: string;
}) {
  const id = useId();
  const [q, setQ] = useState(() => show(value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setQ(show(value)); }, [value]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const list = searchAirports(q === show(value) ? "" : q, 6);
  const pick = (code: string) => { onChange(code); setQ(show(code)); setOpen(false); };
  const commit = () => {
    if (value && q === show(value)) return setOpen(false);
    const raw = q.trim().toUpperCase();
    if (/^[A-Z0-9]{3,4}$/.test(raw)) return pick(findAirport(raw)?.code ?? raw);
    if (list[0] && q.trim()) return pick(list[0].code);
    if (!q.trim()) onChange("");
    setOpen(false);
  };
  const a = findAirport(value);
  return (
    <div ref={ref} className="x-fld x-in-f">
      <XI n={icon} />
      <label className="x-v" htmlFor={id}>
        <small>{label}</small>
        <input id={id} role="combobox" aria-expanded={open} aria-controls={`${id}-l`} autoComplete="off" placeholder={placeholder}
          value={q} onFocus={(e) => { setOpen(true); e.target.select(); }}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onBlur={() => setTimeout(() => { if (ref.current && !ref.current.contains(document.activeElement)) commit(); }, 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((x) => Math.min(x + 1, list.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((x) => Math.max(x - 1, 0)); }
            if (e.key === "Enter" && open) { e.preventDefault(); if (list[active]) pick(list[active].code); else commit(); }
            if (e.key === "Escape") setOpen(false);
          }} />
        {a && !open && <em className="x-sub">{a.name}</em>}
      </label>
      {open && list.length > 0 && (
        <ul id={`${id}-l`} role="listbox" className="x-dd">
          {list.map((ap, i) => (
            <li key={ap.code} role="option" aria-selected={i === active}>
              <button type="button" className={i === active ? "x-on" : ""} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(ap.code)} onMouseEnter={() => setActive(i)}>
                <span className="x-code">{ap.code}</span><span><b>{ap.name}</b><small>{ap.city}</small></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function show(code: string) {
  if (!code) return "";
  const a = findAirport(code);
  return a ? `${a.code} ${a.city.split(",")[0]}` : code;
}
