"use client";
import { useEffect, useState } from "react";
import { Search, X } from "@/components/icons";
import { type IconType, JetProfile } from "@/components/icons";
import { BookingWidget } from "./BookingWidget";
import { bagsText, parseBags } from "@/lib/bags";
import type { ServiceKind } from "@/lib/services";

type Leg = { from: string; to: string; date: string; time: string };
const SERVICES: [ServiceKind, string, IconType][] = [["jet", "Jet charter", JetProfile]];
const TITLE: Record<ServiceKind, string> = { jet: "Book a private jet", airliner: "Charter an airliner", cargo: "Ship air cargo" };

// Phone search, Airbnb style: a "Where to?" pill that opens a full screen
// sheet with the booking form. Desktop uses BookingWidget inline instead.
export function MobileSearch({ service = "jet", showServices = false, initial, extra, dark = false }: {
  service?: ServiceKind; showServices?: boolean; dark?: boolean;
  initial?: Partial<{ trip: "one_way" | "round_trip" | "multi_leg"; legs: Leg[]; pax: number; bags: string }>; extra?: string;
}) {
  const [svc, setSvc] = useState<ServiceKind>(service);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const legs = initial?.legs?.filter((l) => l.from && l.to) ?? [];
  const title = legs.length ? legs.map((l) => `${l.from} → ${l.to}`).join(", ") : "Where to?";
  const sub = legs.length
    ? `${legs[0].date ? new Date(legs[0].date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "Add a date"}${svc === "cargo" ? "" : ` · ${initial?.pax ?? 2} passengers`}${initial?.bags ? ` · ${bagsText(parseBags(initial.bags))}` : ""}`
    : svc === "cargo" ? "Route · ready date · weight" : "Route · date · passengers";

  return (
    <div className="lg:hidden">
      {showServices && SERVICES.length > 1 && (
        <div role="tablist" aria-label="Service" className={`mb-3 grid grid-cols-3 rounded-lg p-0.5 ${dark ? "bg-white/10" : "bg-mist"}`}>
          {SERVICES.map(([k, label, Icon]) => (
            <button key={k} type="button" role="tab" aria-selected={svc === k} onClick={() => setSvc(k)}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-md text-[13px] font-medium transition ${svc === k ? (dark ? "bg-white text-ink" : "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,.08)] ring-1 ring-line") : (dark ? "text-white/75" : "text-graphite")}`}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      )}
      <button type="button" onClick={() => setOpen(true)}
        className="flex h-16 w-full items-center gap-3 border border-line bg-white pl-4 pr-2 text-left text-ink">
        <Search size={18} className="shrink-0 text-palladium" />
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[15px] text-ink ${legs.length ? "code-wide text-[13px]" : ""}`}>{title}</span>
          <span className="block truncate text-[12px] text-graphite">{sub}</span>
        </span>
        <span className="grid h-12 w-12 shrink-0 place-items-center bg-navy text-white"><Search size={16} /></span>
      </button>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={TITLE[svc]} className="sheet-enter fixed inset-0 z-[60] flex flex-col bg-white">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-line"><X size={16} /></button>
            <p className="text-[16px] font-semibold">{TITLE[svc]}</p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <BookingWidget key={svc} variant="sheet" service={svc} initial={initial} extra={extra} />
          </div>
        </div>
      )}
    </div>
  );
}
