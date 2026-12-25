"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { geoAzimuthalEquidistant, geoDistance, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import { AIRPORTS, findAirport } from "@/lib/airports";
import { cities } from "@/content/cities";
import { rangeTypes, type RangeType } from "@/content/range-data";
import { LOAD_BAGS, LOAD_LB, loadLb, rangeFor, hasRing, rangeGroups, type Load, type LoadBag, type RangeStatus } from "@/lib/range-load";
import { XI } from "./icons";
import { runwayFigs } from "@/content/runway-data";

// Range map (Dec 22 2026, user: "range map with NBAA IFR reserve for every type
// approved ... based on passenger bags"). Azimuthal equidistant projection centred
// on the origin, so every range ring is a true circle in nautical miles.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const LAND = feature(land110 as any, (land110 as any).objects.land) as unknown as GeoJSON.FeatureCollection;
const GRAT = geoGraticule10();
const NM_PER_RAD = 3440.065;
const COLORS = ["#06213E", "#2563EB", "#0F766E", "#B45309", "#7C3AED", "#BE123C"];
const MAX_SEL = 6;
const SIZE = 600, C = SIZE / 2, R = 286;

const DEST = cities
  .map((c) => ({ name: c.name, a: findAirport(c.airports[0].code) }))
  .filter((d): d is { name: string; a: NonNullable<ReturnType<typeof findAirport>> } => !!d.a);
const ORIGINS = [...AIRPORTS].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
const byId = new Map(rangeTypes.map((t) => [t.id, t]));
const fmt = (n: number) => n.toLocaleString("en-US");

function statusText(t: RangeType, s: RangeStatus) {
  switch (s.kind) {
    case "seats": return `Seats up to ${s.max} passengers`;
    case "payload": return `Over its ${fmt(s.max)} lb max payload`;
    case "published": return `${fmt(s.nm)} nm, published with ${t.pax ?? "its stated"} passengers`;
    case "traded": return `${fmt(s.nm)} nm with your load, fuel traded for payload`;
    case "upper": return `Under ${fmt(s.nm)} nm: your load is above the published figures`;
  }
}

