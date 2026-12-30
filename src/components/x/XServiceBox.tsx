"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { encodeBags } from "@/lib/bags";
import { fitCargo, fitGroup, GROUP_MAX, type Shipment } from "@/lib/fit";
import { AIRLINER_CLASSES, CARGO_CLASSES, type ServiceClass } from "@/lib/services";
import { XAirport } from "./XAirport";
import { XI } from "./icons";

// Search bars for Group charter and Cargo charter. Same look as the jet booking
// box, with the fields each service needs, and only the aircraft classes that
// fit: seats, bags and range for a group; weight, volume, the largest piece and
// range for cargo.

type Trip = "one_way" | "round_trip" | "multi_leg";
type Leg = { from: string; to: string; date: string };
const blank = (): Leg => ({ from: "", to: "", date: "" });
const TRIPS: [Trip, string][] = [["one_way", "One way"], ["round_trip", "Round trip"], ["multi_leg", "Multi city"]];
const today = () => new Date().toISOString().slice(0, 10);
const dayLabel = (iso: string) => iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "";
const n0 = (v: string) => Math.max(0, Math.floor(Number(v.replace(/[^0-9]/g, "")) || 0));
const fmt = (n: number) => n.toLocaleString("en-US");

function usePop() {
  const [pop, setPop] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pop) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setPop(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPop(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [pop]);
  return { pop, setPop, ref };
}

function Count({ label, sub, icon, value, set, step, max }: { label: string; sub: string; icon: string; value: number; set: (n: number) => void; step: number; max: number }) {
  const put = (n: number) => set(Math.min(max, Math.max(0, n)));
  return (
    <div className="x-cr"><span className="x-ic"><XI n={icon} /></span><span className="x-v"><b>{label}</b><small>{sub}</small></span>
      <span className="x-stp"><button type="button" aria-label={`Fewer ${label}`} onClick={() => put(value - step)}><XI n="minus" /></button>
        <input inputMode="numeric" aria-label={label} value={value} onChange={(e) => put(n0(e.target.value))} />
        <button type="button" aria-label={`More ${label}`} onClick={() => put(value + step)}><XI n="plus" /></button></span></div>
  );
}

function FitLine({ list, best, kind, note }: { list: ServiceClass[]; best: string | null; kind: "group" | "cargo"; note: React.ReactNode }) {
  const b = list.find((c) => c.slug === best);
  const also = list.filter((c) => c.slug !== best);
  return (
    <div className="x-fitr" data-x="fit" aria-live="polite">
      {b ? (
        <p><span className="x-fitb">Best fit</span><b>{b.name}</b> {b.examples.join(", ")}. {kind === "group" ? `Up to ${fmt(b.seats ?? 0)} seats` : `Up to ${fmt(b.payloadLb ?? 0)} lb, ${fmt(b.volumeCuft ?? 0)} cu ft`}.{also.length ? <> Also fits: {also.map((c) => c.name).join(", ")}.</> : null}</p>
      ) : null}
      {note ? <p className="x-fitn"><XI n="info" />{note}</p> : null}
    </div>
  );
}

