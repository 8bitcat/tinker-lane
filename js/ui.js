// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
import { V, PAL, rect, panel, icon } from './gfx.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

const P = { x: -1, y: -1, pressN: 0, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now(), pressN: (P.pressN | 0) + 1 });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { hits = []; barrier = 0; for (const s of scrolls.values()) s.live = false; }
// anmäl en tryckyta. → true om fingret hålls nere på den just nu (för nedtryckt utseende)
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__tl) window.__tl.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('klick');
    h.fn?.(tp);
    return;
  }
}
// rullyta: → förskjutning i y. Anropa endScroll() efteråt.
const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(107,74,47,0.7)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// Knapparna är mässingsskyltar och etiketter på trälådor, målade i verkstadens färger:
// lamp (orange lampsken, huvudknapp), brass (mässing), wood (trälåda), cream (pappersetikett), green (öppet), dark (kväll).
// o: { kind, icon, disabled, dot }
const KINDS = {
  lamp: { top: PAL.lamp0, mid: PAL.lamp2, low: PAL.lamp3, edge: PAL.lamp4, ink: PAL.ink0 },
  brass: { top: PAL.brass0, mid: PAL.brass2, low: PAL.brass3, edge: PAL.brass4, ink: PAL.ink0 },
  wood: { top: PAL.wood0, mid: PAL.wood1, low: PAL.wood2, edge: PAL.wood4, ink: PAL.paper },
  cream: { top: PAL.white, mid: PAL.cream, low: PAL.cream2, edge: PAL.wood3, ink: PAL.ink1 },
  green: { top: PAL.grn0, mid: PAL.grn1, low: PAL.grn2, edge: PAL.grn3, ink: PAL.ink0 },
  dark: { top: PAL.rain2, mid: PAL.rain1, low: PAL.rain0, edge: PAL.ink0, ink: PAL.rain5 },
};
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = KINDS[o.disabled ? 'dark' : o.kind || 'brass'];
  const down = hit(x, y - 2, w, h + 2, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const dy = down ? 1 : 0;
  rect(c, x + 2, y + h - 1, w - 2, 2, 'rgba(8,10,20,0.5)');
  rect(c, x + 1, y + dy, w - 2, h - 1, K.edge); rect(c, x, y + 1 + dy, w, h - 3, K.edge);
  rect(c, x + 1, y + 1 + dy, w - 2, h - 3, K.mid);
  rect(c, x + 2, y + 1 + dy, w - 4, 1, K.top); rect(c, x + 1, y + 2 + dy, 1, h - 6, K.top);
  rect(c, x + 1, y + h - 4 + dy, w - 2, 2, K.low);
  // nitar i hörnen (mässing) eller spikar (trä)
  if (h >= 16 && w >= 30 && !o.noRivets) { rect(c, x + 3, y + 3 + dy, 1, 1, K.low); rect(c, x + w - 4, y + 3 + dy, 1, 1, K.low); rect(c, x + 3, y + h - 6 + dy, 1, 1, K.low); rect(c, x + w - 4, y + h - 6 + dy, 1, 1, K.low); }
  const tw = textW(label) + (o.icon ? 18 : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - 9) / 2) + dy;
  if (o.icon) icon(c, o.icon, tx, y + Math.round((h - 17) / 2) + dy);
  text(c, label, tx + (o.icon ? 18 : 0), ty, { color: o.disabled ? PAL.ink4 : K.ink });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
export function dot(c, x, y) { rect(c, x, y, 6, 6, PAL.ink0); rect(c, x + 1, y + 1, 4, 4, PAL.red1); rect(c, x + 1, y + 1, 2, 1, PAL.red0); }
// rund ikonknapp: en mässingsbricka
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, down = hit(x - 3, y - 3, s + 6, s + 6, fn), dy = down ? 1 : 0;
  rect(c, x + 2, y + s - 1, s - 2, 2, 'rgba(8,10,20,0.5)');
  rect(c, x + 2, y + dy, s - 4, s - 1, PAL.ink0); rect(c, x, y + 2 + dy, s, s - 5, PAL.ink0); rect(c, x + 1, y + 1 + dy, s - 2, s - 3, PAL.ink0);
  const fill = o.on ? PAL.lamp2 : o.kind === 'wood' ? PAL.wood1 : PAL.brass2, hi = o.on ? PAL.lamp0 : o.kind === 'wood' ? PAL.wood0 : PAL.brass0, lo = o.on ? PAL.lamp3 : o.kind === 'wood' ? PAL.wood3 : PAL.brass3;
  rect(c, x + 2, y + 1 + dy, s - 4, s - 3, fill); rect(c, x + 1, y + 2 + dy, s - 2, s - 5, fill);
  rect(c, x + 3, y + 1 + dy, s - 6, 1, hi); rect(c, x + 3, y + s - 3 + dy, s - 6, 1, lo);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 16) >> 1) + dy);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 4, 9, PAL.ink0); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.brass1 }); }
}
// mörk slöja + centrerad trälåda med pappersetikett för en meny. → { x, y, w, h } för innehållet
export function modal(c, w, h, title, onClose, kind = 'crate') {
  rect(c, 0, 0, V.W, V.H, 'rgba(8,12,24,0.72)');
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 4 + (V.H - V.top - V.bot - h) / 2);
  hit(x, y, w, h, null, { quiet: true });
  panel(c, x, y, w, h, kind);
  // inre etikett (gräddvitt papper) där innehållet står, så att texten alltid går att läsa
  if (kind === 'crate') { rect(c, x + 5, y + 14, w - 10, h - 19, PAL.wood4); rect(c, x + 6, y + 15, w - 12, h - 21, PAL.paper); rect(c, x + 6, y + h - 7, w - 12, 1, PAL.cream2); }
  if (title) {
    const tw = textW(title) + 20, tx = Math.round(V.W / 2 - tw / 2);
    rect(c, tx, y - 7, tw, 16, PAL.brass4); rect(c, tx + 1, y - 6, tw - 2, 14, PAL.brass2); rect(c, tx + 1, y - 6, tw - 2, 1, PAL.brass0); rect(c, tx + 1, y + 6, tw - 2, 1, PAL.brass3);
    rect(c, tx + 3, y - 3, 2, 2, PAL.brass4); rect(c, tx + tw - 5, y - 3, 2, 2, PAL.brass4);
    text(c, title, V.W / 2, y - 3, { align: 'c', color: PAL.ink0 });
  }
  if (onClose) iconButton(c, x + w - 16, y - 8, 'close', onClose, { size: 18, on: true });
  return kind === 'crate' ? { x: x + 9, y: y + 18, w: w - 18, h: h - 24 } : { x: x + 6, y: y + 12, w: w - 12, h: h - 18 };
}