export function RangeMap({ pool, initial, from = "KDAL", full = false }: {
  /** Type ids offered in the picker (all approved types when left out). */
  pool?: string[];
  /** Type ids drawn first. */
  initial: string[];
  from?: string;
  full?: boolean;
}) {
  const [origin, setOrigin] = useState(from);
  const [load, setLoad] = useState<Load>({ pax: 4, bags: { "Carry on": 4, Checked: 2 } });
  const [sel, setSel] = useState<string[]>(initial.slice(0, MAX_SEL));

  // The full page takes ?from=, ?t= and ?pax= so city and type pages can link in.
  useEffect(() => {
    if (!full) return;
    const q = new URLSearchParams(window.location.search);
    const f = q.get("from")?.toUpperCase();
    if (f && findAirport(f)) setOrigin(f);
    const t = q.get("t")?.split(",").filter((id) => byId.has(id));
    if (t?.length) setSel(t.slice(0, MAX_SEL));
    const p = parseInt(q.get("pax") ?? "", 10);
    if (p > 0 && p <= 50) setLoad((l) => ({ ...l, pax: p }));
  }, [full]);

  const o = findAirport(origin) ?? findAirport("KDAL")!;
  const rows = sel.map((id, i) => {
    const t = byId.get(id)!;
    const s = rangeFor(t, load);
    return { t, s, color: COLORS[i % COLORS.length] };
  });
  const maxNm = Math.max(1500, ...rows.map((r) => (hasRing(r.s) ? r.s.nm : 0)));
  const ext = Math.min(Math.PI, (maxNm / NM_PER_RAD) * 1.14);

  const { proj, path } = useMemo(() => {
    const proj = geoAzimuthalEquidistant().rotate([-o.lon, -o.lat]).clipAngle((ext * 180) / Math.PI).scale(R / ext).translate([C, C]).precision(0.5);
    return { proj, path: geoPath(proj) };
  }, [o.lon, o.lat, ext]);

  const dests = DEST.filter((d) => d.a.code !== o.code).map((d) => {
    const nm = geoDistance([o.lon, o.lat], [d.a.lon, d.a.lat]) * NM_PER_RAD;
    return { ...d, nm, xy: nm / NM_PER_RAD < ext ? proj([d.a.lon, d.a.lat]) : null };
  });
  const reach = (nm: number) => dests.filter((d) => d.nm <= nm).length;

  const toggle = (id: string) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-MAX_SEL)));
  const setBag = (k: LoadBag, d: number) =>
    setLoad((l) => ({ ...l, bags: { ...l.bags, [k]: Math.min(40, Math.max(0, (l.bags[k] ?? 0) + d)) } }));
  const groups = rangeGroups(pool);
  const flat = groups.flatMap((g) => g.types);

  return (
    <div className={`x-rm${full ? " x-rm-full" : ""}`} data-rm={JSON.stringify({ pool, initial, from, full })}>
      <div className="x-rm-ctl">
        <label className="x-rm-f">
          <span className="x-cap">From</span>
          <select value={o.code} onChange={(e) => setOrigin(e.target.value)} aria-label="Departure airport">
            {ORIGINS.map((a) => <option key={a.code} value={a.code}>{a.city} · {a.name} ({a.code})</option>)}
          </select>
        </label>
        <div className="x-rm-load">
          <div className="x-rm-st"><span>Passengers</span>
            <span className="x-stp"><button type="button" aria-label="Fewer passengers" onClick={() => setLoad((l) => ({ ...l, pax: Math.max(1, l.pax - 1) }))}><XI n="minus" /></button><b>{load.pax}</b><button type="button" aria-label="More passengers" onClick={() => setLoad((l) => ({ ...l, pax: Math.min(50, l.pax + 1) }))}><XI n="plus" /></button></span>
          </div>
          {LOAD_BAGS.map((k) => (
            <div key={k} className="x-rm-st"><span>{k}</span>
              <span className="x-stp"><button type="button" aria-label={`Fewer ${k}`} onClick={() => setBag(k, -1)}><XI n="minus" /></button><b>{load.bags[k] ?? 0}</b><button type="button" aria-label={`More ${k}`} onClick={() => setBag(k, 1)}><XI n="plus" /></button></span>
            </div>
          ))}
          <p className="x-rm-w">Planning load <b className="x-num">{fmt(loadLb(load))} lb</b>: {LOAD_LB.pax} lb a passenger with carry on, {LOAD_LB.Checked} lb a checked bag, {LOAD_LB["Ski gear"]} lb ski gear, {LOAD_LB["Golf bags"]} lb a golf bag.</p>
        </div>
      </div>

      <div className="x-rm-map">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Range rings from ${o.name}`}>
          <circle cx={C} cy={C} r={R} className="x-rm-sea" />
          <path d={path(GRAT) ?? ""} className="x-rm-grat" />
          <path d={path(LAND) ?? ""} className="x-rm-land" />
          {dests.map((d) => d.xy && (
            <circle key={d.name} cx={d.xy[0]} cy={d.xy[1]} r={3.2} className={rows.some((r) => hasRing(r.s) && r.s.nm >= d.nm) ? "x-rm-in" : "x-rm-out"}>
              <title>{`${d.name} · ${fmt(Math.round(d.nm))} nm`}</title>
            </circle>
          ))}
          {rows.map(({ t, s, color }) => hasRing(s) && (
            <circle key={t.id} cx={C} cy={C} r={(R / ext) * (s.nm / NM_PER_RAD)} fill="none" stroke={color} strokeWidth={2.2} strokeDasharray={s.kind === "upper" ? "7 6" : undefined}>
              <title>{`${t.name} · ${statusText(t, s)}`}</title>
            </circle>
          ))}
          <circle cx={C} cy={C} r={5} className="x-rm-o" />
          <text x={C} y={C - 12} textAnchor="middle" className="x-rm-ol">{o.code}</text>
        </svg>
        <ul className="x-rm-key">
          {rows.length === 0 && <li className="x-rm-none">Pick a jet below to draw its range.</li>}
          {rows.map(({ t, s, color }) => (
            <li key={t.id}>
              <i style={{ borderColor: color, borderStyle: s.kind === "upper" ? "dashed" : "solid", opacity: hasRing(s) ? 1 : 0.35 }} />
              <div>
                <b><Link href={`/aircraft/${t.page}`}>{t.name}</Link></b>
                <span className={hasRing(s) ? "" : "x-rm-no"}>{statusText(t, s)}{hasRing(s) ? ` · reaches ${reach(s.nm)} of ${dests.length} EXJET destinations` : ""}</span>
                {runwayFigs[t.id] && <span className="x-rm-rwy">Runway: {runwayFigs[t.id].takeoffFt.toLocaleString()} ft paved for a full weight takeoff ({runwayFigs[t.id].source})</span>}
                <small>{t.basis}. {t.sourceKind === "maker" ? t.source : `${t.source}, as the maker publishes no current figure`}.{t.note ? ` ${t.note}` : ""}</small>
              </div>
              <button type="button" onClick={() => toggle(t.id)} aria-label={`Remove ${t.name}`}><XI n="x" /></button>
            </li>
          ))}
        </ul>
      </div>

      <div className="x-rm-pick">
        <div className="x-rm-ph"><span className="x-cap">{flat.length} approved {flat.length === 1 ? "type" : "types"}</span><span>Up to {MAX_SEL} at once</span></div>
        {groups.length > 1 ? groups.map((g) => (
          <details key={g.cat.slug} open={g.types.some((t) => sel.includes(t.id)) || undefined}>
            <summary>{g.cat.name}<span>{g.types.length}</span></summary>
            <TypeRows types={g.types} sel={sel} load={load} toggle={toggle} />
          </details>
        )) : <TypeRows types={flat} sel={sel} load={load} toggle={toggle} />}
      </div>

      <p className="x-note x-rm-n">
        Ranges are the makers&apos; published figures with NBAA IFR reserves (zero wind, standard day) at the passengers each figure states, or aviation press figures where the maker publishes none. The ring follows your load only between published payload and range points; past them it is dashed as an upper bound. Winds, weather, runways and the exact aircraft change real range, so the operator confirms final range and any fuel stop on the quote.
      </p>
    </div>
  );
}

function TypeRows({ types, sel, load, toggle }: { types: RangeType[]; sel: string[]; load: Load; toggle: (id: string) => void }) {
  return (
    <ul className="x-rm-rows">
      {types.map((t) => {
        const s = rangeFor(t, load);
        const on = sel.includes(t.id);
        const i = sel.indexOf(t.id);
        return (
          <li key={t.id}>
            <button type="button" aria-pressed={on} onClick={() => toggle(t.id)} className={on ? "x-on" : ""}>
              <i style={on ? { background: COLORS[i % COLORS.length], borderColor: COLORS[i % COLORS.length] } : undefined} />
              <span>{t.name}</span>
              <b className={`x-num${hasRing(s) ? "" : " x-rm-no"}`}>{hasRing(s) ? `${s.kind === "upper" ? "< " : ""}${fmt(s.nm)} nm` : s.kind === "seats" ? `${s.max} seats` : "Too heavy"}</b>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