export function XGroupBox() {
  const router = useRouter();
  const [trip, setTrip] = useState<Trip>("one_way");
  const [legs, setLegs] = useState<Leg[]>([blank(), blank()]);
  const [pax, setPax] = useState(120);
  const [checked, setChecked] = useState(120);
  const [over, setOver] = useState(0);
  const [cat, setCat] = useState("");
  const [err, setErr] = useState("");
  const { pop, setPop, ref } = usePop();
  const shown = trip === "multi_leg" ? legs : legs.slice(0, 1);
  const bags = checked + over;
  const fit = fitGroup(pax, bags, shown.filter((l) => l.from && l.to));
  const fits = AIRLINER_CLASSES.filter((c) => fit.classes.includes(c.slug));
  const set = (i: number, p: Partial<Leg>) => setLegs((ls) => {
    const next = ls.map((l, j) => (j === i ? { ...l, ...p } : l));
    if (i === 0 && trip === "round_trip") next[1] = { ...next[1], from: next[0].to, to: next[0].from };
    if (trip === "multi_leg" && p.to !== undefined && next[i + 1] && !next[i + 1].from) next[i + 1] = { ...next[i + 1], from: p.to };
    return next;
  });
  const note = fit.tooBig ? `More than ${GROUP_MAX} travelers fly on two or more aircraft. The group desk plans it with you.`
    : fit.jet ? <>16 or fewer travelers fit a private jet. <a href="/find-a-flight">Find a flight</a></>
    : fit.fuelStop ? `${fmt(fit.longest ?? 0)} nm is past nonstop range, so the trip includes a fuel stop.`
    : fit.longest ? `Matched to ${fmt(pax)} travelers, ${fmt(bags)} bags and ${fmt(fit.longest)} nm nonstop.` : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let out = shown.map((l) => ({ ...l, time: "" }));
    if (trip === "round_trip") out = [out[0], { from: out[0].to, to: out[0].from, date: legs[1]?.date ?? "", time: "" }];
    if (out.some((l) => !l.from || !l.to)) return setErr("Add where the group flies from and to.");
    if (out.some((l) => l.from === l.to)) return setErr("Departure and arrival must be different airports.");
    if (out.some((l) => !l.date)) return setErr(trip === "round_trip" ? "Pick departure and return dates." : "Pick a date.");
    if (out.some((l, i) => i > 0 && l.date < out[i - 1].date)) return setErr("Each flight must be on or after the one before it.");
    if (pax < 1) { setPop(true); return setErr("Add the number of travelers."); }
    setErr("");
    const p = new URLSearchParams({ service: "airliner", trip, pax: String(Math.min(pax, GROUP_MAX)), legs: JSON.stringify(out), bags: encodeBags({ Checked: checked, Oversize: over }) });
    const pick = cat && fit.classes.includes(cat) ? cat : fit.best;
    if (pick) p.set("category", pick);
    router.push(`/book?${p}`);
  }

  return (
    <form className="x-bkf x-svb" data-box="group" onSubmit={submit} noValidate>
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
            <input type="date" min={i ? legs[i - 1].date || today() : today()} value={l.date} onChange={(e) => set(i, { date: e.target.value })} aria-label="Departure date" />
            {l.date && <em className="x-sub">{dayLabel(l.date)}</em>}</span></label>
          {i === 0 && trip === "round_trip" && (
            <label className="x-fld x-in-f"><XI n="cal" /><span className="x-v"><small>Return</small>
              <input type="date" min={l.date || today()} value={legs[1]?.date ?? ""} onChange={(e) => setLegs((ls) => [ls[0], { ...ls[1], date: e.target.value }])} aria-label="Return date" />
              {legs[1]?.date && <em className="x-sub">{dayLabel(legs[1].date)}</em>}</span></label>
          )}
          {i === 0 && (
            <div className="x-popw" ref={ref}>
              <button type="button" className="x-fld" aria-expanded={pop} onClick={() => setPop((v) => !v)}>
                <XI n="users" /><span className="x-v"><small>Group and bags</small><b>{fmt(pax)} travelers, {fmt(bags)} bags</b></span><XI n="cd" className="x-i x-cd" />
              </button>
              {pop && (
                <div className="x-pop" role="dialog" aria-label="Group and bags">
                  <div className="x-cnt">
                    <Count label="Travelers" sub={`Every seat, up to ${GROUP_MAX}`} icon="users" value={pax} set={(v) => setPax(Math.min(GROUP_MAX + 50, v))} step={10} max={GROUP_MAX + 50} />
                    <Count label="Checked bags" sub="Up to 50 lb each" icon="lug" value={checked} set={setChecked} step={10} max={2000} />
                    <Count label="Oversize" sub="Sports gear, instruments, cases" icon="ruler" value={over} set={setOver} step={1} max={500} />
                  </div>
                  <div className="x-popa"><button type="button" className="x-btn" onClick={() => { setPop(false); setErr(""); }}>Done</button></div>
                </div>
              )}
            </div>
          )}
          {i === 0 && (
            <label className="x-fld x-in-f"><XI n="seat" /><span className="x-v"><small>Aircraft</small>
              <select value={fit.classes.includes(cat) ? cat : ""} onChange={(e) => setCat(e.target.value)} aria-label="Aircraft">
                <option value="">{fits.length ? `Best fit, ${fits[0].name}` : "Desk recommends"}</option>
                {fits.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select></span><XI n="cd" className="x-i x-cd" /></label>
          )}
          {trip === "multi_leg" && i > 0 && legs.length > 2 && (
            <button type="button" className="x-fld x-rm" onClick={() => setLegs(legs.filter((_, j) => j !== i))}><XI n="x" /><span className="x-v"><b>Remove flight {i + 1}</b></span></button>
          )}
          {i === shown.length - 1 && (
            <div className="x-go">
              {trip === "multi_leg" && legs.length < 6 && <button type="button" className="x-ebtn x-add" onClick={() => setLegs([...legs, { ...blank(), from: legs[legs.length - 1].to }])}>Add a flight</button>}
              <button type="submit" className="x-btn x-w">Find aircraft</button>
            </div>
          )}
        </div>
      ))}
      <FitLine list={fits} best={fit.best} kind="group" note={note} />
      {err && <p className="x-err" role="alert">{err}</p>}
    </form>
  );
}

