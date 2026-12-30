import type { CategorySlug } from "./catalog";

// Side profile drawings of the aircraft families EXJET lists, nose left, gear
// up, drawn from a few measured proportions per family (length to fuselage
// height, nose, tail layout, engines, window shape and count). Original
// drawings: no manufacturer artwork or livery is copied. Each layer carries a
// role, and JetArt colours the roles for light or dark backgrounds.

export type Tail = "t" | "cross" | "low";
export type WindowShape = "oval" | "round" | "rect";

export type ProfileSpec = {
  key: string;
  label: string;
  /** Fuselage height over length. */
  h: number;
  /** Nose length over length. */
  nose: number;
  tail: Tail;
  /** Height of the fin above the crown, over length. */
  fin: number;
  /** Fin sweep, 0 upright to 1 strongly swept. */
  sweep: number;
  engines: 0 | 2 | 3;
  /** Engine nacelle length and height, over length and fuselage height. */
  engine: [number, number];
  windows: { n: number; shape: WindowShape; size?: number; pitch?: number; start?: number };
  winglet?: boolean;
  tipTanks?: boolean;
  /** Straight (unswept) wing, as on the Citation CJ family. */
  straightWing?: boolean;
  /** Underwing engines and a low tailplane: airliners. */
  airliner?: boolean;
  freighter?: boolean;
};

const S = (key: string, label: string, p: Omit<ProfileSpec, "key" | "label">): ProfileSpec => ({ key, label, ...p });

