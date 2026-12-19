// Ritytan och grafiken för Tinker Lane. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// Allt ritas i koden med pixlar (rect, disc, linjer) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: regnblå kullerstensgata, orangea verkstadslampor, mässingsskyltar med nitar och etiketter på trälådor.
import { text, textW } from './font.js';

// Drömgården-stilen (D:\GamesProjects\grafikstilar\dromgarden): varma ramper ljus → mörk, kontur #2a1c1e, gräddvitt.
// Nycklarna är kvar från första versionen; tonerna är Drömgårdens ramper (skiffer/vatten för regnet, gul för lamporna,
// sand för mässingen, trä, papper, röd, gräs, lila, sten). Konturen blir sel-out i selout() nedan.
export const PAL = {
  ink0: '#2a1c1e', ink1: '#3e2c2c', ink2: '#56403a', ink3: '#76604f', ink4: '#9c8670',
  rain0: '#1c2a3e', rain1: '#263850', rain2: '#364e68', rain3: '#4e6e86', rain4: '#6a8ea4', rain5: '#8cb0c0',
  lamp0: '#fff0a0', lamp1: '#f6d050', lamp2: '#e8a03c', lamp3: '#b8702a', lamp4: '#74482c',
  brass0: '#f2dca0', brass1: '#e2c27e', brass2: '#c8a062', brass3: '#a07c48', brass4: '#74482c',
  wood0: '#e8b878', wood1: '#c98e52', wood2: '#a46a3a', wood3: '#7c4a2a', wood4: '#56321e',
  cream: '#f2e0b8', paper: '#fff4dc', cream2: '#e0c890', cream3: '#c8a468',
  red0: '#ff9a84', red1: '#e8604c', red2: '#c23e3a',
  grn0: '#a8d65a', grn1: '#86c04a', grn2: '#4c8a36', grn3: '#386c2e',
  rose0: '#ffc8c0', rose1: '#ec8c8c', rose2: '#b25466',
  teal0: '#a8e4d8', teal1: '#5cb4a8', teal2: '#3a7c78',
  plum0: '#e0b8f0', plum1: '#a874d0', plum2: '#7a4ca8',
  sky0: '#a8e4f0', sky1: '#6cc4e4',
  grey0: '#d8d0c0', grey1: '#b0a898', grey2: '#8a8278', grey3: '#645e58',
  white: '#fff8ec', black: '#2a1c1e',
};
export const SHADOW = 'rgba(30,26,20,0.26)';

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
  V.h44 = Math.ceil(44 * dpr / S);   // 44 punkter (Apples minsta tryckyta) i spelets bildpunkter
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
// En duk med c.__z = z ritar i förstorade koordinater men i vanlig pixelstorlek: bänken (steps.js) ritar saken i sina
// 96-rutans koordinater, och varje bildpunkt blir ändå en bildpunkt på skärmen (Drömgården-regel 1: en pixelstorlek).
const Z = (c) => c.__z || 0;
const zx = (v, z) => Math.round(v * z);
export function rect(c, x, y, w, h, col) {
  if (w <= 0 || h <= 0) return; c.fillStyle = col;
  const z = Z(c);
  if (z) { const X = zx(x, z), Y = zx(y, z); c.fillRect(X, Y, Math.max(1, zx(x + w, z) - X), Math.max(1, zx(y + h, z) - Y)); return; }
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// hål och bortskuret: tar bort det som ritats (på bänkens genomskinliga duk syns bänken igenom)
export function clear(c, x, y, w, h) { c.save(); c.globalCompositeOperation = 'destination-out'; rect(c, x, y, w, h, '#000'); c.restore(); }
export function hole(c, cx, cy, r) { c.save(); c.globalCompositeOperation = 'destination-out'; disc(c, cx, cy, r, '#000'); c.restore(); }
export function px(c, x, y, col) { const z = Z(c); if (z) { rect(c, x, y, 1, 1, col); return; } c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
// deterministiskt slumptal 0..1 ur ett heltal
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// pixellinje (Bresenham), tjocklek w
export function line(c, x0, y0, x1, y1, col, w = 1) {
  const z = Z(c);
  if (z) { x0 *= z; y0 *= z; x1 *= z; y1 *= z; w = w <= 1 ? 1 : Math.round(w * z); }
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy, n = 0;
  c.fillStyle = col;
  const o = Math.floor(w / 2);
  for (;;) {
    c.fillRect(x0 - o, y0 - o, w, w);
    if ((x0 === x1 && y0 === y1) || n++ > 2000) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

// ---------- pixelcirklar och ellipser (förrenderade masker) ----------
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const z = Z(c); if (z) { cx *= z; cy *= z; r = Math.round(r * z * 2) / 2; }
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.max(1, Math.ceil(r * 2) + 1); k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}
// ring med kontur: ytterkant ink0, fyllning col
export function ball(c, cx, cy, r, col, edge = PAL.ink0) {
  const z = Z(c);
  if (z) { c.__z = 0; try { disc(c, cx * z, cy * z, r * z + 1, edge); disc(c, cx * z, cy * z, r * z, col); } finally { c.__z = z; } return; }
  disc(c, cx, cy, r + 1, edge); disc(c, cx, cy, r, col);
}
const ells = new Map();
export function ellipse(c, cx, cy, rx, ry, col) {
  const z = Z(c); if (z) { cx *= z; cy *= z; rx = Math.round(rx * z * 2) / 2; ry = Math.round(ry * z * 2) / 2; }
  const key = rx + ',' + ry + col;
  let k = ells.get(key);
  if (!k) {
    const w = Math.ceil(rx * 2) + 1, h = Math.ceil(ry * 2) + 1; k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d'); g.fillStyle = col;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x + 0.5 - w / 2) / rx) ** 2 + ((y + 0.5 - h / 2) / ry) ** 2 <= 1) g.fillRect(x, y, 1, 1);
    ells.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}
// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.lamp1, strength = 1) {
  const z = Z(c); if (z) { x *= z; y *= z; r *= z; }
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    // tre platta ringar: ljusare mot mitten, hårda pixelkanter
    for (const [f, a] of [[1, 0.35], [0.68, 0.35], [0.4, 0.4]]) {
      const rr = r * f; k.globalAlpha = a;
      for (let py = 0; py < r * 2; py++) for (let px2 = 0; px2 < r * 2; px2++) if (Math.hypot(px2 - r + 0.5, (py - r + 0.5) * 1.15) < rr) k.fillRect(px2, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = 0.22 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}
// rastrerad halvskugga över en yta (för smuts, skymning)
export function dither(c, x, y, w, h, col, level = 8) {
  const z = Z(c); if (z) { x = Math.round(x * z); y = Math.round(y * z); w = Math.round(w * z); h = Math.round(h * z); }
  c.fillStyle = col;
  for (let py = 0; py < h; py++) for (let px2 = 0; px2 < w; px2++) if (BAYER[((x + px2) & 3) + (((y + py) & 3) * 4)] < level) c.fillRect(Math.round(x + px2), Math.round(y + py), 1, 1);
}

// ---------- regn (en lista med droppar som återanvänds) ----------
const drops = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i * 7 + 1) * 400, y: rnd(i * 13 + 2) * 700, s: 0.7 + rnd(i * 3 + 5) * 0.6, l: 3 + Math.floor(rnd(i * 17) * 4) }));
let snow = false;
export const setSnow = (b) => { snow = !!b; };
export const snowing = () => snow;
export function rainfall(c, x, y, w, h, t, alpha = 0.55, col = PAL.rain5) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (snow) {
    // Vinterveckan: flingor på 1–2 bildpunkter som singlar ner och driver i sidled
    c.globalAlpha = Math.min(1, alpha + 0.3); c.fillStyle = '#fff8ec';
    for (const d of drops) {
      const fx = x + ((((d.x + Math.sin(t * 1.3 + d.y) * 6 - t * 6 * d.s) % w) + w) % w);
      const fy = y + (((d.y + t * 22 * d.s) % (h + 20)) + h + 20) % (h + 20) - 10;
      const z = d.l > 4 ? 2 : 1; c.fillRect(Math.round(fx), Math.round(fy), z, z);
    }
    c.restore(); return;
  }
  c.globalAlpha = alpha; c.fillStyle = col;
  for (const d of drops) {
    const fx = x + ((((d.x - t * 18 * d.s) % w) + w) % w);
    const fy = y + (((d.y + t * 150 * d.s) % (h + 20)) + h + 20) % (h + 20) - 10;
    c.fillRect(Math.round(fx), Math.round(fy), 1, d.l);
  }
  c.restore();
}

