"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeftRight, Minus, Plus, Search, X } from "lucide-react";
import { AIRPORTS } from "@/lib/airports";
import { CATEGORIES } from "@/lib/catalog";

type TripType = "one_way" | "round_trip" | "multi_leg";
type Leg = { from: string; to: string; date: string; time: string };
const blank = (): Leg => ({ from: "", to: "", date: "", time: "" });

export function SearchWidget({ compact = false, initial }: { compact?: boolean; initial?: Partial<{ trip: TripType; legs: Leg[]; pax: number; category: string }> }) {
  const router = useRouter();
  const [trip, setTrip] = useState<TripType>(initial?.trip ?? "one_way");
  const [legs, setLegs] = useState<Leg[]>(initial?.legs?.length ? initial.legs : [blank(), blank()]);
  const [pax, setPax] = useState(initial?.pax ?? 2);
  const [category, setCategory] = useState(initial?.category ?? "");
  const [error, setError] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  const visible = trip === "multi_leg" ? legs : legs.slice(0, 1);
  const set = (i: number, k: keyof Leg, v: string) => setLegs((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: k === "from" || k === "to" ? v.toUpperCase() : v } : l)));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let out: Leg[] = visible.map((l) => ({ ...l }));
    if (trip === "round_trip") out = [out[0], { from: out[0].to, to: out[0].from, date: legs[1]?.date ?? "", time: legs[1]?.time ?? "" }];
    if (out.some((l) => !l.from || !l.to || !l.date)) return setError("Add a departure, destination and date for every leg.");
    if (out.some((l) => l.from === l.to)) return setError("Departure and destination must be different.");
    setError("");
    const p = new URLSearchParams({ trip, pax: String(pax), legs: JSON.stringify(out) });
    if (category) p.set("category", category);
    router.push(`/search?${p}`);
  }

  return (
    <form onSubmit={submit} className={`rounded-3xl bg-white ${compact ? "p-3 ring-1 ring-platinum" : "p-4 sm:p-5 shadow-[0_20px_60px_-20px_rgba(11,12,14,.35)] ring-1 ring-platinum"}`}>
      <datalist id="airports">
        {AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.name}, {a.city}</option>)}
      </datalist>
      <div className="mb-3 flex flex-wrap items-center gap-2" role="tablist" aria-label="Trip type">
        {(["one_way", "round_trip", "multi_leg"] as TripType[]).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={trip === t} onClick={() => setTrip(t)}
            className={`chip ${trip === t ? "chip-on" : ""}`}>{t === "one_way" ? "One way" : t === "round_trip" ? "Round trip" : "Multi leg"}</button>
        ))}
        <div className="ml-auto flex items-center gap-1 rounded-full ring-1 ring-silver px-1 h-8" aria-label="Passengers">
          <button type="button" aria-label="Fewer passengers" className="grid h-6 w-6 place-items-center rounded-full hover:bg-mist" onClick={() => setPax(Math.max(1, pax - 1))}><Minus size={14} /></button>
          <span className="min-w-[78px] text-center text-[13px] font-semibold">{pax} passenger{pax > 1 ? "s" : ""}</span>
          <button type="button" aria-label="More passengers" className="grid h-6 w-6 place-items-center rounded-full hover:bg-mist" onClick={() => setPax(Math.min(50, pax + 1))}><Plus size={14} /></button>
        </div>
      </div>

      <div className="space-y-2">
        {visible.map((l, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_1fr_170px_120px_auto]">
            <label className="col-span-1">
              <span className="sr-only">From</span>
              <input className="field font-semibold" list="airports" placeholder="From (KDAL)" value={l.from} onChange={(e) => set(i, "from", e.target.value)} maxLength={4} />
            </label>
            <button type="button" aria-label="Swap airports" onClick={() => setLegs((ls) => ls.map((x, j) => (j === i ? { ...x, from: x.to, to: x.from } : x)))}
              className="hidden h-12 w-10 place-items-center rounded-xl text-graphite hover:bg-mist md:grid"><ArrowLeftRight size={16} /></button>
            <label className="col-span-1">
              <span className="sr-only">To</span>
              <input className="field font-semibold" list="airports" placeholder="To (KTEB)" value={l.to} onChange={(e) => set(i, "to", e.target.value)} maxLength={4} />
            </label>
            <label>
              <span className="sr-only">Date</span>
              <input className="field" type="date" min={today} value={l.date} onChange={(e) => set(i, "date", e.target.value)} />
            </label>
            <label>
              <span className="sr-only">Time</span>
              <input className="field" type="time" value={l.time} onChange={(e) => set(i, "time", e.target.value)} />
            </label>
            {trip === "multi_leg" && legs.length > 2 ? (
              <button type="button" aria-label={`Remove leg ${i + 1}`} onClick={() => setLegs(legs.filter((_, j) => j !== i))} className="hidden h-12 w-10 place-items-center rounded-xl hover:bg-mist md:grid"><X size={16} /></button>
            ) : <span className="hidden md:block w-10" />}
          </div>
        ))}
        {trip === "round_trip" && (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_1fr_170px_120px_auto]">
            <div className="col-span-2 md:col-span-3 flex items-center px-1 text-sm muted">Return {legs[0].to || "destination"} to {legs[0].from || "origin"}</div>
            <input aria-label="Return date" className="field" type="date" min={legs[0].date || today} value={legs[1]?.date ?? ""} onChange={(e) => set(1, "date", e.target.value)} />
            <input aria-label="Return time" className="field" type="time" value={legs[1]?.time ?? ""} onChange={(e) => set(1, "time", e.target.value)} />
            <span className="hidden md:block w-10" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        {trip === "multi_leg" && legs.length < 6 && (
          <button type="button" onClick={() => setLegs([...legs, { ...blank(), from: legs[legs.length - 1].to }])} className="btn-ghost btn-sm justify-start">
            <Plus size={16} /> Add leg
          </button>
        )}
        <select aria-label="Category" className="field h-11 sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Any category</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <button className="btn-primary h-12 sm:ml-auto sm:px-8"><Search size={18} /> Search jets</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-bad">{error}</p>}
    </form>
  );
}