export const PROFILES = {
  gulfstreamGiv: S("gulfstream-giv", "Gulfstream GIV and G450", { h: 0.091, nose: 0.085, tail: "t", fin: 0.135, sweep: 0.8, engines: 2, engine: [0.16, 0.66], windows: { n: 6, shape: "oval", size: 1.15, pitch: 0.053, start: 0.255 }, winglet: true }),
  gulfstreamGv: S("gulfstream-gv", "Gulfstream GV and G550", { h: 0.083, nose: 0.08, tail: "t", fin: 0.125, sweep: 0.8, engines: 2, engine: [0.15, 0.66], windows: { n: 7, shape: "oval", size: 1.1, pitch: 0.047, start: 0.25 }, winglet: true }),
  gulfstreamG650: S("gulfstream-g650", "Gulfstream G650 and G700", { h: 0.088, nose: 0.085, tail: "t", fin: 0.12, sweep: 0.85, engines: 2, engine: [0.155, 0.7], windows: { n: 8, shape: "oval", size: 1.3, pitch: 0.045, start: 0.24 }, winglet: true }),
  gulfstreamMid: S("gulfstream-g280", "Gulfstream G200 and G280", { h: 0.1, nose: 0.085, tail: "t", fin: 0.14, sweep: 0.75, engines: 2, engine: [0.16, 0.6], windows: { n: 7, shape: "oval", size: 0.95, pitch: 0.05, start: 0.25 }, winglet: true }),
  challenger300: S("challenger-300", "Challenger 300, 350 and 3500", { h: 0.112, nose: 0.085, tail: "t", fin: 0.145, sweep: 0.7, engines: 2, engine: [0.17, 0.62], windows: { n: 6, shape: "rect", pitch: 0.058, start: 0.26 }, winglet: true }),
  challenger600: S("challenger-600", "Challenger 600 series", { h: 0.108, nose: 0.075, tail: "t", fin: 0.15, sweep: 0.7, engines: 2, engine: [0.17, 0.62], windows: { n: 7, shape: "oval", size: 1.15, pitch: 0.055, start: 0.24 }, winglet: true }),
  challenger850: S("challenger-850", "Challenger 800 and 850", { h: 0.07, nose: 0.06, tail: "t", fin: 0.105, sweep: 0.65, engines: 2, engine: [0.12, 0.72], windows: { n: 13, shape: "round", size: 0.85, pitch: 0.036, start: 0.16 }, winglet: true }),
  global: S("global", "Bombardier Global", { h: 0.086, nose: 0.07, tail: "t", fin: 0.125, sweep: 0.75, engines: 2, engine: [0.145, 0.68], windows: { n: 12, shape: "rect", pitch: 0.037, start: 0.2 }, winglet: true }),
  global7500: S("global-7500", "Global 7500 and 8000", { h: 0.078, nose: 0.065, tail: "t", fin: 0.11, sweep: 0.78, engines: 2, engine: [0.13, 0.7], windows: { n: 16, shape: "rect", pitch: 0.032, start: 0.18 }, winglet: true }),
  citationX: S("citation-x", "Citation X", { h: 0.08, nose: 0.13, tail: "t", fin: 0.15, sweep: 0.95, engines: 2, engine: [0.19, 0.7], windows: { n: 7, shape: "oval", size: 0.95, pitch: 0.047, start: 0.27 }, winglet: true }),
  citationExcel: S("citation-excel", "Citation Excel and XLS", { h: 0.11, nose: 0.1, tail: "cross", fin: 0.15, sweep: 0.55, engines: 2, engine: [0.17, 0.6], windows: { n: 7, shape: "oval", size: 1, pitch: 0.051, start: 0.25 } }),
  citationSovereign: S("citation-sovereign", "Citation Sovereign", { h: 0.1, nose: 0.095, tail: "cross", fin: 0.145, sweep: 0.6, engines: 2, engine: [0.16, 0.6], windows: { n: 8, shape: "oval", size: 0.95, pitch: 0.046, start: 0.24 }, winglet: true }),
  citationLatitude: S("citation-latitude", "Citation Latitude and Longitude", { h: 0.115, nose: 0.09, tail: "t", fin: 0.15, sweep: 0.6, engines: 2, engine: [0.16, 0.6], windows: { n: 7, shape: "oval", size: 1.05, pitch: 0.05, start: 0.25 } }),
  citationIII: S("citation-iii", "Citation III, VI and VII", { h: 0.1, nose: 0.1, tail: "t", fin: 0.15, sweep: 0.65, engines: 2, engine: [0.17, 0.6], windows: { n: 7, shape: "oval", size: 0.9, pitch: 0.05, start: 0.25 } }),
  citationLight: S("citation-light", "Citation CJ and straight wing Citations", { h: 0.115, nose: 0.12, tail: "low", fin: 0.17, sweep: 0.45, engines: 2, engine: [0.17, 0.58], windows: { n: 6, shape: "oval", size: 0.95, pitch: 0.055, start: 0.27 }, straightWing: true }),
  phenom300: S("phenom-300", "Phenom 300", { h: 0.128, nose: 0.095, tail: "t", fin: 0.165, sweep: 0.65, engines: 2, engine: [0.17, 0.58], windows: { n: 6, shape: "oval", size: 1, pitch: 0.054, start: 0.27 }, winglet: true }),
  praetor: S("praetor", "Praetor and Legacy 450/500", { h: 0.108, nose: 0.085, tail: "t", fin: 0.16, sweep: 0.65, engines: 2, engine: [0.16, 0.6], windows: { n: 7, shape: "rect", pitch: 0.052, start: 0.25 }, winglet: true }),
  legacy600: S("legacy-600", "Legacy 600 and 650", { h: 0.077, nose: 0.06, tail: "t", fin: 0.115, sweep: 0.65, engines: 2, engine: [0.13, 0.7], windows: { n: 13, shape: "oval", size: 0.85, pitch: 0.035, start: 0.17 }, winglet: true }),
  learjet: S("learjet", "Learjet", { h: 0.093, nose: 0.12, tail: "t", fin: 0.15, sweep: 0.65, engines: 2, engine: [0.16, 0.56], windows: { n: 7, shape: "oval", size: 0.85, pitch: 0.048, start: 0.26 }, winglet: true }),
  hawker: S("hawker", "Hawker 800 and 900", { h: 0.104, nose: 0.085, tail: "cross", fin: 0.15, sweep: 0.6, engines: 2, engine: [0.15, 0.58], windows: { n: 6, shape: "oval", size: 1, pitch: 0.053, start: 0.25 } }),
  beechjet: S("beechjet", "Beechjet 400 and Hawker 400", { h: 0.11, nose: 0.1, tail: "t", fin: 0.16, sweep: 0.55, engines: 2, engine: [0.16, 0.56], windows: { n: 6, shape: "oval", size: 0.9, pitch: 0.054, start: 0.27 } }),
  falcon2000: S("falcon-2000", "Falcon 2000", { h: 0.11, nose: 0.075, tail: "cross", fin: 0.15, sweep: 0.75, engines: 2, engine: [0.15, 0.62], windows: { n: 7, shape: "rect", pitch: 0.053, start: 0.24 }, winglet: true }),
  falcon900: S("falcon-900", "Falcon 900", { h: 0.1, nose: 0.07, tail: "cross", fin: 0.145, sweep: 0.75, engines: 3, engine: [0.14, 0.58], windows: { n: 10, shape: "rect", pitch: 0.041, start: 0.22 } }),
  falcon50: S("falcon-50", "Falcon 50", { h: 0.106, nose: 0.075, tail: "cross", fin: 0.15, sweep: 0.75, engines: 3, engine: [0.14, 0.56], windows: { n: 7, shape: "rect", pitch: 0.05, start: 0.24 } }),
  falcon20: S("falcon-20", "Falcon 20", { h: 0.106, nose: 0.085, tail: "cross", fin: 0.15, sweep: 0.65, engines: 2, engine: [0.17, 0.56], windows: { n: 7, shape: "rect", pitch: 0.05, start: 0.25 } }),
  falcon7x: S("falcon-7x", "Falcon 6X, 7X and 8X", { h: 0.09, nose: 0.07, tail: "cross", fin: 0.13, sweep: 0.8, engines: 3, engine: [0.13, 0.6], windows: { n: 12, shape: "rect", pitch: 0.037, start: 0.2 }, winglet: true }),
  westwind: S("westwind", "Westwind", { h: 0.1, nose: 0.1, tail: "cross", fin: 0.16, sweep: 0.5, engines: 2, engine: [0.17, 0.56], windows: { n: 6, shape: "oval", size: 0.9, pitch: 0.054, start: 0.27 }, straightWing: true, tipTanks: true }),
  astra: S("astra", "Astra and G100", { h: 0.1, nose: 0.1, tail: "t", fin: 0.155, sweep: 0.55, engines: 2, engine: [0.16, 0.56], windows: { n: 7, shape: "oval", size: 0.9, pitch: 0.05, start: 0.26 } }),
  airliner: S("airliner", "Business airliner", { h: 0.1, nose: 0.06, tail: "low", fin: 0.15, sweep: 0.7, engines: 2, engine: [0.1, 0.75], windows: { n: 24, shape: "round", size: 0.7, pitch: 0.027, start: 0.13 }, winglet: true, airliner: true }),
  freighter: S("freighter", "Freighter", { h: 0.11, nose: 0.06, tail: "low", fin: 0.15, sweep: 0.7, engines: 2, engine: [0.1, 0.75], windows: { n: 0, shape: "round" }, winglet: true, airliner: true, freighter: true }),
} satisfies Record<string, ProfileSpec>;

