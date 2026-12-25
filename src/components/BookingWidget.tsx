"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpDown, Calendar, Clock, Minus, Plus, X, ArrowRight } from "@/components/icons";
import { CabinSeat, CarryOn, GolfBag, type IconType, JetArrival, JetDeparture, JetProfile, Luggage, OversizeItem, SkiGear } from "@/components/icons";
import { fitClasses } from "@/lib/fit";
import { BAG_KEYS, type Bags, bagsText, bagTotal, encodeBags, parseBags } from "@/lib/bags";
import { AirportField } from "./AirportField";
import type { ServiceKind } from "@/lib/services";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { CLASS_SPECS } from "@/lib/pricing";

type TripType = "one_way" | "round_trip" | "multi_leg";
type Leg = { from: string; to: string; date: string; time: string };
const blank = (): Leg => ({ from: "", to: "", date: "", time: "" });
const TABS: [TripType, string][] = [["one_way", "One way"], ["round_trip", "Round trip"], ["multi_leg", "Multi leg"]];
// Jet charter only on the site (EXJET services, Dec 13 2026). Tabs show again if another kind is added.
const SERVICE_TABS: [ServiceKind, string, IconType][] = [["jet", "Jet charter", JetProfile]];
const MAX_PAX: Record<ServiceKind, number> = { jet: 50, airliner: 450, cargo: 1 };
const BAG_ROWS: { key: (typeof BAG_KEYS)[number]; label: string; Icon: IconType }[] = [
  { key: "Carry on", label: "Carry on", Icon: CarryOn }, { key: "Checked", label: "Checked", Icon: Luggage },
  { key: "Ski gear", label: "Ski gear", Icon: SkiGear }, { key: "Golf bags", label: "Golf bags", Icon: GolfBag },
  { key: "Oversize", label: "Oversize", Icon: OversizeItem },
];