export function XCargoBox() {
  const router = useRouter();
  const [leg, setLeg] = useState<Leg>(blank());
  const [s, setS] = useState<Shipment>({ weightLb: 20000, pieces: 10, l: 48, w: 40, h: 60, volumeCuft: 0, dg: false });
  const [cat, setCat] = useState("");
  const [err, setErr] = useState("");
  const { pop, setPop, ref } = usePop();
  const up = (p: Partial<Shipment>) => setS((x) => ({ ...x, ...p }));
  const fit = fitCargo(s, leg.from && leg.to ? [leg] : []);
  const fits = CARGO_CLASSES.filter((c) => fit.classes.includes(c.slug));
  const note = fit.tooBig ? "This load needs more than one freighter. The cargo desk splits it with you."
    : fit.fuelStop ? `${fmt(fit.longest ?? 0)} nm is past nonstop range, so the flight includes a fuel stop.`
    : s.dg ? "Dangerous goods need a shipper's declaration and the operator's acceptance before booking."
    : fit.longest ? `Matched to ${fmt(s.weightLb)} lb, ${fmt(fit.volumeCuft)} cu ft and ${fmt(fit.longest)} nm nonstop.` : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!leg.from || !leg.to) return setErr("Add the origin and destination airports.");
    if (leg.from === leg.to) return setErr("Origin and destination must be different airports.");
    if (!leg.date) return setErr("Pick the date the cargo is ready.");
    if (!s.weightLb) { setPop(true); return setErr("Add the total weight."); }
    setErr("");
    const p = new URLSearchParams({ service: "cargo", trip: "one_way", pax: "1", legs: JSON.stringify([{ ...leg, time: "" }]),
      cargo: JSON.stringify({ weightLb: s.weightLb, pieces: Math.max(1, s.pieces), length: s.l, width: s.w, height: s.h, dg: s.dg }) });
    const pick = cat && fit.classes.includes(cat) ? cat : fit.best;
    if (pick) p.set("category", pick);
    router.push(`/book?${p}`);
  }

  const dim = (k: "l" | "w" | "h", label: string) => (
    <label className="x-dim"><small>{label}</small><input inputMode="numeric" aria-label={`Largest piece ${label.toLowerCase()}, inches`} value={s[k] || ""} placeholder="0" onChange={(e) => up({ [k]: Math.min(2000, n0(e.target.value)) })} /></label>
  );

  return (
    <form className="x-bkf x-svb" data-box="cargo" onSubmit={submit} noValidate>
      <div className="x-bkt"><p className="x-bkl"><XI n="box" />One way, ad hoc freighter</p></div>
      <div className="x-bkg">
        <div className="x-od">
          <XAirport label="Origin" icon="tko" value={leg.from} onChange={(v) => setLeg((l) => ({ ...l, from: v }))} />
          <button type="button" className="x-swap" aria-label="Swap airports" onClick={() => setLeg((l) => ({ ...l, from: l.to, to: l.from }))}><XI n="swap" /></button>
          <XAirport label="Destination" icon="lnd" value={leg.to} onChange={(v) => setLeg((l) => ({ ...l, to: v }))} />
        </div>
        <label className="x-fld x-in-f"><XI n="cal" /><span className="x-v"><small>Ready date</small>
          <input type="date" min={today()} value={leg.date} onChange={(e) => setLeg((l) => ({ ...l, date: e.target.value }))} aria-label="Ready date" />
          {leg.date && <em className="x-sub">{dayLabel(leg.date)}</em>}</span></label>
        <div className="x-popw" ref={ref}>
          <button type="button" className="x-fld" aria-expanded={pop} onClick={() => setPop((v) => !v)}>
            <XI n="box" /><span className="x-v"><small>Shipment</small><b>{fmt(s.weightLb)} lb, {fmt(s.pieces)} {s.pieces === 1 ? "piece" : "pieces"}{s.dg ? ", DG" : ""}</b></span><XI n="cd" className="x-i x-cd" />
          </button>
          {pop && (
            <div className="x-pop" role="dialog" aria-label="Shipment">
              <div className="x-cnt">
                <Count label="Total weight, lb" sub="Gross, packaging included" icon="box" value={s.weightLb} set={(v) => up({ weightLb: v })} step={1000} max={600000} />
                <Count label="Pieces" sub="Pallets, crates or loose" icon="grid" value={s.pieces} set={(v) => up({ pieces: v })} step={1} max={5000} />
                <div className="x-cr"><span className="x-ic"><XI n="ruler" /></span><span className="x-v"><b>Largest piece, in</b><small>Length, width, height</small></span>
                  <span className="x-dims">{dim("l", "L")}{dim("w", "W")}{dim("h", "H")}</span></div>
                <div className="x-cr"><span className="x-ic"><XI n="grid" /></span><span className="x-v"><b>Volume, cu ft</b><small>{s.volumeCuft ? "As entered" : `Estimated ${fmt(fit.volumeCuft)} from pieces`}</small></span>
                  <span className="x-stp"><input inputMode="numeric" aria-label="Volume, cubic feet" value={s.volumeCuft || ""} placeholder="Auto" onChange={(e) => up({ volumeCuft: Math.min(60000, n0(e.target.value)) })} /></span></div>
                <div className="x-cr"><span className="x-ic"><XI n="shield" /></span><span className="x-v"><b>Dangerous goods</b><small>Batteries, chemicals, fuel, gases</small></span>
                  <span className="x-seg2" role="group" aria-label="Dangerous goods">
                    <button type="button" aria-pressed={!s.dg} className={!s.dg ? "x-on" : undefined} onClick={() => up({ dg: false })}>No</button>
                    <button type="button" aria-pressed={s.dg} className={s.dg ? "x-on" : undefined} onClick={() => up({ dg: true })}>Yes</button></span></div>
              </div>
              <div className="x-popa"><button type="button" className="x-btn" onClick={() => { setPop(false); setErr(""); }}>Done</button></div>
            </div>
          )}
        </div>
        <label className="x-fld x-in-f"><XI n="plane" /><span className="x-v"><small>Freighter</small>
          <select value={fit.classes.includes(cat) ? cat : ""} onChange={(e) => setCat(e.target.value)} aria-label="Freighter">
            <option value="">{fits.length ? `Best fit, ${fits[0].short}` : "Desk recommends"}</option>
            {fits.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select></span><XI n="cd" className="x-i x-cd" /></label>
        <div className="x-go"><button type="submit" className="x-btn x-w">Find freighters</button></div>
      </div>
      <FitLine list={fits} best={fit.best} kind="cargo" note={note} />
      {err && <p className="x-err" role="alert">{err}</p>}
    </form>
  );
}