// ---------- skyltar och rutor ----------
// kind: 'brass' (mässingsskylt med nitar) | 'crate' (trälåda med pappersetikett) | 'paper' (gräddvitt kort) | 'dark' (kväll) | 'wood'
const PANEL = {
  brass: { a: PAL.brass2, b: PAL.brass3, edge: PAL.brass4, hi: PAL.brass0, lo: PAL.brass3 },
  crate: { a: PAL.wood1, b: PAL.wood2, edge: PAL.wood4, hi: PAL.wood0, lo: PAL.wood3 },
  wood: { a: PAL.wood1, b: PAL.wood2, edge: PAL.wood4, hi: PAL.wood0, lo: PAL.wood3 },
  paper: { a: PAL.paper, b: PAL.cream, edge: PAL.wood3, hi: PAL.white, lo: PAL.cream2 },
  dark: { a: '#e8d6b0', b: '#d8c8ac', edge: PAL.wood3, hi: '#f2e0b8', lo: '#c8a468' },
  lamp: { a: PAL.lamp2, b: PAL.lamp3, edge: PAL.lamp4, hi: PAL.lamp0, lo: PAL.lamp3 },
};
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.brass4); px(c, x, y, PAL.brass0); }
export function panel(c, x, y, w, h, kind = 'crate') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.crate;
  rect(c, x + 2, y + h, w - 2, 2, SHADOW);
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (kind === 'crate' || kind === 'wood') {   // plankor och spikar
    for (let py = y + 9; py < y + h - 3; py += 10) rect(c, x + 1, py, w - 2, 1, K.b);
    for (let py = y + 4; py < y + h - 3; py += 10) { rect(c, x + 3, py, 1, 1, PAL.grey2); rect(c, x + w - 4, py, 1, 1, PAL.grey2); }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (kind === 'brass' && w > 14 && h > 10) { rivet(c, x + 3, y + 3); rivet(c, x + w - 5, y + 3); rivet(c, x + 3, y + h - 5); rivet(c, x + w - 5, y + h - 5); }
  if ((kind === 'paper' || kind === 'dark') && w > 16 && h > 12) for (const [cx, cy, sx, sy] of [[x + 3, y + 3, 1, 1], [x + w - 4, y + 3, -1, 1], [x + 3, y + h - 4, 1, -1], [x + w - 4, y + h - 4, -1, -1]]) { rect(c, cx, cy, 1, 1, K.lo); rect(c, cx + sx, cy, 1, 1, K.lo); rect(c, cx, cy + sy, 1, 1, K.lo); }
}
// pappersetikett (som på en trälåda): gräddvit med snöre-hål
export function label(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.wood4); rect(c, x + 1, y + 1, w - 2, h - 2, PAL.paper); rect(c, x + 1, y + h - 2, w - 2, 1, PAL.cream2);
}