const BY_TYPE: [RegExp, ProfileSpec][] = [
  [/g\s?-?(700|800|650|500|600)(?!\d)/, PROFILES.gulfstreamG650],
  [/g\s?-?(v|550|5)(?!\d)|gulfstream v\b/, PROFILES.gulfstreamGv],
  [/g\s?-?(iv|ivsp|iv-sp|450|400|350|300)(?!\d)|giv/, PROFILES.gulfstreamGiv],
  [/g\s?-?(200|280|150|100)(?!\d)|galaxy/, PROFILES.gulfstreamMid],
  [/global (7500|8000)/, PROFILES.global7500],
  [/global/, PROFILES.global],
  [/challenger (800|850|870|890)|crj/, PROFILES.challenger850],
  [/challenger (600|601|604|605|650)/, PROFILES.challenger600],
  [/challenger/, PROFILES.challenger300],
  [/citation (x|750|ten)\b|citation x\+/, PROFILES.citationX],
  [/sovereign/, PROFILES.citationSovereign],
  [/latitude|longitude/, PROFILES.citationLatitude],
  [/citation (excel|xls|xl)\b|citation xls\+|560xl/, PROFILES.citationExcel],
  [/citation (iii|vi|vii|650)\b/, PROFILES.citationIII],
  [/citation|cj\d|mustang|m2\b|encore|ultra|bravo/, PROFILES.citationLight],
  [/phenom/, PROFILES.phenom300],
  [/legacy (600|650)|lineage/, PROFILES.legacy600],
  [/praetor|legacy/, PROFILES.praetor],
  [/learjet|lear\b/, PROFILES.learjet],
  [/beechjet|hawker 400|premier/, PROFILES.beechjet],
  [/hawker/, PROFILES.hawker],
  [/falcon (6x|7x|8x|10x)/, PROFILES.falcon7x],
  [/falcon (900|50)\b|falcon 900/, PROFILES.falcon900],
  [/falcon 50/, PROFILES.falcon50],
  [/falcon (2000|1000)|falcon 2000/, PROFILES.falcon2000],
  [/falcon (10|20|100|200)\b|falcon 20/, PROFILES.falcon20],
  [/westwind/, PROFILES.westwind],
  [/astra|g100/, PROFILES.astra],
  [/boeing|bbj|airbus|acj|737|a3\d\d|embraer (17|19)|e-?jet/, PROFILES.airliner],
];

