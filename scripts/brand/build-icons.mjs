// Builds every small EXJET mark from the Michroma wordmark outlines in
// src/components/brand/lockup-data.ts: favicon, app icons, Safari pinned tab and the social card.
// Spec (docs/brand.md): white wordmark centred on navy #06213E at 66 percent width, as on the
// social profile pictures. Favicon sizes use a wider fill so the letters stay legible.
// Run: node scripts/brand/build-icons.mjs  (then favicon.ico is assembled with ImageMagick)
import fs from "node:fs";
import sharp from "sharp";

const src = fs.readFileSync("src/components/brand/lockup-data.ts", "utf8");
const get = (n) => { const m = src.match(new RegExp(`export const ${n}\\s*=\\s*([^;]+);`)); return JSON.parse(m[1].trim()); };
const WM_D = get("WORDMARK_D"), WM_W = get("WORDMARK_W"), WM_H = get("WORDMARK_H");
const L_W = get("LOCKUP_W"), L_H = get("LOCKUP_H");
const L_WM = get("LOCKUP_WORDMARK_D"), L_TAG = get("LOCKUP_TAGLINE_D"), L_TMD = get("LOCKUP_TM_D");
const NAVY = "#06213E", SILVER = "#9BA6B3";
const r = (n) => Math.round(n * 1000) / 1000;
// Extra weight on EXJET (Dec 20 2026): stroke 2.6 percent of cap height, same colour as the fill.
const BOLD = (c, cap) => ` stroke="${c}" stroke-width="${r(2.6 * cap / 100)}" stroke-linejoin="miter"`;

function iconSvg(size, fill, { rx = 0.1875, bg = NAVY, color = "#FFFFFF" } = {}) {
  const w = size * fill, k = w / WM_W, h = WM_H * k;
  const x = (size - w) / 2, y = (size - h) / 2;
  const rect = bg ? `<rect width="${size}" height="${size}" rx="${r(size * rx)}" fill="${bg}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${rect}<path transform="translate(${r(x)} ${r(y)}) scale(${r(k)})" fill="${color}"${BOLD(color, WM_H)} d="${WM_D}"/></svg>`;
}

const out = (p, s) => { fs.writeFileSync(p, s); console.log("wrote", p); };
// SVG favicon and the brand icon: wordmark on navy.
out("public/favicon.svg", iconSvg(512, 0.82));
out("public/brand/exjet-icon.svg", iconSvg(512, 0.66));
// Safari pinned tab: one colour, no ground.
out("public/safari-pinned-tab.svg", iconSvg(512, 0.92, { bg: null, color: "#000000" }));

const png = async (svg, size, file) => { await sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png().toFile(file); console.log("wrote", file); };
// App icons are full bleed squares; the platforms round the corners themselves.
await png(iconSvg(512, 0.66, { rx: 0 }), 180, "public/apple-touch-icon.png");
await png(iconSvg(512, 0.66, { rx: 0 }), 180, "public/brand/apple-touch-icon.png");
await png(iconSvg(512, 0.66, { rx: 0 }), 192, "public/brand/exjet-app-icon-192.png");
await png(iconSvg(512, 0.66, { rx: 0 }), 512, "public/brand/exjet-app-icon-512.png");
for (const s of [16, 32, 48]) await png(iconSvg(512, 0.86, { rx: 0.125 }), s, `/tmp/fav-${s}.png`);

// Social card 1200 x 630: the G700 hero, a quiet navy ground at the foot for legibility,
// and the EXJET lockup (EXJET over GLOBAL ACCESS ON-DEMAND™), white with the silver tagline.
const W = 1200, H = 630, LW = 360, k = LW / L_W, lx = 72, ly = H - 72 - L_H * k;
const lockup = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="${NAVY}" stop-opacity="0"/><stop offset="1" stop-color="${NAVY}" stop-opacity="0.82"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<g transform="translate(${lx} ${r(ly)}) scale(${r(k)})"><path fill="#FFFFFF"${BOLD("#FFFFFF", 127)} d="${L_WM}"/><path fill="${SILVER}" d="${L_TAG}"/><path fill="${SILVER}" d="${L_TMD}"/></g></svg>`;
await sharp("public/images/hero-g700-2000.webp").resize(W, H, { fit: "cover", position: "centre" })
  .composite([{ input: Buffer.from(lockup), top: 0, left: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toFile("public/brand/exjet-og.jpg");
console.log("wrote public/brand/exjet-og.jpg");