// ---------- ikoner (16×16), ritade i koden ----------
export function icon(c, name, x, y, o = {}) {
  const f = ICONS[name];
  x = Math.round(x); y = Math.round(y);
  if (f) {
    c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
    if (c.__z) f(c, x, y, o); else sprite(c, x, y, 20, 20, 2, 2, (g, ax, ay) => f(g, ax, ay, o), 'i:' + name + (o.col || ''));
    c.restore(); return;
  }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, String(name)[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.brass1 });
}
const I = PAL;
export const ICONS = {
  coin: (c, x, y) => { ball(c, x + 8, y + 8, 6, I.brass2); disc(c, x + 8, y + 8, 4, I.brass1); rect(c, x + 7, y + 5, 2, 6, I.brass3); rect(c, x + 5, y + 5, 2, 1, I.brass0); },
  flame: (c, x, y) => { disc(c, x + 8, y + 10, 5, I.ink0); disc(c, x + 8, y + 10, 4, I.lamp2); rect(c, x + 7, y + 2, 2, 5, I.lamp2); rect(c, x + 6, y + 4, 1, 3, I.ink0); rect(c, x + 9, y + 3, 1, 4, I.ink0); disc(c, x + 8, y + 11, 2, I.lamp0); },
  gift: (c, x, y) => { rect(c, x + 2, y + 6, 12, 9, I.ink0); rect(c, x + 3, y + 7, 10, 7, I.red1); rect(c, x + 7, y + 6, 2, 9, I.brass1); rect(c, x + 2, y + 6, 12, 2, I.red2); rect(c, x + 4, y + 2, 3, 4, I.brass1); rect(c, x + 9, y + 2, 3, 4, I.brass1); rect(c, x + 7, y + 4, 2, 2, I.brass3); },
  gear: (c, x, y, o) => { const col = o.col || I.brass2; for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; rect(c, x + 7 + Math.round(Math.cos(ang) * 6), y + 7 + Math.round(Math.sin(ang) * 6), 2, 2, I.ink0); } ball(c, x + 8, y + 8, 5, col); disc(c, x + 8, y + 8, 2, I.ink0); rect(c, x + 5, y + 5, 2, 1, I.brass0); },
  glue: (c, x, y) => { rect(c, x + 4, y + 3, 8, 11, I.ink0); rect(c, x + 5, y + 4, 6, 9, I.brass1); rect(c, x + 5, y + 7, 6, 3, I.lamp2); rect(c, x + 6, y + 1, 4, 3, I.ink0); rect(c, x + 7, y + 1, 2, 2, I.grey0); rect(c, x + 5, y + 4, 1, 8, I.brass0); },
  bell: (c, x, y) => { disc(c, x + 8, y + 8, 6, I.ink0); disc(c, x + 8, y + 8, 5, I.brass2); rect(c, x + 2, y + 11, 12, 3, I.ink0); rect(c, x + 3, y + 11, 10, 2, I.brass1); rect(c, x + 7, y + 13, 2, 2, I.ink0); rect(c, x + 7, y + 1, 2, 2, I.ink0); rect(c, x + 5, y + 5, 2, 2, I.brass0); },
  bell_off: (c, x, y) => { ICONS.bell(c, x, y); line(c, x + 2, y + 2, x + 14, y + 14, I.red1, 2); },
  music: (c, x, y) => { rect(c, x + 5, y + 2, 2, 10, I.ink0); rect(c, x + 11, y + 1, 2, 9, I.ink0); rect(c, x + 5, y + 2, 8, 2, I.ink0); ball(c, x + 4, y + 12, 2, I.brass2); ball(c, x + 10, y + 10, 2, I.brass2); },
  music_off: (c, x, y) => { ICONS.music(c, x, y); line(c, x + 2, y + 2, x + 14, y + 14, I.red1, 2); },
  sound: (c, x, y) => { rect(c, x + 2, y + 6, 4, 5, I.ink0); rect(c, x + 3, y + 7, 2, 3, I.brass1); for (let i = 0; i < 4; i++) rect(c, x + 6 + i, y + 6 - i, 1, 5 + i * 2, I.ink0); rect(c, x + 12, y + 5, 1, 7, I.brass2); rect(c, x + 14, y + 3, 1, 11, I.brass2); },
  sound_off: (c, x, y) => { ICONS.sound(c, x, y); line(c, x + 2, y + 2, x + 14, y + 14, I.red1, 2); },
  language: (c, x, y) => { ball(c, x + 8, y + 8, 6, I.sky1); rect(c, x + 2, y + 8, 12, 1, I.ink0); rect(c, x + 8, y + 2, 1, 12, I.ink0); ellipse(c, x + 8, y + 8, 3, 6, I.sky1); rect(c, x + 8, y + 2, 1, 12, I.ink0); },
  friends: (c, x, y) => { ball(c, x + 5, y + 6, 3, I.rose1); ball(c, x + 11, y + 6, 3, I.teal1); rect(c, x + 1, y + 10, 8, 5, I.ink0); rect(c, x + 2, y + 11, 6, 4, I.rose1); rect(c, x + 7, y + 10, 8, 5, I.ink0); rect(c, x + 8, y + 11, 6, 4, I.teal1); },
  share: (c, x, y) => { rect(c, x + 3, y + 7, 10, 8, I.ink0); rect(c, x + 4, y + 8, 8, 6, I.paper); rect(c, x + 7, y + 2, 2, 9, I.ink0); rect(c, x + 5, y + 3, 6, 2, I.ink0); rect(c, x + 6, y + 2, 4, 1, I.ink0); },
  restore: (c, x, y) => { for (let a = 0; a < 26; a++) { const ang = a / 26 * Math.PI * 1.6 - 0.3; rect(c, x + 7 + Math.round(Math.cos(ang) * 5), y + 7 + Math.round(Math.sin(ang) * 5), 2, 2, I.ink0); } rect(c, x + 11, y + 1, 4, 2, I.ink0); rect(c, x + 13, y + 1, 2, 4, I.ink0); },
  rate: (c, x, y) => { text(c, '★', x + 1, y + 4, { color: I.brass1, outline: I.ink0 }); },
  info: (c, x, y) => { ball(c, x + 8, y + 8, 6, I.rain3); rect(c, x + 7, y + 7, 2, 5, I.paper); rect(c, x + 7, y + 4, 2, 2, I.paper); },
  more: (c, x, y) => { for (let i = 0; i < 4; i++) { const bx = x + 2 + (i % 2) * 7, by = y + 2 + Math.floor(i / 2) * 7; rect(c, bx, by, 6, 6, I.ink0); rect(c, bx + 1, by + 1, 4, 4, [I.lamp2, I.teal1, I.rose1, I.brass1][i]); } },
  play: (c, x, y) => { for (let i = 0; i < 6; i++) rect(c, x + 5 + i, y + 3 + i, 1, 11 - i * 2, I.ink0); for (let i = 0; i < 4; i++) rect(c, x + 6 + i, y + 5 + i, 1, 7 - i * 2, I.lamp2); },
  close: (c, x, y) => { line(c, x + 4, y + 4, x + 11, y + 11, I.paper, 2); line(c, x + 11, y + 4, x + 4, y + 11, I.paper, 2); },
  check: (c, x, y) => { line(c, x + 3, y + 8, x + 6, y + 11, I.grn2, 2); line(c, x + 6, y + 11, x + 12, y + 4, I.grn2, 2); },
  lock: (c, x, y) => { rect(c, x + 3, y + 7, 10, 8, I.ink0); rect(c, x + 4, y + 8, 8, 6, I.brass2); rect(c, x + 5, y + 2, 6, 6, I.ink0); rect(c, x + 6, y + 3, 4, 4, I.rain3); rect(c, x + 7, y + 10, 2, 3, I.ink0); },
  card: (c, x, y) => { rect(c, x + 1, y + 3, 14, 10, I.ink0); rect(c, x + 2, y + 4, 12, 8, I.paper); rect(c, x + 4, y + 6, 4, 3, I.rose1); rect(c, x + 9, y + 6, 4, 1, I.cream3); rect(c, x + 9, y + 8, 3, 1, I.cream3); },
  workshop: (c, x, y) => { rect(c, x + 2, y + 6, 12, 9, I.ink0); rect(c, x + 3, y + 7, 10, 7, I.wood1); for (let i = 0; i < 6; i++) rect(c, x + 2 + i, y + 6 - i, 12 - i * 2, 1, I.ink0); rect(c, x + 4, y + 2, 8, 4, I.red1); rect(c, x + 6, y + 9, 4, 5, I.lamp1); },
  lane: (c, x, y) => { rect(c, x + 1, y + 4, 6, 11, I.ink0); rect(c, x + 2, y + 5, 4, 9, I.rose1); rect(c, x + 9, y + 2, 6, 13, I.ink0); rect(c, x + 10, y + 3, 4, 11, I.teal1); rect(c, x + 3, y + 7, 2, 2, I.lamp1); rect(c, x + 11, y + 5, 2, 2, I.lamp1); rect(c, x + 11, y + 9, 2, 2, I.lamp1); },
  shop: (c, x, y) => { rect(c, x + 2, y + 5, 12, 10, I.ink0); rect(c, x + 3, y + 6, 10, 8, I.brass2); rect(c, x + 5, y + 2, 6, 4, I.ink0); rect(c, x + 6, y + 3, 4, 3, I.brass2); rect(c, x + 3, y + 9, 10, 1, I.brass3); rect(c, x + 7, y + 8, 2, 3, I.ink0); },
  menu: (c, x, y) => { for (let i = 0; i < 3; i++) { rect(c, x + 2, y + 3 + i * 4, 12, 3, I.ink0); rect(c, x + 3, y + 4 + i * 4, 10, 1, I.cream); } },
  star: (c, x, y) => { text(c, '★', x + 1, y + 4, { color: I.brass1, outline: I.ink0 }); },
  rare: (c, x, y) => { ICONS.gear(c, x, y, { col: I.teal1 }); rect(c, x + 3, y + 3, 1, 1, I.white); rect(c, x + 13, y + 12, 1, 1, I.white); },
  bench: (c, x, y) => { rect(c, x + 1, y + 6, 14, 4, I.ink0); rect(c, x + 2, y + 7, 12, 2, I.wood0); rect(c, x + 2, y + 10, 2, 5, I.ink0); rect(c, x + 12, y + 10, 2, 5, I.ink0); rect(c, x + 5, y + 3, 6, 3, I.ink0); rect(c, x + 6, y + 4, 4, 2, I.brass2); },
  toolbox: (c, x, y) => { rect(c, x + 1, y + 6, 14, 9, I.ink0); rect(c, x + 2, y + 7, 12, 7, I.red1); rect(c, x + 2, y + 9, 12, 1, I.red2); rect(c, x + 5, y + 3, 6, 4, I.ink0); rect(c, x + 6, y + 4, 4, 2, I.red1); rect(c, x + 7, y + 9, 2, 2, I.brass1); },
  crate: (c, x, y) => { rect(c, x + 1, y + 4, 14, 11, I.ink0); rect(c, x + 2, y + 5, 12, 9, I.wood1); rect(c, x + 2, y + 9, 12, 1, I.wood3); rect(c, x + 4, y + 7, 8, 5, I.paper); rect(c, x + 7, y + 2, 2, 3, I.red1); },
};

