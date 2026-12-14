// Ritytan och grafiken för Tinker Lane. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är handpixlad i koden (js/sprites.js) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: vinterpixel, träskyltar med snö på kanten, bärsaftsmålat bo, lyktor i snön.
import { text, textW } from './font.js';
import { SPR } from './sprites.js';

// konceptets palett (#1f2d44 #6f9cc4 #eef4fa #d94f3d #7cbf5a) med toner runt omkring
export const PAL = {
  ink0: '#121a2a', ink1: '#1f2d44', ink2: '#2b3d5a', ink3: '#3d5577', ink4: '#56709a',
  snow: '#eef4fa', ice1: '#d6e5f2', ice2: '#b3cde4', ice3: '#8fb4d6', ice4: '#6f9cc4', ice5: '#4f7aa6',
  wood0: '#e0ab70', wood1: '#bb8048', wood2: '#8a5a32', wood3: '#5e3b22', wood4: '#3b2416',
  red0: '#f4907a', red1: '#d94f3d', red2: '#a8352b', red3: '#6e2220',
  grn0: '#bfe596', grn1: '#7cbf5a', grn2: '#4f8f3a', grn3: '#2e5c2b',
  gold0: '#fff3c2', gold1: '#ffd66e', gold2: '#f2a93a', gold3: '#b8721f',
  berry0: '#ef8fae', berry1: '#c23a62', berry2: '#86223f',
  blue0: '#9aa6e6', blue1: '#5b63b8', blue2: '#3a3f83',
  reed0: '#e2c27a', reed1: '#b8924a', reed2: '#7d6130',
  lamp: '#ffd27a', white: '#ffffff',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
// deterministiskt slumptal 0..1 ur ett heltal
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };

// ---------- sprites: teckenrader + palett, förrenderade ----------
// SPR[namn] = { p: { tecken: färg }, f: [ram, ram …] } där en ram är en lista av strängar ('.' = genomskinligt).
// Färgnycklar kan bytas per anrop (lagfärger): spr(c, 'frog', x, y, { swap: { h: '#d94f3d' } }).
const sprCache = new Map();
function build(name, fi, swap, flip) {
  const s = SPR[name]; if (!s) return null;
  const fr = s.f[Math.max(0, Math.min(fi | 0, s.f.length - 1))];
  if (!fr) { console.warn('sprite saknar ram', name, fi); return null; }
  const h = fr.length, w = Math.max(...fr.map((r) => r.length));
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < fr[y].length; x++) {
    const ch = fr[y][x]; if (ch === '.' || ch === ' ') continue;
    const col = (swap && swap[ch]) || s.p[ch] || PAL[ch];
    if (!col) continue;
    g.fillStyle = col; g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
  }
  return k;
}
export function sprite(name, fi = 0, swap = null, flip = false) {
  const key = name + '|' + fi + '|' + (swap ? JSON.stringify(swap) : '') + '|' + (flip ? 1 : 0);
  let k = sprCache.get(key);
  if (k === undefined) { k = build(name, fi, swap, flip); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => SPR[name]?.f.length || 0;
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.swap || null, !!o.flip);
  if (!k) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  c.drawImage(k, Math.round(o.center ? x - k.width / 2 : x), Math.round(o.center ? y - k.height / 2 : y));
  if (o.alpha != null) c.restore();
}
export const sprSize = (name) => { const k = sprite(name); return k ? { w: k.width, h: k.height } : { w: 0, h: 0 }; };

// ---------- pixelcirklar (förrenderade masker) ----------
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.ceil(r * 2) + 1; k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}

// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px = 0; px < r * 2; px++) {
      const d = Math.hypot(px - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5) k.fillRect(px, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = 0.22 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}

// ---------- snöfall (en lista med flingor som återanvänds) ----------
const flakes = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i * 7 + 1) * 400, y: rnd(i * 13 + 2) * 600, s: 0.4 + rnd(i * 3 + 5) * 0.9, big: rnd(i * 17) > 0.8 }));
export function snowfall(c, x, y, w, h, t, wind = 0, alpha = 0.8) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = alpha;
  for (const f of flakes) {
    const fx = x + ((((f.x + t * (wind * 22 + Math.sin(t * 0.7 + f.y) * 4) * f.s) % w) + w) % w);
    const fy = y + (((f.y + t * 14 * f.s) % h) + h) % h;
    rect(c, fx, fy, f.big ? 2 : 1, f.big ? 2 : 1, PAL.snow);
  }
  c.restore();
}

// ---------- skyltar och rutor ----------
// träskylt med snö på överkanten. kind: 'wood' | 'dark' (natt) | 'ice' (frostig) | 'paper' (snövitt kort)
const PANEL = {
  wood: { a: PAL.wood1, b: PAL.wood2, edge: PAL.wood4, hi: PAL.wood0, lo: PAL.wood3 },
  dark: { a: PAL.ink2, b: PAL.ink1, edge: PAL.ink0, hi: PAL.ink3, lo: PAL.ink0 },
  ice: { a: PAL.ice1, b: PAL.ice2, edge: PAL.ink2, hi: PAL.snow, lo: PAL.ice3 },
  paper: { a: PAL.snow, b: PAL.ice1, edge: PAL.ink2, hi: PAL.white, lo: PAL.ice2 },
};
export function panel(c, x, y, w, h, kind = 'wood', snowy = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.wood;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(10,16,30,0.45)');
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (kind === 'wood') {   // plankor
    for (let py = y + 7; py < y + h - 3; py += 8) { rect(c, x + 1, py, w - 2, 1, K.b); }
    for (let i = 0; i < Math.floor(w / 24); i++) { const hx = x + 6 + rnd(hashStr('k' + x + i + y) & 0xffff) * (w - 12); rect(c, hx, y + 3 + (i * 8) % Math.max(1, h - 6), 2, 1, K.lo); }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (snowy && kind !== 'paper') snowCap(c, x, y, w);
}
// snöhätta: oregelbunden vit kant över en skylt eller knapp
export function snowCap(c, x, y, w, seed = 0) {
  const s = hashStr('cap' + Math.round(x) + ',' + Math.round(y) + ',' + Math.round(w) + seed);
  rect(c, x + 1, y - 1, w - 2, 2, PAL.snow);
  rect(c, x + 2, y - 2, w - 4, 1, PAL.ink0);
  rect(c, x + 2, y - 1, w - 4, 1, PAL.snow);
  for (let i = 0; i < w - 4; i += 3) {
    const v = rnd(s + i);
    if (v > 0.55) { rect(c, x + 2 + i, y - 3, 3, 1, PAL.ink0); rect(c, x + 2 + i, y - 2, 3, 1, PAL.snow); }
    if (v < 0.18 && i > 2 && i < w - 8) { rect(c, x + 2 + i, y + 1, 1, 2, PAL.snow); rect(c, x + 2 + i, y + 3, 1, 1, PAL.ice2); }
  }
  rect(c, x + 2, y, w - 4, 1, PAL.ice1);
}

// en ikon ur sprite-arket (16×16), centrerad i rutan (x,y,16,16)
export function icon(c, name, x, y, o = {}) {
  if (SPR['i_' + name]) { spr(c, 'i_' + name, x, y, o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.gold1 });
}
export { textW };
