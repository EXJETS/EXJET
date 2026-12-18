"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BAG_KEYS, type Bags, encodeBags, parseBags } from "@/lib/bags";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { fitClasses } from "@/lib/fit";
import { XAirport } from "./XAirport";
import { XI } from "./icons";

type Trip = "one_way" | "round_trip" | "multi_leg";
type Leg = { from: string; to: string; date: string; time: string };
const blank = (): Leg => ({ from: "", to: "", date: "", time: "" });
const TRIPS: [Trip, string][] = [["one_way", "One way"], ["round_trip", "Round trip"], ["multi_leg", "Multi city"]];
const BAG_ROWS: { key: (typeof BAG_KEYS)[number]; label: string; sub: string; icon: string }[] = [
  { key: "Carry on", label: "Carry on", sub: "Fits the cabin", icon: "bag" },
  { key: "Checked", label: "Checked", sub: "Up to 50 lb each", icon: "lug" },
  { key: "Ski gear", label: "Ski gear", sub: "Skis or snowboard", icon: "ski" },
  { key: "Golf bags", label: "Golf bags", sub: "Full size", icon: "golf" },
  { key: "Oversize", label: "Oversize", sub: "Bikes, cases, crates", icon: "ruler" },
];
const dayLabel = (iso: string) => iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "";

export function XFTabs({ on }: { on: "book" | "trips" | "checkin" | "status" }) {
  const T: [typeof on, string, string, string][] = [["book", "/", "plane", "Charter"], ["trips", "/trips", "tix", "My trips"], ["checkin", "/check-in", "ccheck", "Passengers"], ["status", "/flight-status", "act", "Flight status"]];
  return (
    <nav className="x-ftabs" aria-label="Booking">
      {T.map(([k, href, n, l]) => <a key={k} href={href} className={k === on ? "x-on" : undefined} aria-current={k === on ? "page" : undefined}><XI n={n} />{l}</a>)}
    </nav>
  );
}