const BY_CATEGORY: Record<CategorySlug, ProfileSpec> = {
  light: PROFILES.phenom300,
  midsize: PROFILES.citationExcel,
  "super-midsize": PROFILES.challenger300,
  heavy: PROFILES.gulfstreamGiv,
  "ultra-long-range": PROFILES.gulfstreamG650,
  vip: PROFILES.airliner,
};

/** The family drawing for a type name, falling back to the category. */
export function profileFor(type?: string | null, category?: CategorySlug | null, kind?: "jet" | "airliner" | "freighter"): ProfileSpec {
  if (kind === "freighter") return PROFILES.freighter;
  if (kind === "airliner") return PROFILES.airliner;
  const t = (type ?? "").toLowerCase().replace(/[-]/g, " ").replace(/\s+/g, " ");
  if (t) {
    // Falcon 50 and 900 share a regex above; pick the shorter body for the 50.
    if (/falcon 50\b/.test(t)) return PROFILES.falcon50;
    const hit = BY_TYPE.find(([re]) => re.test(t));
    if (hit) return hit[1];
  }
  return category ? BY_CATEGORY[category] : PROFILES.challenger300;
}

export type Role = "body" | "shade" | "deep" | "glass" | "line";
export type Layer = { role: Role; d: string };

// Drawing frame: fuselage from x 0 (nose) to 1000 (tail cone), crown at y 0.
// Fin and tailplane may run past 1000.
export const VIEWBOX = "-20 -200 1100 370";

const f = (n: number) => Math.round(n * 10) / 10;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;

function ellipse(cx: number, cy: number, rx: number, ry: number) {
  return `M${pt(cx - rx, cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0Z`;
}

function roundRect(x: number, y: number, w: number, hh: number, r: number) {
  return `M${pt(x + r, y)}H${f(x + w - r)}Q${pt(x + w, y)} ${pt(x + w, y + r)}V${f(y + hh - r)}Q${pt(x + w, y + hh)} ${pt(x + w - r, y + hh)}H${f(x + r)}Q${pt(x, y + hh)} ${pt(x, y + hh - r)}V${f(y + r)}Q${pt(x, y)} ${pt(x + r, y)}Z`;
}

