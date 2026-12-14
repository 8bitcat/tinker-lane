// Ritytan och grafiken för Tinker Lane. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// Allt ritas i koden med pixlar (rect, disc, linjer) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: regnblå kullerstensgata, orangea verkstadslampor, mässingsskyltar med nitar och etiketter på trälådor.
import { text, textW } from './font.js';

// konceptets palett (#3B5A7A #F2A03D #C9A24A #6B4A2F #F4E6C8) med toner runt omkring
export const PAL = {
  ink0: '#15151d', ink1: '#24283a', ink2: '#323b52', ink3: '#4a5670', ink4: '#6c7892',
  rain0: '#18243a', rain1: '#22334c', rain2: '#2e4664', rain3: '#3B5A7A', rain4: '#5b7f9f', rain5: '#93b3cc',
  lamp0: '#ffe7b0', lamp1: '#f9c46a', lamp2: '#F2A03D', lamp3: '#c47322', lamp4: '#7f4414',
  brass0: '#f7e4a0', brass1: '#e0c26a', brass2: '#C9A24A', brass3: '#9a7631', brass4: '#5e4519',
  wood0: '#b98656', wood1: '#946640', wood2: '#6B4A2F', wood3: '#4b331f', wood4: '#2c1e13',
  cream: '#F4E6C8', paper: '#fbf4e2', cream2: '#e6d2a8', cream3: '#c9b083',
  red0: '#ee8b74', red1: '#cc4b3c', red2: '#8e2f27',
  grn0: '#b5d98f', grn1: '#73ad5a', grn2: '#457a43', grn3: '#2c5130',
  rose0: '#f6c2bf', rose1: '#e0898c', rose2: '#a95561',
  teal0: '#9fd6cb', teal1: '#5ba79b', teal2: '#36706a',
  plum0: '#c6a4d6', plum1: '#8d66a0', plum2: '#5c3f70',
  sky0: '#a9d7f0', sky1: '#6aa9d4',
  grey0: '#c9c6c0', grey1: '#9a9893', grey2: '#6e6d6b', grey3: '#4a4a4c',
  white: '#ffffff', black: '#000000',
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
export function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
// deterministiskt slumptal 0..1 ur ett heltal
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// pixellinje (Bresenham), tjocklek w
export function line(c, x0, y0, x1, y1, col, w = 1) {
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
export function ball(c, cx, cy, r, col, edge = PAL.ink0) { disc(c, cx, cy, r + 1, edge); disc(c, cx, cy, r, col); }
const ells = new Map();
export function ellipse(c, cx, cy, rx, ry, col) {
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
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px2 = 0; px2 < r * 2; px2++) {
      const d = Math.hypot(px2 - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px2 & 3) + (py & 3) * 4] + 0.5) k.fillRect(px2, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = 0.24 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}
// rastrerad halvskugga över en yta (för smuts, skymning)
export function dither(c, x, y, w, h, col, level = 8) {
  c.fillStyle = col;
  for (let py = 0; py < h; py++) for (let px2 = 0; px2 < w; px2++) if (BAYER[((x + px2) & 3) + (((y + py) & 3) * 4)] < level) c.fillRect(Math.round(x + px2), Math.round(y + py), 1, 1);
}

// ---------- regn (en lista med droppar som återanvänds) ----------
const drops = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i * 7 + 1) * 400, y: rnd(i * 13 + 2) * 700, s: 0.7 + rnd(i * 3 + 5) * 0.6, l: 3 + Math.floor(rnd(i * 17) * 4) }));
export function rainfall(c, x, y, w, h, t, alpha = 0.55, col = PAL.rain5) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = alpha; c.fillStyle = col;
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
  dark: { a: PAL.rain1, b: PAL.rain0, edge: PAL.ink0, hi: PAL.rain2, lo: PAL.ink0 },
  lamp: { a: PAL.lamp2, b: PAL.lamp3, edge: PAL.lamp4, hi: PAL.lamp0, lo: PAL.lamp3 },
};
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.brass4); px(c, x, y, PAL.brass0); }
export function panel(c, x, y, w, h, kind = 'crate') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.crate;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(8,10,20,0.45)');
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (kind === 'crate' || kind === 'wood') {   // plankor och spikar
    for (let py = y + 9; py < y + h - 3; py += 10) rect(c, x + 1, py, w - 2, 1, K.b);
    for (let py = y + 4; py < y + h - 3; py += 10) { rect(c, x + 3, py, 1, 1, PAL.grey2); rect(c, x + w - 4, py, 1, 1, PAL.grey2); }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (kind === 'brass' && w > 14 && h > 10) { rivet(c, x + 3, y + 3); rivet(c, x + w - 5, y + 3); rivet(c, x + 3, y + h - 5); rivet(c, x + w - 5, y + h - 5); }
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
  if (f) { c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; f(c, x, y, o); c.restore(); return; }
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

export { textW };