// ---------- sel-out (Drömgården-regel 4) ----------
// Konturen ritas som PAL.ink0 och görs här om till en mörkare ton av grannfärgen (grannen × 0,42, 40 % mot #2a1c1e),
// precis som P.kontur() i Drömgårdens kit.js. En kontur som ligger dubbelt mot det genomskinliga tunnas till 1 bildpunkt.
// Körs på en genomskinlig duk med bara föremål och figurer (bänken, figurerna, ikonerna), aldrig på bakgrunden.
const KR = 0x2a, KG = 0x1c, KB = 0x1e;
// Bildpunkterna läses som 32-bitarstal (little endian: 0xAABBGGRR). Buffertarna återanvänds mellan bildrutorna.
let BUF = { n: 0 };
const isKv = (v) => (v >>> 24) > 200 && Math.abs((v & 255) - KR) < 6 && Math.abs(((v >> 8) & 255) - KG) < 6 && Math.abs(((v >> 16) & 255) - KB) < 6;
const selv = (v) => { const r = (v & 255) * 0.252 + KR * 0.4, g = ((v >> 8) & 255) * 0.252 + KG * 0.4, b = ((v >> 16) & 255) * 0.252 + KB * 0.4; return (255 << 24 | (b << 16) | (g << 8) | r) >>> 0; };
export function selout(cv2, x0 = 0, y0 = 0, w = cv2.width, h = cv2.height, shade = true) {
  if (w <= 0 || h <= 0) return;
  const g = cv2.getContext('2d', { willReadFrequently: true });
  const im = g.getImageData(x0, y0, w, h);
  const n = w * h, out = new Uint32Array(im.data.buffer);
  if (BUF.n < n) BUF = { n, src: new Uint32Array(n), t: new Uint8Array(n), up: new Uint16Array(n), dn: new Uint16Array(n), lf: new Uint16Array(n), rt: new Uint16Array(n) };
  const src = BUF.src, T = BUF.t;   // T: 0 genomskinlig/halv, 1 fyllning, 2 kontur
  src.set(out.subarray(0, n));
  // gränsruta för det som är ritat (det mesta av bänken är genomskinligt)
  let bx0 = w, by0 = h, bx1 = -1, by1 = -1;
  for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) { const v = src[o + x], a = v >>> 24; if (a === 0) { T[o + x] = 0; continue; } T[o + x] = a > 200 ? (isKv(v) ? 2 : (a > 250 ? 1 : 3)) : 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } }
  if (bx1 < 0) return;
  bx0 = Math.max(0, bx0 - 1); by0 = Math.max(0, by0 - 1); bx1 = Math.min(w - 1, bx1 + 1); by1 = Math.min(h - 1, by1 + 1);
  const fillAt = (k) => T[k] === 1 || T[k] === 3;
  const touchFill = (x, y) => { const k = y * w + x; return (x + 1 < w && fillAt(k + 1)) || (x > 0 && fillAt(k - 1)) || (y + 1 < h && fillAt(k + w)) || (y > 0 && fillAt(k - w)); };
  const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]];
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    const k = y * w + x, t = T[k];
    if (t === 0) {
      // fyllning som rör det genomskinliga direkt (skärvornas snittkanter) får en kontur utanför, som P.kontur()
      if (src[k] >>> 24 > 40) continue;
      let j = -1;
      if (x + 1 < w && T[k + 1] === 1) j = k + 1; else if (x > 0 && T[k - 1] === 1) j = k - 1; else if (y + 1 < h && T[k + w] === 1) j = k + w; else if (y > 0 && T[k - w] === 1) j = k - w;
      if (j >= 0) out[k] = selv(src[j]);
      continue;
    }
    if (t !== 2) continue;
    // konturen: en mörkare ton av närmaste fyllning (saknas den är det ett streck/linjeikon och lämnas)
    let nb = -1;
    for (const [dx, dy] of N8) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (fillAt(j)) { nb = j; break; } }
    if (nb < 0) continue;
    // dubbel kontur mot det genomskinliga: den yttre raden tas bort (bara när den inre ligger mot en fyllning)
    const outside = (x + 1 >= w || T[k + 1] === 0) || (x === 0 || T[k - 1] === 0) || (y + 1 >= h || T[k + w] === 0) || (y === 0 || T[k - w] === 0);
    if (outside && !touchFill(x, y)) {
      let inner = false;
      if (x + 1 < w && T[k + 1] === 2 && touchFill(x + 1, y)) inner = true; else if (x > 0 && T[k - 1] === 2 && touchFill(x - 1, y)) inner = true;
      else if (y + 1 < h && T[k + w] === 2 && touchFill(x, y + 1)) inner = true; else if (y > 0 && T[k - w] === 2 && touchFill(x, y - 1)) inner = true;
      if (inner) { out[k] = 0; continue; }
    }
    out[k] = selv(src[nb]);
  }
  // ljuset uppifrån vänster (Drömgården-regel 3): ljus kant upptill/till vänster, skuggzon nedtill/till höger
  if (shade) {
    const { up, dn, lf, rt } = BUF;
    for (let x = bx0; x <= bx1; x++) { let r = 0; for (let y = by0; y <= by1; y++) { const k = y * w + x; r = T[k] === 1 ? r + 1 : 0; up[k] = r; } r = 0; for (let y = by1; y >= by0; y--) { const k = y * w + x; r = T[k] === 1 ? r + 1 : 0; dn[k] = r; } }
    for (let y = by0; y <= by1; y++) { let r = 0; const o = y * w; for (let x = bx0; x <= bx1; x++) { const k = o + x; r = T[k] === 1 ? r + 1 : 0; lf[k] = r; } r = 0; for (let x = bx1; x >= bx0; x--) { const k = o + x; r = T[k] === 1 ? r + 1 : 0; rt[k] = r; } }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const k = y * w + x;
      if (T[k] !== 1) continue;
      const th = up[k] + dn[k] - 1, tw = lf[k] + rt[k] - 1;
      if (th < 3 && tw < 3) continue;
      let f = 0;
      if ((th >= 3 && up[k] === 1) || (tw >= 3 && lf[k] === 1)) f = 0.42;
      else if ((th >= 3 && dn[k] === 1) || (tw >= 3 && rt[k] === 1)) f = -0.34;
      else if ((th >= 10 && dn[k] <= Math.max(2, Math.round(th * 0.18))) || (tw >= 10 && rt[k] <= Math.max(2, Math.round(tw * 0.14)))) f = -0.16;
      else if ((th >= 12 && up[k] <= 3) && (tw >= 12 && lf[k] <= Math.round(tw * 0.35))) f = 0.16;
      if (!f) continue;
      const v = out[k]; let r = v & 255, gg = (v >> 8) & 255, b = (v >> 16) & 255;
      if (f > 0) { r += (255 - r) * f; gg += (248 - gg) * f; b += (236 - b) * f * 0.95; }
      else { const m = 1 + f; r = r * m + 30 * -f * 0.3; gg = gg * (m - 0.03) + 26 * -f * 0.3; b = b * (m - 0.05) + 20 * -f * 0.3; }
      out[k] = ((v >>> 24) << 24 | (Math.round(b) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
    }
  }
  g.putImageData(im, x0, y0);
}
// En figur eller ett föremål ritat via en egen genomskinlig duk med sel-out. draw(g, ax, ay) ritar som vanligt med
// (ax, ay) som sin punkt; duken är w×h med punkten på (ax, ay). key ≠ null cachar resultatet (ikoner, tummar).
const spriteCache = new Map();
let tmp = null;
export function sprite(c, x, y, w, h, ax, ay, draw, key = null) {
  let k = key != null ? spriteCache.get(key) : null;
  if (!k) {
    k = key != null ? document.createElement('canvas') : (tmp || (tmp = document.createElement('canvas')));
    if (k.width !== w || k.height !== h) { k.width = w; k.height = h; }
    const g = k.getContext('2d'); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
    draw(g, ax, ay);
    selout(k);
    if (key != null) spriteCache.set(key, k);
  }
  c.drawImage(k, Math.round(x - ax), Math.round(y - ay));
}

export { textW };