// Blacklane style booking widget. "card" stacks fields for the desktop hero;
// "bar" lays one leg out in a single row on desktop; "sheet" fills the full
// screen search sheet on phones (see MobileSearch) with a sticky Search button.
export function BookingWidget({ variant = "card", initial, extra = "", service = "jet", showServices = false }: {
  variant?: "card" | "bar" | "sheet";
  initial?: Partial<{ trip: TripType; legs: Leg[]; pax: number; bags: string }>;
  extra?: string;
  service?: ServiceKind;
  showServices?: boolean;
}) {
  const router = useRouter();
  const [svc, setSvc] = useState<ServiceKind>(service);
  const [trip, setTrip] = useState<TripType>(initial?.trip ?? "one_way");
  const [legs, setLegs] = useState<Leg[]>(() => {
    const l = initial?.legs?.length ? initial.legs.map((x) => ({ ...blank(), ...x, time: x.time ?? "" })) : [blank()];
    if (l.length < 2) l.push({ ...blank(), from: l[0].to, to: l[0].from });
    return l;
  });
  const [pax, setPaxRaw] = useState(initial?.pax ?? (service === "airliner" ? 100 : 2));
  const setPax = (n: number) => setPaxRaw(Math.min(MAX_PAX[svc], Math.max(1, n || 1)));
  const chooseService = (k: ServiceKind) => { setSvc(k); if (k === "airliner" && pax < 20) setPaxRaw(100); if (k === "jet" && pax > 50) setPaxRaw(8); };
  // Category comes after passengers: only classes that seat that many are offered.
  const initialCat = new URLSearchParams(extra).get("category") ?? "";
  const [cat, setCat] = useState<string>(initialCat);
  // Bags come after passengers, as on an airline booking. "No bags" is a choice too.
  const [bags, setBags] = useState<Bags | null>(() => parseBags(initial?.bags));
  const [error, setError] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const shown = trip === "multi_leg" ? legs : legs.slice(0, 1);
  // Only the classes that fit the travelers, bags and longest flight; VIP airliners past 16.
  const fit = fitClasses(pax, bagTotal(bags), shown.filter((l) => l.from && l.to));
  const fits = CATEGORIES.filter((c) => fit.classes.includes(c.slug as CategorySlug) || (fit.tooBig && c.slug === "vip" && CLASS_SPECS.vip.maxSeats >= pax));
  const catOk = !cat || fits.some((c) => c.slug === cat);

  const set = (i: number, patch: Partial<Leg>) => setLegs((ls) => {
    const next = ls.map((l, j) => (j === i ? { ...l, ...patch } : l));
    if (i === 0 && trip === "round_trip") next[1] = { ...next[1], from: next[0].to, to: next[0].from };
    if (trip === "multi_leg" && patch.to !== undefined && next[i + 1] && !next[i + 1].from) next[i + 1] = { ...next[i + 1], from: patch.to };
    return next;
  });
  const changeTrip = (t: TripType) => {
    setTrip(t);
    setLegs((ls) => t === "round_trip" ? [ls[0], { ...ls[1], from: ls[0].to, to: ls[0].from }] : ls);
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let out = shown.map((l) => ({ ...l }));
    if (trip === "round_trip") out = [out[0], { from: out[0].to, to: out[0].from, date: legs[1]?.date ?? "", time: legs[1]?.time ?? "" }];
    if (out.some((l) => !l.from || !l.to)) return setError("Add where you're flying from and to.");
    if (out.some((l) => l.from === l.to)) return setError("Departure and arrival must be different airports.");
    if (out.some((l) => !l.date)) return setError(trip === "round_trip" ? "Pick departure and return dates." : "Pick a date.");
    if (out.some((l, i) => i > 0 && l.date < out[i - 1].date)) return setError("Each flight must be on or after the one before it.");
    if (svc === "jet" && !bags) return setError("Add your bags, or pick No bags.");
    setError("");
    const p = new URLSearchParams({ trip, pax: String(svc === "cargo" ? 1 : pax), legs: JSON.stringify(out) });
    if (svc === "jet" && bags) p.set("bags", encodeBags(bags));
    if (svc !== "jet") p.set("service", svc);
    if (svc === "jet") {
      if (cat && catOk) p.set("category", cat);
      // Next step: the tails available from the departure airport.
      return router.push(`/search?${p}`);
    }
    const rest = new URLSearchParams(extra);
    rest.delete("category");
    router.push(`/book?${p}${rest.toString() ? `&${rest}` : ""}`);
  }

  const bar = variant === "bar";
  const sheet = variant === "sheet";
  const cell = "border-line";

  return (
    <form onSubmit={submit} className={sheet ? "flex min-h-full flex-col bg-white" : `border border-line bg-white ${bar ? "p-5" : "p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,.45)] sm:p-6"}`}>
      <div className={sheet ? "flex-1 px-4 pt-4" : ""}>
      {showServices && SERVICE_TABS.length > 1 && (
        <div role="tablist" aria-label="Service" className={sheet ? "mb-4 grid grid-cols-3 rounded-lg bg-mist p-0.5" : "-mx-4 -mt-4 mb-4 grid grid-cols-3 border-b border-line sm:-mx-5 sm:-mt-5"}>
          {SERVICE_TABS.map(([k, label, Icon]) => (
            <button key={k} type="button" role="tab" aria-selected={svc === k} onClick={() => chooseService(k)}
              className={`flex h-12 items-center justify-center gap-2 border-b-2 text-[13px] font-medium transition ${svc === k ? "border-ink text-ink" : "border-transparent text-graphite hover:text-ink"}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
      )}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Trip type" className="inline-flex gap-5">
          {TABS.map(([t, label]) => (
            <button key={t} type="button" role="tab" aria-selected={trip === t} onClick={() => changeTrip(t)}
              className={`h-8 border-b-[1.5px] text-[11px] font-medium uppercase tracking-[0.18em] transition ${trip === t ? "border-navy text-ink" : "border-transparent text-palladium hover:text-navy"}`}>{label}</button>
          ))}
        </div>
        {bar && svc !== "cargo" && <PaxStepper pax={pax} setPax={setPax} max={MAX_PAX[svc]} compact />}
      </div>

      <div className="space-y-2">
        {shown.map((l, i) => (
          <div key={i} className={`relative rounded-lg border border-line ${bar ? "lg:grid lg:grid-cols-[1fr_1fr_170px_130px]" : ""}`}>
            {trip === "multi_leg" && (
              <div className={`flex items-center justify-between border-b ${cell} px-3.5 py-1.5 ${bar ? "lg:col-span-4" : ""}`}>
                <span className="eyebrow">Leg {i + 1}</span>
                {legs.length > 2 && <button type="button" aria-label={`Remove leg ${i + 1}`} onClick={() => setLegs(legs.filter((_, j) => j !== i))} className="text-palladium hover:text-ink"><X size={14} /></button>}
              </div>
            )}
            <AirportField label="From" placeholder="City or airport" value={l.from} onChange={(v) => set(i, { from: v })} icon={<JetDeparture size={17} />} className={`border-b ${cell} ${bar ? "lg:border-b-0 lg:border-r" : ""}`} />
            <AirportField label="To" placeholder="City or airport" value={l.to} onChange={(v) => set(i, { to: v })} icon={<JetArrival size={17} />} className={`border-b ${cell} ${bar ? "lg:border-b-0 lg:border-r" : ""}`} />
            <button type="button" aria-label="Swap airports" onClick={() => set(i, { from: l.to, to: l.from })}
              className={`absolute right-3 top-[38px] z-10 grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-graphite hover:text-ink ${trip === "multi_leg" ? "top-[72px]" : ""} ${bar ? "lg:hidden" : ""}`}>
              <ArrowUpDown size={14} />
            </button>
            <div className={`grid grid-cols-2 ${bar ? "lg:contents" : ""}`}>
              <DateCell label="Date" value={l.date} min={i ? legs[i - 1].date || today : today} onChange={(v) => set(i, { date: v })} className={`border-r ${cell}`} />
              <TimeCell value={l.time} onChange={(v) => set(i, { time: v })} />
            </div>
          </div>
        ))}

        {trip === "round_trip" && (
          <div className={`grid grid-cols-2 rounded-lg border border-line ${bar ? "lg:grid-cols-[1fr_1fr_170px_130px]" : ""}`}>
            <div className={`col-span-2 flex items-center border-b ${cell} px-3.5 py-2.5 text-[13px] text-graphite ${bar ? "lg:col-span-2 lg:border-b-0 lg:border-r" : ""}`}>
              <ArrowRight size={14} className="mr-2 rotate-180" /> Return {legs[0].to || "destination"} to {legs[0].from || "origin"}
            </div>
            <DateCell label="Return date" value={legs[1]?.date ?? ""} min={legs[0].date || today} onChange={(v) => setLegs((ls) => [ls[0], { ...ls[1], date: v }])} className={`border-r ${cell}`} />
            <TimeCell value={legs[1]?.time ?? ""} onChange={(v) => setLegs((ls) => [ls[0], { ...ls[1], time: v }])} />
          </div>
        )}

        {trip === "multi_leg" && legs.length < 8 && (
          <button type="button" onClick={() => setLegs([...legs, { ...blank(), from: legs[legs.length - 1].to }])} className="btn-secondary btn-sm w-full">
            <Plus size={14} /> Add another flight
          </button>
        )}

        {!bar && svc !== "cargo" && <div className="rounded-lg border border-line px-3.5 py-2"><PaxStepper pax={pax} setPax={setPax} max={MAX_PAX[svc]} /></div>}

        {svc === "jet" && (bar
          ? <details className="rounded-lg border border-line"><summary className="flex h-12 cursor-pointer list-none items-center gap-3 px-3.5 text-[14px]"><Luggage size={16} className="text-palladium" /><span className="caption">Bags</span><span className="text-ink">{bags ? bagsText(bags) : "Add bags for the group"}</span></summary><div className="border-t border-line px-3.5 py-3"><BagPicker bags={bags} setBags={(b) => { setBags(b); setError(""); }} /></div></details>
          : <div className="rounded-lg border border-line px-3.5 py-3"><BagPicker bags={bags} setBags={(b) => { setBags(b); setError(""); }} /></div>)}

        {svc === "jet" && (
          <fieldset className={`border border-line px-3.5 py-2.5 ${bar ? "lg:flex lg:items-center lg:gap-4" : ""}`}>
            <legend className="sr-only">Aircraft category</legend>
            <p className="caption mb-2.5 lg:mb-0 lg:shrink-0">Category for {pax}</p>
            <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 lg:flex-wrap">
              <button type="button" aria-pressed={!cat || !catOk} onClick={() => setCat("")} className={`chip shrink-0 ${!cat || !catOk ? "chip-on" : ""}`}>Any</button>
              {fits.map((c) => (
                <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)} className={`chip shrink-0 ${cat === c.slug ? "chip-on" : ""}`}>{c.short}</button>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {error && <p role="alert" className="mt-3 text-[13px] font-medium text-bad">{error}</p>}
      </div>
      <div className={sheet ? "pb-safe sticky bottom-0 border-t border-line bg-white px-4 pb-3" : ""}>
      <button className={`btn-primary mt-4 w-full ${bar ? "" : "btn-lg"}`}>{svc === "cargo" ? "Continue to shipment" : "Search"}</button>
      {!bar && <p className="mt-2.5 text-center text-[12px] text-graphite">{svc === "jet" ? "Next: the aircraft available from your departure airport." : svc === "airliner" ? "Choose an airliner class next." : "Add weight and dimensions next."} No charge to request.</p>}
      </div>
    </form>
  );
}

function BagPicker({ bags, setBags }: { bags: Bags | null; setBags: (b: Bags) => void }) {
  const none = !!bags && bagTotal(bags) === 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-3"><Luggage size={16} className="text-palladium" /><span><span className="caption mb-1.5 block leading-none">Bags for the group</span><span className="text-[13px] text-graphite">{bags ? bagsText(bags) : "Count every piece"}</span></span></span>
        <button type="button" aria-pressed={none} onClick={() => setBags({})} className={`chip shrink-0 ${none ? "chip-on" : ""}`}>No bags</button>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {BAG_ROWS.map(({ key, label, Icon }) => {
          const n = bags?.[key] ?? 0;
          const put = (v: number) => setBags({ ...(bags ?? {}), [key]: Math.min(40, Math.max(0, v)) });
          return (
            <div key={key} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[14px] text-ink"><Icon size={15} className="text-palladium" /> {label}</span>
              <span className="flex items-center gap-1">
                <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={n <= 0} onClick={() => put(n - 1)} className="grid h-11 w-11 place-items-center border border-line hover:bg-mist disabled:opacity-40 lg:h-9 lg:w-9"><Minus size={14} /></button>
                <span className="code w-8 text-center text-[14px] font-medium">{n}</span>
                <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={n >= 40} onClick={() => put(n + 1)} className="grid h-11 w-11 place-items-center border border-line hover:bg-mist disabled:opacity-40 lg:h-9 lg:w-9"><Plus size={14} /></button>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DateCell({ label, value, min, onChange, className = "" }: { label: string; value: string; min: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 px-3.5 py-2.5 ${className}`}>
      <Calendar size={16} className="text-palladium" />
      <span className="min-w-0 flex-1">
        <span className="caption block leading-none mb-1.5">{label}</span>
        <input type="date" min={min} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-[15px] text-ink outline-none" />
      </span>
    </label>
  );
}

function TimeCell({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5">
      <Clock size={16} className="text-palladium" />
      <span className="min-w-0 flex-1">
        <span className="caption block leading-none mb-1.5">Time</span>
        <input type="time" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-[15px] text-ink outline-none" />
      </span>
    </label>
  );
}

function PaxStepper({ pax, setPax, max, compact = false }: { pax: number; setPax: (n: number) => void; max: number; compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${compact ? "" : "justify-between"}`}>
      {!compact && (
        <span className="flex items-center gap-3">
          <CabinSeat size={16} className="text-palladium" />
          <span>
            <span className="caption block leading-none mb-1.5">Passengers</span>
            <span className="text-[15px] text-ink">{pax} {pax === 1 ? "passenger" : "passengers"}</span>
          </span>
        </span>
      )}
      <span className="flex items-center gap-1">
        {compact && <CabinSeat size={14} className="mr-1 text-palladium" />}
        <button type="button" aria-label="Fewer passengers" onClick={() => setPax(Math.max(1, pax - 1))} className="grid h-11 w-11 lg:h-9 lg:w-9 place-items-center border border-line hover:bg-mist"><Minus size={14} /></button>
        <input type="number" inputMode="numeric" min={1} max={max} aria-label="Passengers" value={pax} onChange={(e) => setPax(parseInt(e.target.value))} className="code w-12 bg-transparent text-center text-[14px] font-medium outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
        <button type="button" aria-label="More passengers" onClick={() => setPax(Math.min(max, pax + 1))} className="grid h-11 w-11 lg:h-9 lg:w-9 place-items-center border border-line hover:bg-mist"><Plus size={14} /></button>
      </span>
    </div>
  );
}