export function drawProfile(p: ProfileSpec): Layer[] {
  const L = 1000;
  const h = p.h * L;
  const nl = p.nose * L;
  const out: Layer[] = [];
  const add = (role: Role, d: string) => out.push({ role, d });

  // Tail cone: the fuselage narrows to a short end face high on the body.
  const coneStart = (p.airliner ? 0.8 : 0.7) * L;
  const endTop = 0.12 * h;
  const endBot = 0.38 * h;

  // Fin: a swept, tapering panel whose root runs along the tail cone.
  const fh = p.fin * L;
  const root0 = (p.airliner ? 0.84 : p.tail === "low" ? 0.83 : 0.845) * L;
  const root1 = 0.99 * L;
  const lean = (0.04 + 0.07 * p.sweep) * L;
  const tipChord = (root1 - root0) * (p.tail === "t" ? 0.62 : 0.5);
  const tipLead = root0 + lean;
  const tipTrail = tipLead + tipChord;
  add("body", `M${pt(root0 - 0.02 * L, 1)}C${pt(root0 + lean * 0.25, -0.05 * fh)} ${pt(tipLead - lean * 0.2, -fh * 0.8)} ${pt(tipLead, -fh)}L${pt(tipTrail, -fh)}L${pt(root1, 0.1 * h)}Z`);
  // Rear panel of the fin in shade, as on the reference drawing.
  const sh0 = tipTrail - tipChord * 0.42;
  add("shade", `M${pt(sh0, -fh)}L${pt(tipTrail, -fh)}L${pt(root1, 0.1 * h)}L${pt(root1 - (tipTrail - sh0) * 1.15, 0.05 * h)}Z`);

  // Tailplane seen edge on: a thin swept slab, tip trailing aft.
  const stab = (x0: number, y: number, len: number) => {
    const th = Math.max(0.011 * L, 0.11 * h);
    const drop = len * 0.07;
    add("body", `M${pt(x0, y)}C${pt(x0 + 0.01 * L, y - th * 0.75)} ${pt(x0 + len * 0.5, y - th * 0.85 - drop * 0.4)} ${pt(x0 + len, y - th * 0.55 - drop)}L${pt(x0 + len + 0.004 * L, y + th * 0.05 - drop)}C${pt(x0 + len * 0.6, y + th * 0.25 - drop * 0.5)} ${pt(x0 + 0.03 * L, y + th * 0.45)} ${pt(x0, y)}Z`);
    add("shade", `M${pt(x0 + len * 0.3, y + th * 0.08)}C${pt(x0 + len * 0.6, y - th * 0.05 - drop * 0.5)} ${pt(x0 + len * 0.85, y - th * 0.18 - drop)} ${pt(x0 + len + 0.004 * L, y + th * 0.05 - drop)}C${pt(x0 + len * 0.6, y + th * 0.25 - drop * 0.5)} ${pt(x0 + len * 0.4, y + th * 0.3)} ${pt(x0 + len * 0.3, y + th * 0.08)}Z`);
  };
  if (p.tail === "t") stab(tipLead - 0.03 * L, -fh + 0.01 * L, Math.min(tipChord + 0.07 * L, 1.07 * L - tipLead));
  if (p.tail === "cross") {
    const k = 0.4;
    stab(root0 + lean * k - 0.03 * L, -fh * k, (root1 - root0) * 0.6 + 0.07 * L);
  }

  // Centre engine of the three engine Falcons: S duct intake ahead of the fin.
  if (p.engines === 3) {
    const x0 = root0 - 0.065 * L;
    const top = -0.5 * h;
    add("body", `M${pt(x0 - 0.01 * L, 2)}C${pt(x0 - 0.006 * L, top * 0.4)} ${pt(x0, top)} ${pt(x0 + 0.02 * L, top)}C${pt(root0 - 0.01 * L, top)} ${pt(root0 + lean * 0.3, top * 1.3)} ${pt(root0 + lean * 0.45, top * 1.7)}L${pt(root0 + 0.08 * L, 2)}Z`);
    add("deep", ellipse(x0 + 0.004 * L, top * 0.52, 0.006 * L, -top * 0.42));
  }

  // Fuselage.
  const tip = 0.66 * h;
  add("body", [
    `M0 ${f(tip)}`,
    `C${pt(0.01 * L, 0.42 * h)} ${pt(nl * 0.4, 0.03 * h)} ${pt(nl * 1.15, 0)}`,
    `L${pt(0.95 * L, 0)}`,
    `C${pt(0.975 * L, 0)} ${pt(0.99 * L, endTop * 0.5)} ${pt(0.997 * L, endTop)}`,
    `C${pt(1.006 * L, endTop + 0.05 * h)} ${pt(1.006 * L, endBot - 0.05 * h)} ${pt(0.997 * L, endBot)}`,
    `C${pt(0.92 * L, 0.46 * h)} ${pt(coneStart + 0.08 * L, h)} ${pt(coneStart - 0.04 * L, h)}`,
    `L${pt(nl * 0.9, h)}`,
    `C${pt(nl * 0.35, h)} ${pt(0.01 * L, 0.86 * h)} 0 ${f(tip)}Z`,
  ].join(""));
  // Shadow under the tail cone.
  add("shade", `M${pt(coneStart - 0.04 * L, h)}C${pt(coneStart + 0.08 * L, h)} ${pt(0.92 * L, 0.46 * h)} ${pt(0.997 * L, endBot)}C${pt(1.003 * L, endBot - 0.03 * h)} ${pt(1.004 * L, endBot - 0.06 * h)} ${pt(1.004 * L, endBot - 0.08 * h)}C${pt(0.92 * L, 0.4 * h)} ${pt(coneStart + 0.1 * L, 0.86 * h)} ${pt(coneStart - 0.04 * L, 0.93 * h)}Z`);

  // Wing to body fairing (a shallow canoe under the centre section).
  const fw0 = (p.airliner ? 0.38 : 0.4) * L;
  const fw1 = (p.airliner ? 0.6 : 0.68) * L;
  const fd = 0.15 * h;
  add("body", `M${pt(fw0, h - 0.03 * h)}C${pt(fw0 + 0.025 * L, h + fd)} ${pt(fw0 + 0.06 * L, h + fd)} ${pt(fw0 + 0.1 * L, h + fd)}L${pt(fw1 - 0.05 * L, h + fd * 0.92)}C${pt(fw1 - 0.015 * L, h + fd * 0.85)} ${pt(fw1 + 0.01 * L, h + fd * 0.2)} ${pt(fw1 + 0.035 * L, h - 0.08 * h)}Z`);

  // Cockpit glazing on the curve of the nose, and the cabin door.
  add("glass", `M${pt(nl * 0.5, 0.3 * h)}C${pt(nl * 0.58, 0.2 * h)} ${pt(nl * 0.68, 0.13 * h)} ${pt(nl * 0.8, 0.1 * h)}L${pt(nl * 0.84, 0.25 * h)}Z`);
  add("glass", `M${pt(nl * 0.9, 0.085 * h)}L${pt(nl * 1.1, 0.065 * h)}L${pt(nl * 1.1, 0.24 * h)}L${pt(nl * 0.93, 0.25 * h)}Z`);
  const door0 = nl * 1.45 + 0.015 * L;
  if (p.freighter) add("line", roundRect(0.15 * L, 0.12 * h, 0.12 * L, 0.6 * h, 0.006 * L));
  else add("line", roundRect(door0, 0.14 * h, 0.03 * L, 0.72 * h, 0.008 * L));

  // Cabin windows on one line, a little above the middle of the body.
  const { n, shape, size = 1, pitch = 0.05, start = 0.25 } = p.windows;
  const wyc = 0.4 * h;
  const scale = Math.min(1.25, 0.095 / Math.max(p.h, 0.07));
  for (let i = 0; i < n; i++) {
    const cx = (start + i * pitch) * L;
    if (shape === "oval") add("glass", ellipse(cx, wyc, 0.0128 * L * size * scale, 0.09 * h * size * scale * (p.h > 0.1 ? 1 : 1.08)));
    else if (shape === "round") { const r = 0.08 * h * size; add("glass", ellipse(cx, wyc, r, r)); }
    else { const w = 0.0095 * L, hh = 0.13 * h; add("glass", roundRect(cx - w, wyc - hh, w * 2, hh * 2, Math.min(w, hh) * 0.55)); }
  }

  // Engines: rear mounted on business jets, under the wing on airliners.
  const [elr, ehr] = p.engine;
  const nacelle = (x0: number, yTop: number, el: number, eh: number) => {
    const x1 = x0 + el;
    const lip = eh * 0.16;
    add("body", `M${pt(x0 + lip, yTop)}L${pt(x1 - el * 0.2, yTop)}C${pt(x1 - el * 0.08, yTop)} ${pt(x1, yTop + eh * 0.18)} ${pt(x1, yTop + eh * 0.3)}L${pt(x1, yTop + eh * 0.7)}C${pt(x1, yTop + eh * 0.82)} ${pt(x1 - el * 0.08, yTop + eh)} ${pt(x1 - el * 0.2, yTop + eh)}L${pt(x0 + lip, yTop + eh)}C${pt(x0 - lip * 0.25, yTop + eh)} ${pt(x0 - lip * 0.25, yTop)} ${pt(x0 + lip, yTop)}Z`);
    add("shade", `M${pt(x0 + el * 0.06, yTop + eh * 0.6)}L${pt(x1 - el * 0.06, yTop + eh * 0.6)}C${pt(x1, yTop + eh * 0.64)} ${pt(x1, yTop + eh * 0.66)} ${pt(x1, yTop + eh * 0.7)}C${pt(x1, yTop + eh * 0.82)} ${pt(x1 - el * 0.08, yTop + eh)} ${pt(x1 - el * 0.2, yTop + eh)}L${pt(x0 + lip, yTop + eh)}C${pt(x0 + lip * 0.2, yTop + eh)} ${pt(x0, yTop + eh * 0.85)} ${pt(x0 + el * 0.06, yTop + eh * 0.6)}Z`);
    // Intake lip and the fan cowl seam.
    add("line", `M${pt(x0 + lip * 1.6, yTop + eh * 0.03)}C${pt(x0 + lip * 1.2, yTop + eh * 0.35)} ${pt(x0 + lip * 1.2, yTop + eh * 0.65)} ${pt(x0 + lip * 1.6, yTop + eh * 0.97)}M${pt(x0 + el * 0.55, yTop + eh * 0.02)}L${pt(x0 + el * 0.55, yTop + eh * 0.98)}`);
    // Exhaust nozzle.
    add("deep", `M${pt(x1, yTop + eh * 0.3)}L${pt(x1 + 0.012 * L, yTop + eh * 0.37)}L${pt(x1 + 0.012 * L, yTop + eh * 0.63)}L${pt(x1, yTop + eh * 0.7)}Z`);
  };
  if (p.airliner) {
    const el = elr * L, eh = ehr * h;
    // Pylon, then the nacelle hanging ahead of and below the wing.
    add("body", `M${pt(0.39 * L, h + fd * 0.9)}L${pt(0.47 * L, h + fd * 0.8)}L${pt(0.44 * L, 0.72 * h + eh * 0.2)}L${pt(0.38 * L, 0.72 * h + eh * 0.2)}Z`);
    nacelle(0.3 * L, 0.72 * h + eh * 0.15, el, eh * 0.8);
  } else if (p.engines) {
    const el = elr * L, eh = ehr * h;
    const x0 = root0 + 0.03 * L - el - (p.engines === 3 ? 0.06 : 0) * L;
    const yTop = -0.15 * h - (eh - 0.62 * h) * 0.45;
    // Pylon, mostly hidden behind the nacelle.
    add("shade", `M${pt(x0 + el * 0.45, yTop + eh * 0.9)}L${pt(x0 + el * 0.95, yTop + eh * 0.9)}L${pt(x0 + el * 1.05, yTop + eh * 1.08)}L${pt(x0 + el * 0.5, yTop + eh * 1.08)}Z`);
    nacelle(x0, yTop, el, eh);
  }

  // Near wing, edge on and nearest the viewer, so drawn over the engine, sweeping back and slightly up to the tip.
  const w0 = (p.straightWing ? 0.46 : 0.44) * L;
  const wTip = (p.straightWing ? 0.64 : p.airliner ? 0.62 : 0.715) * L;
  const wy = h + fd * 0.7;
  const wt = Math.max(0.012 * L, 0.12 * h);
  const rise = (p.straightWing ? 0.12 : 0.28) * h;
  add("body", `M${pt(w0, wy)}C${pt(w0 + 0.02 * L, wy + wt * 0.6)} ${pt(wTip - 0.1 * L, wy + wt * 0.2 - rise * 0.6)} ${pt(wTip, wy - rise)}L${pt(wTip + 0.006 * L, wy - rise - wt * 0.55)}C${pt(wTip - 0.1 * L, wy - rise * 0.6 - wt * 0.5)} ${pt(w0 + 0.05 * L, wy - wt * 0.55)} ${pt(w0, wy)}Z`);
  add("shade", `M${pt(w0 + 0.03 * L, wy + wt * 0.25)}C${pt(w0 + 0.12 * L, wy + wt * 0.25 - rise * 0.2)} ${pt(wTip - 0.08 * L, wy - rise * 0.6)} ${pt(wTip, wy - rise)}L${pt(wTip - 0.012 * L, wy - rise - wt * 0.05)}C${pt(wTip - 0.1 * L, wy - rise * 0.62 - wt * 0.1)} ${pt(w0 + 0.1 * L, wy - wt * 0.05)} ${pt(w0 + 0.03 * L, wy + wt * 0.25)}Z`);
  if (p.winglet) {
    const wh = (p.airliner ? 0.8 : 0.7) * h;
    const bx = wTip - 0.03 * L;
    const by = wy - rise - wt * 0.2;
    add("body", `M${pt(bx, by)}L${pt(bx + 0.045 * L, by - wh)}L${pt(bx + 0.062 * L, by - wh - 0.003 * L)}L${pt(bx + 0.045 * L, by - wt * 0.3)}Z`);
    add("shade", `M${pt(bx + 0.03 * L, by - 0.2 * wh)}L${pt(bx + 0.054 * L, by - wh)}L${pt(bx + 0.062 * L, by - wh - 0.003 * L)}L${pt(bx + 0.045 * L, by - wt * 0.3)}Z`);
  }
  if (p.tipTanks) {
    const cx = wTip, cy = wy - rise - wt * 0.2;
    add("body", `M${pt(cx - 0.065 * L, cy)}C${pt(cx - 0.05 * L, cy - 0.17 * h)} ${pt(cx + 0.05 * L, cy - 0.17 * h)} ${pt(cx + 0.075 * L, cy - 0.02 * h)}C${pt(cx + 0.05 * L, cy + 0.14 * h)} ${pt(cx - 0.05 * L, cy + 0.15 * h)} ${pt(cx - 0.065 * L, cy)}Z`);
  }

  // Low tailplane on the tail cone (Citation CJ, airliners), drawn on top.
  if (p.tail === "low") stab(root0 + 0.01 * L, (p.airliner ? 0.22 : 0.18) * h, (root1 - root0) * 0.75 + 0.06 * L);

  return out;
}