export function XBookBox({ initial }: { initial?: Partial<{ trip: Trip; legs: Leg[]; pax: number; bags: string; category: string }> }) {
  const router = useRouter();
  const [trip, setTrip] = useState<Trip>(initial?.trip ?? "one_way");
  const [legs, setLegs] = useState<Leg[]>(() => {
    const l = initial?.legs?.length ? initial.legs.map((x) => ({ ...blank(), ...x })) : [blank()];
    if (l.length < 2) l.push({ ...blank(), from: l[0].to, to: l[0].from });
    return l;
  });
  const [pax, setPaxRaw] = useState(initial?.pax ?? 2);
  const setPax = (n: number) => setPaxRaw(Math.min(19, Math.max(1, n)));
  const [bags, setBags] = useState<Bags | null>(() => parseBags(initial?.bags));
  const [cat, setCat] = useState(initial?.category ?? "");
  const [pop, setPop] = useState(false);
  const [err, setErr] = useState("");
  const popRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pop) return;
    const close = (e: MouseEvent) => { if (!popRef.current?.contains(e.target as Node)) setPop(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPop(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [pop]);

  const today = new Date().toISOString().slice(0, 10);
  const shown = trip === "multi_leg" ? legs : legs.slice(0, 1);
  const bagCount = bags ? Object.values(bags).reduce((a, b) => a + b, 0) : 0;
  // Cabin offers only the classes that fit the travelers, the bags and the longest flight.
  const fitSet = fitClasses(pax, bagCount, shown.filter((l) => l.from && l.to)).classes;
  const fits = CATEGORIES.filter((c) => fitSet.includes(c.slug as CategorySlug));
  const set = (i: number, p: Partial<Leg>) => setLegs((ls) => {
    const next = ls.map((l, j) => (j === i ? { ...l, ...p } : l));
    if (i === 0 && trip === "round_trip") next[1] = { ...next[1], from: next[0].to, to: next[0].from };
    if (trip === "multi_leg" && p.to !== undefined && next[i + 1] && !next[i + 1].from) next[i + 1] = { ...next[i + 1], from: p.to };
    return next;
  });
  const bump = (k: string, d: number) => setBags((b) => ({ ...(b ?? {}), [k]: Math.min(40, Math.max(0, ((b ?? {})[k] ?? 0) + d)) }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let out = shown.map((l) => ({ ...l }));
    if (trip === "round_trip") out = [out[0], { from: out[0].to, to: out[0].from, date: legs[1]?.date ?? "", time: "" }];
    if (out.some((l) => !l.from || !l.to)) return setErr("Add where you're flying from and to.");
    if (out.some((l) => l.from === l.to)) return setErr("Departure and arrival must be different airports.");
    if (out.some((l) => !l.date)) return setErr(trip === "round_trip" ? "Pick departure and return dates." : "Pick a date.");
    if (out.some((l, i) => i > 0 && l.date < out[i - 1].date)) return setErr("Each flight must be on or after the one before it.");
    if (!bags) { setPop(true); return setErr("Add your bags, or pick No bags."); }
    setErr("");
    const p = new URLSearchParams({ trip, pax: String(pax), legs: JSON.stringify(out), bags: encodeBags(bags) });
    if (cat && fits.some((c) => c.slug === cat)) p.set("category", cat);
    router.push(`/search?${p}`);
  }

  return (
    <form className="x-bkf" onSubmit={submit} noValidate>
      <div className="x-bkt">
        <div className="x-seg2" role="tablist" aria-label="Trip type">
          {TRIPS.map(([t, l]) => <button key={t} type="button" role="tab" aria-selected={trip === t} className={trip === t ? "x-on" : undefined}
            onClick={() => { setTrip(t); if (t === "round_trip") setLegs((ls) => [ls[0], { ...ls[1], from: ls[0].to, to: ls[0].from }]); }}>{l}</button>)}
        </div>
      </div>
      {shown.map((l, i) => (
        <div key={i} className={`x-bkg${trip === "round_trip" ? " x-g6" : ""}${i > 0 ? " x-more" : ""}`}>
          <div className="x-od">
            <XAirport label={trip === "multi_leg" ? `Flight ${i + 1} from` : "From"} icon="tko" value={l.from} onChange={(v) => set(i, { from: v })} />
            <button type="button" className="x-swap" aria-label="Swap airports" onClick={() => set(i, { from: l.to, to: l.from })}><XI n="swap" /></button>
            <XAirport label="To" icon="lnd" value={l.to} onChange={(v) => set(i, { to: v })} />
          </div>
          <label className="x-fld x-in-f"><XI n="cal" /><span className="x-v"><small>{trip === "round_trip" ? "Depart" : "Date"}</small>
            <input type="date" min={i ? legs[i - 1].date || today : today} value={l.date} onChange={(e) => set(i, { date: e.target.value })} aria-label="Departure date" />
            {l.date && <em className="x-sub">{dayLabel(l.date)}</em>}</span></label>
          {i === 0 && trip === "round_trip" && (
            <label className="x-fld x-in-f"><XI n="cal" /><span className="x-v"><small>Return</small>
              <input type="date" min={l.date || today} value={legs[1]?.date ?? ""} onChange={(e) => setLegs((ls) => [ls[0], { ...ls[1], date: e.target.value }])} aria-label="Return date" />
              {legs[1]?.date && <em className="x-sub">{dayLabel(legs[1].date)}</em>}</span></label>
          )}
          {i === 0 && (
            <div className="x-popw" ref={popRef}>
              <button type="button" className="x-fld" aria-expanded={pop} onClick={() => setPop((v) => !v)}>
                <XI n="users" /><span className="x-v"><small>Travelers and bags</small><b>{pax} {pax === 1 ? "traveler" : "travelers"}, {bags ? (bagCount ? `${bagCount} ${bagCount === 1 ? "bag" : "bags"}` : "no bags") : "add bags"}</b></span><XI n="cd" className="x-i x-cd" />
              </button>
              {pop && (
                <div className="x-pop" role="dialog" aria-label="Travelers and bags">
                  <div className="x-cnt">
                    <div className="x-cr"><span className="x-ic"><XI n="users" /></span><span className="x-v"><b>Travelers</b><small>Every seat counts, infants included</small></span>
                      <span className="x-stp"><button type="button" aria-label="Fewer travelers" onClick={() => setPax(pax - 1)}><XI n="minus" /></button><b>{pax}</b><button type="button" aria-label="More travelers" onClick={() => setPax(pax + 1)}><XI n="plus" /></button></span></div>
                    {BAG_ROWS.map((r) => (
                      <div key={r.key} className="x-cr"><span className="x-ic"><XI n={r.icon} /></span><span className="x-v"><b>{r.label}</b><small>{r.sub}</small></span>
                        <span className="x-stp"><button type="button" aria-label={`Fewer ${r.label}`} onClick={() => bump(r.key, -1)}><XI n="minus" /></button><b>{bags?.[r.key] ?? 0}</b><button type="button" aria-label={`More ${r.label}`} onClick={() => bump(r.key, 1)}><XI n="plus" /></button></span></div>
                    ))}
                  </div>
                  <div className="x-popa">
                    <button type="button" className="x-ebtn" onClick={() => { setBags({}); setPop(false); }}>No bags</button>
                    <button type="button" className="x-btn" onClick={() => { setBags((b) => b ?? {}); setPop(false); setErr(""); }}>Done</button>
                  </div>
                </div>
              )}
            </div>
          )}
          {i === 0 && (
            <label className="x-fld x-in-f"><XI n="seat" /><span className="x-v"><small>Cabin</small>
              <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Cabin">
                <option value="">{fits.length ? `Best fit, ${fits[0].name}` : "Any cabin"}</option>
                {fits.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select></span><XI n="cd" className="x-i x-cd" /></label>
          )}
          {trip === "multi_leg" && i > 0 && legs.length > 2 && (
            <button type="button" className="x-fld x-rm" onClick={() => setLegs(legs.filter((_, j) => j !== i))}><XI n="x" /><span className="x-v"><b>Remove flight {i + 1}</b></span></button>
          )}
          {i === shown.length - 1 && (
            <div className="x-go">
              {trip === "multi_leg" && legs.length < 6 && <button type="button" className="x-ebtn x-add" onClick={() => setLegs([...legs, { ...blank(), from: legs[legs.length - 1].to }])}>Add a flight</button>}
              <button type="submit" className="x-btn x-w">Find flights</button>
            </div>
          )}
        </div>
      ))}
      {err && <p className="x-err" role="alert">{err}</p>}
    </form>
  );
}
