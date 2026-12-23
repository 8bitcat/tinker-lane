// Sakerna som lagas, ritade i koden i en ruta på 96×96 (ox, oy = rutans övre vänstra hörn) med formerna i rita.js.
// Varje sak har: body (själva saken), inner (det som syns när locket är av), cover (locket), fixed (hur den ser ut när
// den fungerar igen) och steps: handgreppen i ordning. Positionerna i stegen är i rutans koordinater.
// Stegtyperna (steps.js): skruv, lossa, ta_ur, satt_i, olja, putsa, sy, guld, pussla, loda, knacka, stam.
import { PAL, rect, px, disc, ellipse, line, glow, rnd, selout, clear } from './gfx.js';
import { kula, ring, cyl, lada, poly, ror, kugge, spiral, svarv, grop, bage, stampel, ramp5, bland } from './rita.js';
import { text } from './font.js';

const P = PAL;
const MASSING = '#d2a24a', MASSING2 = '#b8843a', STAL = '#aab2b4', JARN = '#5c5a60', TRA = '#a8683a', TRA2 = '#7e4a2c', LJUSTRA = '#cf9656', PORSLIN = '#f4ead6';
// ---------- små ritverktyg ----------
// urtavlan: gräddvit skiva med skugga under ramen, streck runt om, blåanlöpta visare och ett mässingsnav
function tavla(c, x, y, r, hands, t, run, o = {}) {
  stampel(c, `tavla${r}${o.col || ''}`, x - r, y - r, r * 2, r * 2, (i, j, W) => {
    const a = W / 2, px2 = (i - a) / a, py = (j - a) / a, q = Math.hypot(px2, py); if (q > 1) return null;
    const sk = Math.hypot(px2 - 0.1, py - 0.12); const v = Math.atan2(py, px2), st = Math.PI / 6, n = Math.round(v / st), d = Math.abs(v - n * st) * q * r, stor = n % 3 === 0;
    if (q > (stor ? 0.7 : 0.8) && q < 0.92 && d < (stor ? 0.9 : 0.5)) return P.ink1;
    if (q > 0.945 && q < 0.97) return P.cream3;
    return sk > 0.93 ? P.cream3 : sk > 0.86 ? P.cream2 : q < 0.5 && q > 0.46 ? P.cream : o.col || '#fff6e2';
  });
  const m = (run ? t * 0.8 : hands[0]) - Math.PI / 2, h = (run ? t * 0.07 : hands[1]) - Math.PI / 2, S = '#2c3c5c';
  line(c, x + 0.7, y + 1, x + 0.7 + Math.cos(m) * r * 0.76, y + 1 + Math.sin(m) * r * 0.76, P.cream3);
  line(c, x - Math.cos(m) * 3, y - Math.sin(m) * 3, x + Math.cos(m) * r * 0.76, y + Math.sin(m) * r * 0.76, S, 1.2);
  line(c, x - Math.cos(h) * 3, y - Math.sin(h) * 3, x + Math.cos(h) * r * 0.5, y + Math.sin(h) * r * 0.5, S, 2);
  kula(c, x, y, 1.8, 1.8, MASSING);
}
// blänket i ett urglas: två sneda streck
function blank(c, x, y, r) { c.save(); c.globalAlpha = 0.55; line(c, x - r * 0.66, y - r * 0.2, x - r * 0.2, y - r * 0.66, P.white, 1.6); line(c, x - r * 0.6, y + r * 0.02, x + r * 0.02, y - r * 0.6, P.white); c.restore(); }
const tra = (c, x, y, w, h, col = TRA, fro = 0) => lada(c, x, y, w, h, col, { tra: 1, fro });
const skylt = (c, x, y, w, h) => { lada(c, x, y, w, h, MASSING); if (w > 10) { px(c, x + 1.6, y + h / 2 - 0.5, P.lamp4); px(c, x + w - 2.4, y + h / 2 - 0.5, P.lamp4); } };
const fot = (c, x, y) => kula(c, x, y, 3, 2.4, TRA2, { matt: 1 });
function notes(c, x, y, t) { for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1), nx = x + Math.sin(k * 6 + i) * 8 + i * 6 - 6, ny = y - k * 30; c.save(); c.globalAlpha = 1 - k; text(c, '♪', nx, ny, { color: [P.lamp1, P.rose1, P.teal0][i], outline: P.ink0 }); c.restore(); } }
function steam(c, x, y, t) { for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = 0.7 * (1 - k); disc(c, x + Math.sin(k * 7 + i * 2) * 3 + (i - 1) * 4, y - k * 22, 2 + k * 2, P.paper); c.restore(); } }
function rost(c, x, y, pts) { for (const [a, b] of pts) { rect(c, x + a, y + b, 3, 2, '#9a5a34'); rect(c, x + a + 1, y + b + 1.6, 3, 1, '#7c4226'); } }
// en blinkande stjärna som syns en stund då och då
function glimt(c, x, y, t) { const k = Math.sin(t * 2.6); if (k < 0.35) return; const r = k > 0.8 ? 3 : 2; rect(c, x - r, y, r * 2 + 1, 1, P.lamp0); rect(c, x, y - r, 1, r * 2 + 1, P.lamp0); rect(c, x, y, 1, 1, P.white); }
// klossarna A, B och C på gubbens låda
function klossar(c, x, y, F) { for (let i = 0; i < 3; i++) { lada(c, x + 26 + i * 15, y + 58, 14, 17, F[i]); text(c, 'ABC'[i], x + 33 + i * 15, y + 62, { align: 'c', color: P.paper }); } }
// ett hjul med däck, ekrar och nav
function hjulet(c, x, y, r, col, rot = 0, dack = JARN) {
  grop(c, x, y, r - 1, r - 1, bland(col, '#2a1c1e', 0.55));
  for (let a = 0; a < 3; a++) { const v = rot + a * Math.PI / 3, dx = Math.cos(v) * (r - 2), dy = Math.sin(v) * (r - 2); line(c, x - dx, y - dy, x + dx, y + dy, a === 0 ? ramp5(col)[1] : col, 1.2); }
  ring(c, x, y, r, r - 2.6, dack === JARN ? col : dack); kula(c, x, y, 2.2, 2.2, MASSING);
}

// ---------- reservdelarna (ritas runt sin mittpunkt) ----------
export const PARTS = {
  fjader_trasig: (c, x, y) => { spiral(c, x - 1, y - 5, 12, 12, 3, P.grey2, 2); ror(c, x - 5, y + 5, x - 1, y + 11, 2, 1.4, P.grey2); ror(c, x + 2, y + 3, x + 9, y + 8, 2, 1.4, P.grey2); },
  fjader: (c, x, y) => { spiral(c, x, y, 12, 24, 6, STAL); },
  kugge_trasig: (c, x, y) => { kugge(c, x, y, 7, '#8c8078', 9, 0, 2); line(c, x - 2, y - 6, x + 1, y - 1, P.ink0); line(c, x + 1, y - 1, x + 3, y + 4, P.ink0); },
  kugge: (c, x, y) => kugge(c, x, y, 7, '#e0b050', 9),
  hjul_trasigt: (c, x, y) => { hjulet(c, x, y, 8, '#9a8478', 0.4); line(c, x - 7, y - 4, x + 3, y + 7, P.ink0, 1.4); clear(c, x + 3, y - 9, 6, 6); },
  hjul: (c, x, y) => hjulet(c, x, y, 8, '#d8483e'),
  lins_sprucken: (c, x, y) => { ring(c, x, y, 9, 7, JARN); grop(c, x, y, 7, 7, '#9aa4a4'); for (const [a, b, d, e] of [[-5, -5, 1, 0], [1, 0, 5, -3], [1, 0, -1, 6], [-2, -2, -6, 1]]) line(c, x + a, y + b, x + d, y + e, P.white); },
  lins: (c, x, y) => { ring(c, x, y, 9, 7, JARN); kula(c, x, y, 7, 7, '#3a7cb8', { kant: false }); disc(c, x + 1.6, y + 1.8, 3, '#284a88'); rect(c, x - 4, y - 4.4, 3, 2, P.white); rect(c, x + 2.4, y + 3, 2, 1, P.sky0); },
  glodlampa_trasig: (c, x, y) => { cyl(c, x - 3, y + 3, 6, 7, '#8a7c6c'); kula(c, x, y - 2, 6, 6.4, '#a09890', { matt: 1 }); line(c, x - 2, y + 2, x - 1, y - 3, P.ink0); line(c, x + 2, y + 2, x + 3, y - 1, P.ink0); },
  glodlampa: (c, x, y) => { cyl(c, x - 3, y + 3, 6, 7, MASSING); rect(c, x - 2.4, y + 5.5, 5, 0.6, P.lamp4); kula(c, x, y - 2, 6, 6.4, '#ffe27a'); line(c, x - 1.6, y + 2, x - 1.6, y - 2, P.lamp3); line(c, x + 1.6, y + 2, x + 1.6, y - 2, P.lamp3); line(c, x - 1.6, y - 2, x + 1.6, y - 2, P.lamp2); },
  veke_brand: (c, x, y) => { cyl(c, x - 2.5, y - 4, 5, 11, '#a89c88'); rect(c, x - 1.5, y - 7, 3, 4, P.ink0); rect(c, x - 0.6, y - 8, 1.4, 2, P.ink1); },
  veke: (c, x, y) => { cyl(c, x - 2.5, y - 5, 5, 12, '#f6ecd2'); for (let i = 0; i < 4; i++) line(c, x - 1.4, y - 2 + i * 2.4, x + 1.2, y - 3 + i * 2.4, P.cream3); rect(c, x - 0.6, y - 8, 1.4, 3, P.ink2); },
  strang_brusten: (c, x, y) => { line(c, x, y - 30, x, y - 9, P.grey1); line(c, x, y - 9, x + 4, y - 6, P.grey0); line(c, x + 4, y - 6, x + 3, y - 2, P.grey0); line(c, x, y + 30, x, y + 10, P.grey1); line(c, x, y + 10, x - 4, y + 7, P.grey0); line(c, x - 4, y + 7, x - 3, y + 3, P.grey0); },
  strang: (c, x, y, tray) => { if (tray) { ring(c, x, y, 7, 5, MASSING); ring(c, x, y, 4.4, 3, '#e8c878'); return; } line(c, x, y - 30, x, y + 30, '#ffe9a8'); },
  knappoga: (c, x, y) => { kula(c, x, y, 3.2, 3.2, '#4a3634'); px(c, x - 1.4, y - 1.6, P.white); },
  nal_gammal: (c, x, y) => { line(c, x, y - 6, x + 1, y + 6, P.grey2, 2); },
  // skrivmaskinens typarm: böjd och hel
  typarm_bojd: (c, x, y) => { ror(c, x - 8, y + 8, x - 1, y - 1, 2.6, 2.6, P.grey2); ror(c, x - 1, y - 1, x + 7, y + 2, 2.6, 2.6, P.grey2); lada(c, x + 5, y, 6, 6, JARN); },
  typarm: (c, x, y) => { ror(c, x - 8, y + 8, x + 6, y - 6, 2.6, 2.6, STAL); lada(c, x + 4, y - 10, 7, 7, MASSING); },
};

// ---------- sakerna ----------
export const ITEMS = {
  klocka: {
    body(c, o, x, y, t) {
      const sk = o.fixed && Math.sin(t * 30) > 0 && Math.sin(t * 2) > 0.2 ? 1 : 0;
      ror(c, x + 32, y + 78, x + 22, y + 91, 4, 3.4, JARN); ror(c, x + 64, y + 78, x + 74, y + 91, 4, 3.4, JARN); kula(c, x + 22, y + 91, 2.6, 2.2, JARN); kula(c, x + 74, y + 91, 2.6, 2.2, JARN);
      // bygeln, klockorna och kläppen
      bage(c, x + 48, y + 22, 17, 2.4, Math.PI * 1.12, Math.PI * 1.88, MASSING2);
      ror(c, x + 30, y + 22, x + 34, y + 30, 3, 3, MASSING2); ror(c, x + 66, y + 22, x + 62, y + 30, 3, 3, MASSING2);
      ror(c, x + 48, y + 24, x + 48 + sk * 3, y + 13, 2.4, 2.4, STAL); kula(c, x + 48 + sk * 3, y + 12, 3.4, 3, JARN);
      kula(c, x + 28, y + 16, 10, 9, MASSING); kula(c, x + 68, y + 16, 10, 9, MASSING); kula(c, x + 26, y + 6.4, 2, 1.8, MASSING2); kula(c, x + 70, y + 6.4, 2, 1.8, MASSING2);
      grop(c, x + 48, y + 54, 27, 27, '#5a2430'); ring(c, x + 48, y + 54, 32, 25, '#dc4c40');
    },
    inner(c, o, x, y, t) { grop(c, x + 48, y + 54, 25, 25, '#6a4a30'); for (let i = 0; i < 3; i++) kula(c, x + 48 + Math.cos(i * 2.1 + 0.6) * 20, y + 54 + Math.sin(i * 2.1 + 0.6) * 20, 1.6, 1.6, STAL); kugge(c, x + 40, y + 66, 5, MASSING2, 8); kugge(c, x + 36, y + 44, 8, MASSING, 11, o.fixed ? t : 0); kugge(c, x + 60, y + 46, 6, '#e8c878', 9, o.fixed ? -t * 1.3 : 0); },
    cover(c, o, x, y, t) { ring(c, x + 48, y + 54, 26, 22, MASSING); tavla(c, x + 48, y + 54, 22, [0.6, 3.9], t, o.fixed); blank(c, x + 48, y + 54, 22); if (!o.fixed) { line(c, x + 56, y + 40, x + 60, y + 47, P.grey1); line(c, x + 60, y + 47, x + 57, y + 52, P.grey1); } },
    grab: [22, 28, 52, 52],
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 9) > 0.4) for (const [a, b, d, e] of [[12, 8, 15, 11], [10, 16, 14, 16], [84, 8, 81, 11], [86, 16, 82, 16]]) line(c, x + a, y + b, x + d, y + e, P.lamp0, 1.4); },
    steps: [
      { t: 'skruv', pts: [[48, 31], [28, 66], [68, 66]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'fjader_trasig', at: [56, 62] },
      { t: 'satt_i', part: 'fjader', at: [56, 62] },
      { t: 'olja', pts: [[36, 44], [60, 48]] },
      { t: 'putsa', area: [18, 8, 62, 74], n: 4 },
    ],
  },
  fickur: {
    body(c, o, x, y) {
      for (let i = 0; i < 9; i++) (i % 2 ? ring(c, x + 54 + i * 4.2, y + 11 - Math.sin(i * 0.5) * 6, 2.6, 1.2, MASSING) : kula(c, x + 54 + i * 4.2, y + 11 - Math.sin(i * 0.5) * 6, 2.2, 1.4, '#e8c878'));
      ring(c, x + 48, y + 13, 7, 4.4, MASSING); cyl(c, x + 44, y + 18, 8, 7, MASSING2);
      grop(c, x + 48, y + 54, 27, 27, '#6a4a24'); ring(c, x + 48, y + 54, 31, 25, MASSING);
    },
    inner(c, o, x, y, t) { grop(c, x + 48, y + 54, 25, 25, '#5c5048'); kugge(c, x + 58, y + 60, 6, MASSING2, 9, o.fixed ? -t : 0); kugge(c, x + 40, y + 50, 7, MASSING, 9, o.fixed ? t : 0); ring(c, x + 54, y + 42, 5, 3.4, STAL); kula(c, x + 54, y + 42, 1.6, 1.6, '#d8483e'); kula(c, x + 42, y + 68, 1.8, 1.8, '#d8483e'); },
    cover(c, o, x, y, t) { ring(c, x + 48, y + 54, 26, 21, '#e8c060'); tavla(c, x + 48, y + 54, 21, [1.2, 5.0], t, o.fixed); ring(c, x + 48, y + 65, 4, 3.2, P.cream3, { platt: 1 }); line(c, x + 48, y + 65, x + 48 + Math.cos(t * 3) * 2.4, y + 65 + Math.sin(t * 3) * 2.4, P.red1); blank(c, x + 48, y + 54, 21); },
    grab: [22, 28, 52, 52],
    fixedFx(c, o, x, y, t) { glimt(c, x + 26, y + 34, t); },
    steps: [
      { t: 'putsa', area: [18, 22, 60, 62], n: 4 },
      { t: 'skruv', pts: [[30, 54], [66, 54]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'kugge_trasig', at: [40, 50] },
      { t: 'satt_i', part: 'kugge', at: [40, 50] },
      { t: 'olja', pts: [[58, 60]] },
    ],
  },
  tag: {
    body(c, o, x, y, t) {
      const dx = o.fixed ? Math.round(Math.sin(t * 2) * 3) : 0; x += dx;
      lada(c, x + 8, y + 59, 80, 8, TRA2);
      cyl(c, x + 20, y + 20, 10, 20, JARN); svarv(c, 'tagtratt', x + 25, y + 13, 9, (v) => 8 - v * 3, '#e8b040');
      cyl(c, x + 12, y + 35, 50, 26, '#e0503e', { liggande: 1 }); for (const bx of [18, 53]) rect(c, x + bx, y + 36, 2, 24, MASSING); kula(c, x + 42, y + 33, 5, 5, MASSING);
      kula(c, x + 11, y + 48, 4.4, 9, '#b83a34'); kula(c, x + 9, y + 47, 3, 3, o.fixed ? '#ffe27a' : MASSING);
      lada(c, x + 58, y + 24, 27, 37, '#4aa498', { hog: 1 }); lada(c, x + 62, y + 29, 18, 14, o.fixed ? '#ffd86a' : '#6cb4d0', { inre: 1 }); rect(c, x + 70.5, y + 30, 1.4, 12, '#2f746c'); lada(c, x + 62, y + 47, 18, 10, '#3a8a80', { inre: 1 }); lada(c, x + 54, y + 18, 35, 7, '#e8b040');
      kula(c, x + 88, y + 63, 2.4, 2.4, JARN);
      hjulet(c, x + 26, y + 70, 9, '#d8483e', o.fixed ? dx * 0.12 : 0); hjulet(c, x + 74, y + 70, 9, '#d8483e', o.fixed ? dx * 0.12 : 0); if (o.fixed) hjulet(c, x + 50, y + 70, 8, '#d8483e', dx * 0.12);
      if (o.fixed) for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; c.save(); c.globalAlpha = 1 - k; disc(c, x + 25 - k * 10, y + 10 - k * 16, 3 + k * 4, P.paper); c.restore(); }
    },
    steps: [
      { t: 'skruv', pts: [[30, 48], [46, 48]] },
      { t: 'ta_ur', part: 'hjul_trasigt', at: [50, 70] },
      { t: 'satt_i', part: 'hjul', at: [50, 70] },
      { t: 'olja', pts: [[26, 70], [74, 70]] },
    ],
  },
  kamera: {
    body(c, o, x, y) {
      for (const lx of [9, 83]) ring(c, x + lx + 2, y + 36, 3, 1.4, STAL);
      cyl(c, x + 18, y + 25, 9, 6, STAL); lada(c, x + 32, y + 18, 24, 14, STAL, { hog: 1 }); lada(c, x + 38, y + 21, 12, 7, '#3a5c80', { inre: 1 }); cyl(c, x + 64, y + 24, 12, 7, STAL); lada(c, x + 67, y + 21, 6, 4, '#d8483e');
      lada(c, x + 11, y + 30, 74, 49, STAL, { hog: 1, rund: 1 }); lada(c, x + 12, y + 40, 72, 29, '#54403e');
      stampel(c, 'lader', x + 13, y + 41, 70, 27, (i, j) => { const a = Math.floor(i), b = Math.floor(j); return (a + (b % 4 < 2 ? 0 : 2)) % 4 === 0 && b % 2 === 0 ? '#6c5650' : (a + (b % 4 < 2 ? 0 : 2)) % 4 === 1 && b % 2 === 1 ? '#3e2c2c' : null; });
      ring(c, x + 48, y + 56, 19, 14, STAL); ring(c, x + 48, y + 56, 14, 9, JARN); grop(c, x + 48, y + 56, 9, 9, '#30242c'); for (let i = 0; i < 10; i++) px(c, x + 48 + Math.cos(i * 0.628) * 11.5, y + 56 + Math.sin(i * 0.628) * 11.5, P.paper);
      if (o.fixed) PARTS.lins(c, x + 48, y + 56); kula(c, x + 76, y + 46, 2.4, 2.4, '#d8483e');
    },
    fixedFx(c, o, x, y, t) { if ((t % 2.5) < 0.15) glow(c, x + 71, y + 27, 26, P.white, 3); },
    steps: [
      { t: 'skruv', pts: [[34, 44], [62, 44]] },
      { t: 'ta_ur', part: 'lins_sprucken', at: [48, 56] },
      { t: 'satt_i', part: 'lins', at: [48, 56] },
      { t: 'putsa', area: [12, 22, 72, 56], n: 4 },
    ],
  },
  kompass: {
    body(c, o, x, y) {
      ring(c, x + 48, y + 13, 6, 3.6, MASSING2); cyl(c, x + 45, y + 18, 6, 6, MASSING); ring(c, x + 48, y + 54, 33, 26, MASSING);
      stampel(c, 'kompassros', x + 22, y + 28, 52, 52, (i, j, W) => { const a = W / 2, u = (i - a) / a, v = (j - a) / a, q = Math.hypot(u, v); if (q > 1) return null; if (Math.hypot(u - 0.1, v - 0.12) > 0.93) return P.cream3; const an = Math.atan2(v, u), k = Math.round(an / (Math.PI / 2)), da = an - k * Math.PI / 2, st = Math.abs(da) < 0.36 * (1 - q / 0.62); if (q < 0.62 && st) return da > 0 ? '#c8a468' : '#e8d0a0'; const k2 = Math.round((an - Math.PI / 4) / (Math.PI / 2)), db = an - Math.PI / 4 - k2 * Math.PI / 2; if (q < 0.42 && Math.abs(db) < 0.4 * (1 - q / 0.42)) return db > 0 ? '#5a88a8' : '#8cb4c8'; if (q > 0.86 && q < 0.95 && Math.abs(((an / (Math.PI / 12)) % 1 + 1) % 1 - 0.5) > 0.4) return P.ink3; return '#fff6e2'; });
      for (const [d, a] of [['N', -1.57], ['E', 0], ['S', 1.57], ['W', 3.14]]) text(c, d, x + 48 + Math.cos(a) * 18.6, y + 51 + Math.sin(a) * 18.6, { align: 'c', color: d === 'N' ? P.red2 : P.ink2 });
      blank(c, x + 48, y + 54, 26);
    },
    needle(c, o, x, y, ang) { const cx = x + 48, cy = y + 54, C = Math.cos(ang), S = Math.sin(ang), n = 3.2; poly(c, [[cx + C * 17, cy + S * 17], [cx - S * n, cy + C * n], [cx + S * n, cy - C * n]], '#d8483e', P.ink0); poly(c, [[cx - C * 17, cy - S * 17], [cx - S * n, cy + C * n], [cx + S * n, cy - C * n]], '#e8e0d0', P.ink0); line(c, cx, cy, cx + C * 13, cy + S * 13, '#ff9a84'); kula(c, cx, cy, 2.4, 2.4, MASSING); },
    fixedFx(c, o, x, y, t) { glimt(c, x + 25, y + 34, t); },
    steps: [
      { t: 'putsa', area: [16, 20, 64, 66], n: 4 },
      { t: 'skruv', pts: [[48, 82]] },
      { t: 'stam', kind: 'nal' },
    ],
  },
  cykellampa: {
    body(c, o, x, y) {
      lada(c, x + 40, y + 74, 16, 16, JARN, { hog: 1 }); kula(c, x + 48, y + 84, 2.6, 2.6, STAL); svarv(c, 'lamptopp', x + 48, y + 10, 9, (v) => 5 + v * 6, '#dc4c40');
      grop(c, x + 48, y + 48, 27, 27, '#6a2430'); ring(c, x + 48, y + 48, 32, 25, '#dc4c40');
    },
    inner(c, o, x, y) { stampel(c, 'reflektor', x + 23, y + 23, 50, 50, (i, j, W) => { const a = W / 2, u = (i - a) / a, v = (j - a) / a, q = Math.hypot(u, v); if (q > 1) return null; const R = ramp5('#c8ccc8'), b = Math.sin(Math.atan2(v, u) * 12) * 0.12, d = -(u * -0.52 + v * -0.62) + b; return q < 0.3 ? P.ink2 : R[d > 0.55 ? 0 : d > 0.2 ? 1 : d > -0.2 ? 2 : d > -0.6 ? 3 : 4]; }); },
    cover(c, o, x, y) {
      ring(c, x + 48, y + 48, 26, 21, '#c4c8c4');
      stampel(c, 'lampglas' + (o.fixed ? 1 : 0), x + 27, y + 27, 42, 42, (i, j, W, H, z) => { const a = W / 2, u = (i - a) / a, v = (j - a) / a, q = Math.hypot(u, v); if (q > 1) return null; const B = o.fixed ? ['#fffbe0', '#fff0a0', '#f6d050'] : ['#d8f4f8', '#a8dce8', '#7cbcd0'], r = Math.floor((u + 1) * a / z / 4) % 2; return u + v < -0.75 ? B[0] : u + v > 0.7 ? B[2] : B[r ? 1 : (o.fixed ? 0 : 1)] && (r && Math.floor(i) % Math.round(4 * z) === 0 ? B[2] : B[1]); });
      if (o.fixed) kula(c, x + 48, y + 48, 7, 7, '#fff4b0', { kant: false }); blank(c, x + 48, y + 48, 20);
    },
    grab: [22, 22, 52, 52],
    fixedFx(c, o, x, y, t) { glow(c, x + 48, y + 48, 40 + Math.sin(t * 4) * 2, P.lamp0, 2.2); },
    steps: [
      { t: 'knacka', pts: [[24, 34], [72, 62]] },
      { t: 'skruv', pts: [[48, 22]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'glodlampa_trasig', at: [48, 48] },
      { t: 'satt_i', part: 'glodlampa', at: [48, 48] },
      { t: 'putsa', area: [18, 18, 60, 60], n: 3 },
    ],
  },
  lykta: {
    body(c, o, x, y, t) {
      bage(c, x + 48, y + 14, 11, 2.4, Math.PI * 1.02, Math.PI * 1.98, JARN); kula(c, x + 48, y + 3, 3, 2, TRA, { matt: 1 });
      svarv(c, 'lykthuv', x + 48, y + 9, 15, (v) => 6 + v * v * 18, '#4c6a70'); lada(c, x + 23, y + 23, 50, 5, '#4c6a70');
      // glaset: natt utanför när den är trasig, varmt ljus när den brinner
      lada(c, x + 27, y + 27, 42, 47, o.fixed ? '#f6c848' : '#4a6a84', { inre: 1 }); rect(c, x + 32, y + 33, 32, 36, o.fixed ? '#ffe48a' : '#5c809a'); if (o.fixed) disc(c, x + 48, y + 52, 13, '#fff6c8');
      line(c, x + 32, y + 46, x + 42, y + 33, o.fixed ? P.white : '#8cb0c0', 1.6);
      cyl(c, x + 43, y + 62, 10, 10, MASSING);
      if (o.fixed) { const f = Math.sin(t * 12) > 0 ? 1 : 0; cyl(c, x + 45.5, y + 56, 5, 8, '#f6ecd2'); poly(c, [[x + 48 + f, y + 40 - f], [x + 53, y + 52], [x + 48, y + 57], [x + 43, y + 52]], '#f08a2c'); poly(c, [[x + 48, y + 46 - f], [x + 51, y + 53], [x + 48, y + 56], [x + 45, y + 53]], P.lamp0); }
      for (const sx of [25, 67]) cyl(c, x + sx, y + 27, 4, 47, '#4c6a70');
      lada(c, x + 22, y + 73, 52, 7, '#4c6a70', { hog: 1 }); lada(c, x + 27, y + 79, 42, 7, '#3e565c');
    },
    fixedFx(c, o, x, y, t) { glow(c, x + 48, y + 50, 38 + Math.sin(t * 6) * 2, P.lamp1, 2); },
    steps: [
      { t: 'knacka', pts: [[30, 30], [66, 44], [34, 68]] },
      { t: 'ta_ur', part: 'veke_brand', at: [48, 58] },
      { t: 'satt_i', part: 'veke', at: [48, 58] },
      { t: 'putsa', area: [24, 12, 48, 70], n: 4 },
    ],
  },
  speldosa: {
    body(c, o, x, y, t) {
      tra(c, x + 9, y + 8, 78, 32, TRA, 1); lada(c, x + 13, y + 12, 70, 25, '#c85c78', { inre: 1 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) px(c, x + 18 + i * 7.4 + (j % 2) * 3.6, y + 17 + j * 7, '#f2a8b4');
      lada(c, x + 36, y + 15, 24, 18, MASSING); lada(c, x + 38, y + 17, 20, 14, '#a8d8e0', { inre: 1 }); line(c, x + 41, y + 27, x + 48, y + 19, P.white);
      for (const hx of [20, 70]) cyl(c, x + hx, y + 38, 8, 4, MASSING, { liggande: 1 });
      if (o.fixed) { const k = Math.sin(t * 4); ror(c, x + 48, y + 41, x + 48, y + 34, 2, 2, MASSING); poly(c, [[x + 48 - 6 - k, y + 35], [x + 48 + 6 + k, y + 35], [x + 48, y + 28]], '#f4b8c4', P.ink0); kula(c, x + 48, y + 26, 2.6, 2.6, '#ffe0c8'); }
      tra(c, x + 9, y + 41, 78, 43, TRA, 4); rect(c, x + 12, y + 44, 72, 1, MASSING); rect(c, x + 12, y + 79, 72, 1, MASSING);
      fot(c, x + 15, y + 86); fot(c, x + 81, y + 86); ror(c, x + 87, y + 62, x + 92, y + 62, 2, 2, STAL); kula(c, x + 92, y + 58, 2.4, 3, '#d8483e');
    },
    inner(c, o, x, y, t) { lada(c, x + 17, y + 47, 62, 28, '#4a2e22', { inre: 1 }); cyl(c, x + 22, y + 51, 32, 19, MASSING, { liggande: 1 }); const s = o.fixed ? Math.floor(t * 8) : 0; for (let i = 0; i < 16; i++) px(c, x + 25 + (i * 7) % 28, y + 53 + (i * 5 + s) % 15, P.lamp4); for (let i = 0; i < 9; i++) rect(c, x + 57 + i * 2.2, y + 53, 1.2, 16 - i, i % 2 ? STAL : P.grey0); lada(c, x + 56, y + 69, 21, 4, STAL); },
    cover(c, o, x, y) { tra(c, x + 16, y + 46, 64, 30, '#8c5230', 2); ring(c, x + 48, y + 61, 9, 7, MASSING); text(c, '♪', x + 46.5, y + 58, { color: P.lamp0 }); for (const cx of [20, 76]) for (const cy of [66]) kula(c, x + cx, y + cy + 4, 1.4, 1.4, MASSING); },
    grab: [16, 46, 64, 30],
    fixedFx(c, o, x, y, t) { notes(c, x + 48, y + 26, t); },
    steps: [
      { t: 'skruv', pts: [[22, 52], [74, 52]] },
      { t: 'lossa' },
      { t: 'olja', pts: [[36, 60]] },
      { t: 'stam', kind: 'ton' },
      { t: 'putsa', area: [10, 10, 76, 74], n: 4 },
    ],
  },
  fiol: {
    body(c, o, x, y) {
      // halsen med snäcka och stämskruvar, sedan den svängda kroppen
      for (const [sx, sy] of [[41, 8], [55, 11], [41, 14], [55, 17]]) { ror(c, x + 48, y + sy, x + sx, y + sy, 1.6, 1.6, P.ink2); kula(c, x + sx, y + sy, 2.2, 1.6, P.ink2); }
      cyl(c, x + 45, y + 4, 6, 34, TRA2); ring(c, x + 48, y + 4, 4, 1.6, TRA);
      const f = (v) => 24 * (v < 0.02 ? 0.4 : v > 0.98 ? 0.55 : v < 0.36 ? Math.sqrt(Math.max(0, 1 - ((v - 0.2) / 0.215) ** 2)) * 0.78 + 0.06 : v < 0.52 ? 0.6 - Math.sin((v - 0.36) / 0.16 * Math.PI) * 0.06 : 0.6 + Math.sin((v - 0.52) / 0.48 * Math.PI) * 0.4);
      svarv(c, 'fiol', x + 48, y + 30, 61, f, '#c0682e');
      for (const s of [-1, 1]) { const fx = x + 48 + s * 10; line(c, fx + s, y + 56, fx - s * 0.6, y + 62, P.ink0, 1.2); line(c, fx - s * 0.6, y + 62, fx + s, y + 68, P.ink0, 1.2); disc(c, fx + s * 1.4, y + 55, 1.2, P.ink0); disc(c, fx + s * 0.4, y + 69, 1.2, P.ink0); }
      poly(c, [[x + 45.4, y + 18], [x + 50.6, y + 18], [x + 51.6, y + 54], [x + 44.4, y + 54]], '#34262a', P.ink0); poly(c, [[x + 44, y + 76], [x + 52, y + 76], [x + 50, y + 88], [x + 46, y + 88]], '#34262a', P.ink0);
      lada(c, x + 41, y + 65, 14, 4, '#e8c890');
      line(c, x + 46, y + 10, x + 45.4, y + 77, '#e0e0d8'); line(c, x + 50, y + 10, x + 50.8, y + 77, '#e0e0d8'); if (o.fixed) line(c, x + 48, y + 10, x + 48, y + 77, '#ffe9a8');
    },
    fixedFx(c, o, x, y, t) { notes(c, x + 64, y + 30, t); },
    steps: [
      { t: 'ta_ur', part: 'strang_brusten', at: [48, 44] },
      { t: 'satt_i', part: 'strang', at: [48, 44] },
      { t: 'stam', kind: 'ton' },
      { t: 'putsa', area: [24, 30, 48, 60], n: 4 },
    ],
  },
  nalle: {
    body(c, o, x, y) {
      const B = '#cf955a', L2 = '#f0d8a8', m = { matt: 1 };
      for (const s of [-1, 1]) { kula(c, x + 48 + s * 17, y + 14, 8, 8, B, m); grop(c, x + 48 + s * 17, y + 15, 4.4, 4.4, '#e89a90'); }
      kula(c, x + 72, y + 63, 7, 12, B, m); kula(c, x + 48, y + 67, 22, 22, B, m); kula(c, x + 48, y + 71, 13, 13, L2, { matt: 1, kant: false });
      for (const s of [-1, 1]) { kula(c, x + 48 + s * 16, y + 87, 9, 6.6, B, m); kula(c, x + 48 + s * 17, y + 87, 5, 4, L2, { matt: 1, kant: false }); }
      kula(c, x + 48, y + 30, 21, 19, B, m); kula(c, x + 48, y + 38, 9.6, 7, L2, { matt: 1, kant: false }); kula(c, x + 48, y + 34, 3.2, 2.4, '#4a3030'); line(c, x + 48, y + 37, x + 48, y + 40, P.ink1);
      if (o.fixed) { line(c, x + 44, y + 40, x + 46, y + 42, P.ink1); line(c, x + 46, y + 42, x + 50, y + 42, P.ink1); line(c, x + 50, y + 42, x + 52, y + 40, P.ink1); PARTS.knappoga(c, x + 38, y + 26); for (const s of [-1, 1]) ellipse(c, x + 48 + s * 14, y + 34, 2.6, 1.6, '#ec9c84'); } else { line(c, x + 45, y + 42, x + 51, y + 42, P.ink1); line(c, x + 36, y + 25, x + 40, y + 28, P.ink2); line(c, x + 40, y + 25, x + 36, y + 28, P.ink2); }
      PARTS.knappoga(c, x + 58, y + 26);
      // lurviga tofsar, halsduken och en lapp på magen
      for (const [a, b] of [[34, 14], [50, 13], [42, 20], [30, 62], [62, 58], [34, 78], [64, 78]]) { line(c, x + a, y + b, x + a + 2, y + b + 2, '#e8bc84'); }
      poly(c, [[x + 32, y + 46], [x + 64, y + 46], [x + 66, y + 52], [x + 30, y + 52]], '#c8443c', P.ink0); rect(c, x + 32, y + 47, 32, 1, '#f08070'); poly(c, [[x + 56, y + 50], [x + 63, y + 50], [x + 62, y + 63], [x + 56, y + 62]], '#c8443c', P.ink0); rect(c, x + 57, y + 58, 5, 1, P.paper);
      lada(c, x + 38, y + 68, 9, 9, '#6a9cb8'); for (let i = 0; i < 3; i++) { px(c, x + 37, y + 69.5 + i * 3, P.paper); px(c, x + 47.4, y + 69.5 + i * 3, P.paper); }
    },
    shards: [{ at: [22, 62], from: [-18, 22], draw: (c, x, y) => { kula(c, x, y, 7, 12, '#cf955a', { matt: 1 }); line(c, x - 3, y + 6, x - 1, y + 8, '#e8bc84'); } }],
    steps: [
      { t: 'pussla' },
      { t: 'sy', path: [[26, 50], [30, 56], [30, 64], [28, 72]] },
      { t: 'satt_i', part: 'knappoga', at: [38, 26] },
      { t: 'putsa', area: [24, 8, 52, 84], n: 4, borste: true },
    ],
  },
  paraply: {
    body(c, o, x, y, t) {
      cyl(c, x + 46.4, y + 40, 3.4, 42, STAL); bage(c, x + 42.6, y + 83, 5.4, 4, -0.1, Math.PI + 0.1, TRA);
      const bukt = (u) => Math.abs(Math.sin((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 6 * Math.PI)) * 4;
      stampel(c, 'paraply', x + 6, y + 10, 84, 38, (i, j, W, H, z) => {
        const px2 = i / z - 42, py = j / z, e = 1 / z, hy = 34;
        const inne = (a, b) => { const v = (hy - b) / 32; if (v > 1 || b > hy) { const u0 = a / 40; return b > hy && b <= hy + 4 - bukt(u0) && Math.abs(u0) < 1; } return Math.abs(a) <= 40 * Math.sqrt(Math.max(0, 1 - v * v)); };
        if (!inne(px2, py)) return inne(px2 + e, py) || inne(px2 - e, py) || inne(px2, py + e) || inne(px2, py - e) ? P.ink0 : null;
        const v = Math.max(0, Math.min(0.999, (hy - py) / 32)), u = px2 / (40 * Math.sqrt(1 - v * v)), as = (Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 6, n = Math.floor(as), f = as - n;
        const R = ramp5(n % 2 ? '#e8b850' : '#3f8f98'); if (f < 0.05 || f > 0.97) return R[4];
        const d = -u * 0.6 + v * 0.55 + (0.5 - Math.abs(f - 0.42)) * 0.3; return R[d > 0.72 ? 0 : d > 0.4 ? 1 : d > -0.12 ? 2 : 3];
      });
      cyl(c, x + 46.4, y + 5, 3.4, 8, MASSING); for (const kx of [9, 87]) kula(c, x + kx, y + 45, 1.6, 1.6, MASSING);
      if (!o.fixed) { clear(c, x + 57, y + 23, 8, 10); line(c, x + 57, y + 22, x + 66, y + 26, P.ink0); line(c, x + 65, y + 26, x + 64, y + 34, P.ink0); line(c, x + 57, y + 23, x + 58, y + 33, P.ink0); }
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1, a = (i - 2.5) * 13; c.save(); c.globalAlpha = 1 - k; rect(c, x + 48 + a * (1 + k * 0.3), y + 12 + Math.abs(a) * 0.5 - Math.sin(k * 3.1) * 8, 1.4, 2, P.sky0); c.restore(); } },
    steps: [
      { t: 'knacka', pts: [[16, 40], [80, 40]] },
      { t: 'sy', path: [[56, 22], [61, 27], [66, 30], [62, 34], [56, 33]] },
      { t: 'olja', pts: [[48, 60]] },
    ],
  },
  radio: {
    body(c, o, x, y) {
      for (const fx of [16, 72]) lada(c, x + fx, y + 82, 9, 5, TRA2);
      if (o.fixed) { ror(c, x + 76, y + 18, x + 88, y + 2, 1.6, 1.2, STAL); kula(c, x + 88, y + 2, 1.8, 1.8, '#d8483e'); }
      tra(c, x + 7, y + 17, 82, 67, TRA, 3); rect(c, x + 10, y + 20.4, 76, 1, MASSING); rect(c, x + 10, y + 80, 76, 1, MASSING); lada(c, x + 11, y + 23, 74, 56, TRA2, { inre: 1 });
    },
    inner(c, o, x, y, t) {
      lada(c, x + 14, y + 26, 68, 50, '#3c2c2c', { inre: 1 }); lada(c, x + 18, y + 57, 60, 15, '#4c8a4a'); for (let i = 0; i < 7; i++) { rect(c, x + 21 + i * 8, y + 67, 4, 2, i % 2 ? '#e8604c' : '#f6d050'); px(c, x + 23 + i * 8, y + 60, MASSING); }
      for (const tx of [28, 44, 60]) { lada(c, x + tx - 5, y + 50, 10, 6, JARN); svarv(c, 'ror', x + tx, y + 33, 18, (v) => 1 + Math.min(1, v * 4) * 4, o.fixed ? '#ffc860' : '#a8b8bc'); rect(c, x + tx - 1.4, y + 40, 2.8, 8, o.fixed ? '#ff8a3c' : JARN); }
      cyl(c, x + 69, y + 32, 9, 20, '#c86c48');
    },
    cover(c, o, x, y, t) {
      tra(c, x + 14, y + 26, 68, 50, '#935832', 6);
      const k = o.fixed && Math.sin(t * 10) > 0 ? 1 : 0; lada(c, x + 20, y + 31, 34, 38, '#d8bc84', { inre: 1 });
      stampel(c, 'tyg' + k, x + 21, y + 32, 32, 36, (i, j) => { const a = Math.floor(i), b = Math.floor(j); return (a + b + k) % 4 === 0 ? '#b8965c' : (a - b + 400) % 4 === 0 ? '#ecd8a8' : null; }); for (const sx of [28, 36.4, 45]) cyl(c, x + sx, y + 31, 3, 38, '#935832');
      lada(c, x + 58, y + 31, 20, 13, o.fixed ? '#ffe08a' : '#d0c4a4', { inre: 1 }); for (let i = 0; i < 6; i++) rect(c, x + 60 + i * 2.8, y + 34, 0.6, i % 2 ? 3 : 5, P.ink1); rect(c, x + 69, y + 32, 1, 11, P.red2);
      ring(c, x + 68, y + 56, 8, 5, MASSING2); kula(c, x + 68, y + 56, 5.4, 5.4, '#f0e0b8'); line(c, x + 68, y + 56, x + 71, y + 53, P.ink1, 1.2); skylt(c, x + 60, y + 67, 16, 4);
    },
    fixedFx(c, o, x, y, t) { notes(c, x + 40, y + 24, t); },
    grab: [14, 26, 68, 50],
    steps: [
      { t: 'skruv', pts: [[18, 30], [78, 30], [18, 72], [78, 72]] },
      { t: 'lossa' },
      { t: 'loda', wires: [{ from: [24, 66], to: [36, 56] }, { from: [72, 66], to: [52, 56] }] },
      { t: 'stam', kind: 'radio' },
      { t: 'putsa', area: [8, 18, 80, 66], n: 4 },
    ],
  },
  tekopp: {
    body(c, o, x, y, t) {
      kula(c, x + 48, y + 82, 39, 7, PORSLIN, { matt: 1 }); ellipse(c, x + 48, y + 81, 31, 4.4, '#dcc8a8'); ellipse(c, x + 48, y + 80.4, 29, 3.8, PORSLIN); bage(c, x + 77, y + 51, 9, 4.4, -1.9, 1.75, PORSLIN);
      svarv(c, 'kopp', x + 48, y + 34, 45, (v) => (v < 0.9 ? 28 * Math.pow(Math.max(0, 1 - Math.pow(v / 0.96, 3.2)), 0.55) + 3 : 11), PORSLIN, { matt: 1, band: (v) => (v > 0.055 && v < 0.1 ? MASSING : v > 0.93 ? '#d8c4a4' : null) });
      kula(c, x + 48, y + 33.4, 28.4, 5.4, PORSLIN, { matt: 1 }); ellipse(c, x + 48, y + 33.8, 25.6, 3.8, '#8a4a24'); ellipse(c, x + 46, y + 34.6, 21, 2.4, '#a8622e'); rect(c, x + 32, y + 33, 8, 0.8, '#d89858');
      // blå rankor med blommor
      for (let i = 0; i < 5; i++) { const fx = x + 29 + i * 9.4, fy = y + 53 + (i % 2) * 7; if (i < 4) line(c, fx, fy, x + 29 + (i + 1) * 9.4, y + 53 + ((i + 1) % 2) * 7, '#6a9a68'); }
      for (let i = 0; i < 5; i++) { const fx = x + 29 + i * 9.4, fy = y + 53 + (i % 2) * 7; for (let a = 0; a < 5; a++) disc(c, fx + Math.cos(a * 1.256) * 2.2, fy + Math.sin(a * 1.256) * 2.2, 1.3, i % 2 ? '#d8687c' : '#4a78b8'); disc(c, fx, fy, 1, P.lamp1); }
      if (o.fixed) steam(c, x + 48, y + 26, t);
    },
    porcelain: true,
    shards: [{ poly: [[20, 36], [40, 36], [36, 58], [22, 62]], from: [-30, 26] }, { poly: [[56, 36], [76, 36], [74, 58], [58, 54]], from: [30, 28] }, { poly: [[36, 58], [58, 54], [60, 76], [38, 78]], from: [0, 36] }],
    steps: [
      { t: 'pussla' },
      { t: 'guld', path: [[40, 36], [36, 58], [22, 62]] },
      { t: 'guld', path: [[56, 36], [58, 54], [74, 58]] },
      { t: 'putsa', area: [12, 28, 72, 60], n: 3 },
    ],
  },
  // ---------- Vinterveckan ----------
  snoglob: {
    body(c, o, x, y, t) {
      svarv(c, 'globfot', x + 48, y + 62, 27, (v) => (v < 0.2 ? 22 : v < 0.75 ? 25 + v * 4 : 32), TRA); skylt(c, x + 36, y + 72, 24, 9);
      stampel(c, 'snoglob', x + 19, y + 8, 58, 58, (i, j, W) => {
        const a = W / 2, u = (i - a) / (a - 1), v = (j - a) / (a - 1), q = Math.hypot(u, v); if (q > 1) return Math.hypot(i - a, j - a) <= a ? P.ink0 : null;
        if (v > 0.52 + u * u * 0.18 - Math.sin(u * 7) * 0.03) return u + v < 0.7 ? '#ffffff' : '#d4e4f0';
        if (q > 0.92 && u + v > 0.3) return '#8cbcd4'; if (q > 0.95) return '#e8fafc'; const m = Math.hypot(u - 0.42, v + 0.45); if (m < 0.13) return '#fff6d0'; return v < -0.35 ? '#5c86b8' : v < 0.1 ? '#78a4cc' : '#9cc4dc';
      });
      // stugan och granarna
      lada(c, x + 34, y + 42, 18, 14, '#c8503e'); poly(c, [[x + 31, y + 43], [x + 43, y + 32], [x + 55, y + 43]], '#7c4a2a', P.ink0); poly(c, [[x + 32, y + 41.5], [x + 43, y + 31.5], [x + 54, y + 41.5], [x + 43, y + 36]], '#ffffff'); lada(c, x + 41, y + 47, 5, 9, TRA2); rect(c, x + 36, y + 46, 3.4, 4, P.lamp1); rect(c, x + 48, y + 46, 3, 4, P.lamp1);
      for (const [gx, gy, s] of [[62, 57, 1], [27, 56, 0.7]]) for (let i = 0; i < 3; i++) { const w = (4 + i * 2) * s, ty = y + gy - (20 - i * 5.4) * s; poly(c, [[x + gx, ty - 5 * s], [x + gx + w, ty + 5 * s], [x + gx - w, ty + 5 * s]], '#3f7c4a', P.ink0); poly(c, [[x + gx, ty - 5 * s], [x + gx + w * 0.4, ty - 1 * s], [x + gx - w * 0.5, ty + 1 * s]], '#ffffff'); }
      for (let i = 0; i < 16; i++) { const a = i * 2.4 + (o.fixed ? t * (0.6 + (i % 3) * 0.2) : 0), r = 5 + (i * 7) % 19; rect(c, x + 48 + Math.cos(a) * r, o.fixed ? y + 36 + Math.sin(a * 1.3) * r * 0.85 : y + 55 - (i % 3), i % 3 ? 1 : 1.6, i % 3 ? 1 : 1.6, P.white); }
      blank(c, x + 48, y + 37, 27);
    },
    steps: [
      { t: 'skruv', pts: [[28, 76], [68, 76]] },
      { t: 'putsa', area: [22, 12, 52, 50], n: 5 },
      { t: 'olja', pts: [[48, 75]] },
    ],
  },
  julgransfot: {
    body(c, o, x, y, t) {
      // granens nedersta grenar runt stammen, så att man ser vad foten är till för
      cyl(c, x + 41, y + 4, 14, 60, TRA2); for (let i = 0; i < 6; i++) line(c, x + 44 + (i % 3) * 3, y + 34 + i * 4, x + 44 + (i % 3) * 3, y + 37 + i * 4, '#5c3420');
      for (const [r, w, yy] of [[0, 40, 30], [1, 30, 18], [2, 20, 7]]) for (const s of [-1, 1]) { const g = r % 2 ? '#4a8a50' : '#3f7a48'; poly(c, [[x + 48, y + yy - 9], [x + 48 + s * w, y + yy + 5], [x + 48 + s * w * 0.76, y + yy + 5], [x + 48 + s * w * 0.66, y + yy + 9], [x + 48 + s * w * 0.42, y + yy + 5], [x + 48 + s * w * 0.3, y + yy + 9], [x + 48, y + yy + 4]], g, P.ink0); line(c, x + 48 + s * 3, y + yy - 6, x + 48 + s * w * 0.8, y + yy + 2, '#86b468'); }
      if (o.fixed) for (const [kx, ky, col] of [[24, 34, '#d8483e'], [70, 34, '#f6d050'], [36, 22, '#5a90dc'], [62, 21, '#d8483e'], [48, 12, '#f6d050']]) kula(c, x + kx, y + ky, 2.8, 2.8, col);
      const G = o.fixed ? '#3f8a4a' : '#7c7c64';
      for (const d of [-1, 1]) { ror(c, x + 48 + d * 16, y + 72, x + 48 + d * 29, y + 89, 6, 4.4, G); kula(c, x + 48 + d * 30, y + 89, 4, 2.6, G); }
      ror(c, x + 48, y + 74, x + 48, y + 90, 6, 5, G); kula(c, x + 48, y + 91, 4, 2.4, G);
      svarv(c, 'granfot', x + 48, y + 56, 22, (v) => (v < 0.2 ? 30 : 30 - v * v * 14), G); ellipse(c, x + 48, y + 57, 26, 3.6, '#2c3c30'); cyl(c, x + 41, y + 46, 14, 13, TRA2);
      if (o.fixed) { for (let i = 0; i < 5; i++) kula(c, x + 28 + i * 10, y + 67, 1.6, 1.6, MASSING, { kant: false }); } else rost(c, x, y, [[24, 63], [36, 68], [50, 64], [62, 69], [70, 62]]);
      for (const [sx, s] of [[26, 1], [70, -1]]) { ror(c, x + sx, y + 53, x + sx + s * 14, y + 53, 2.6, 2.6, STAL); }
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 3; i++) glimt(c, x + [24, 62, 48][i], y + [32, 19, 10][i], t + i * 0.8); },
    steps: [
      { t: 'knacka', pts: [[34, 68], [60, 70]] },
      { t: 'skruv', pts: [[26, 53], [70, 53]] },
      { t: 'olja', pts: [[26, 53], [70, 53]] },
    ],
  },
  vas: {
    body(c, o, x, y, t) {
      if (o.fixed) for (const [fx, fy, fc] of [[38, 5, '#e8788c'], [48, 0, '#f6d050'], [58, 5, '#c49ae0'], [32, 13, '#fff4dc'], [64, 13, '#e8604c']]) { line(c, x + 48, y + 22, x + fx, y + fy, '#4c8a4a', 1.2); for (let a = 0; a < 5; a++) disc(c, x + fx + Math.cos(a * 1.256) * 2.6, y + fy + Math.sin(a * 1.256) * 2.6, 1.9, fc); disc(c, x + fx, y + fy, 1.4, P.lamp3); }
      const b = (v) => (v < 0.05 ? 13 : v < 0.2 ? 9 + Math.pow((0.2 - v) / 0.15, 2) * 3 : v < 0.9 ? 9 + Math.sin(Math.min(1, (v - 0.2) / 0.62) * Math.PI * 0.86 + 0.1) * 18 : 13);
      svarv(c, 'vas', x + 48, y + 15, 74, b, '#3f9c98', { band: (v, s) => (v < 0.045 || v > 0.94 ? MASSING : (v > 0.31 && v < 0.33) || (v > 0.75 && v < 0.77) ? '#f0dca8' : v > 0.36 && v < 0.72 ? '#2f7c84' : null) });
      for (let i = 0; i < 3; i++) { const fx = x + 32 + i * 16, fy = y + 55; for (let a = 0; a < 6; a++) ellipse(c, fx + Math.cos(a * 1.047) * 4, fy + Math.sin(a * 1.047) * 5, 2, 2.4, i === 0 ? '#fff8ec' : i === 1 ? '#f4e4c8' : '#c8b498'); disc(c, fx, fy, 2, '#e8a03c'); }
      line(c, x + 33, y + 40, x + 30, y + 48, '#c4f0e8', 1.4);
    },
    porcelain: true,
    shards: [{ poly: [[24, 40], [48, 34], [46, 58], [24, 64]], from: [-26, 30] }, { poly: [[48, 34], [72, 42], [72, 62], [46, 58]], from: [28, 30] }, { poly: [[24, 64], [46, 58], [72, 62], [62, 82], [34, 82]], from: [0, 30] }],
    steps: [
      { t: 'pussla' },
      { t: 'guld', path: [[48, 34], [46, 58], [24, 64]] },
      { t: 'guld', path: [[46, 58], [72, 62]] },
      { t: 'putsa', area: [20, 10, 56, 78], n: 3 },
    ],
  },
  // ---------- Hamnen (rapportens s2) ----------
  skeppsklocka: {
    body(c, o, x, y, t) {
      const br = o.fixed ? MASSING : '#8c9c6c', b2 = o.fixed ? '#e8c060' : '#a4b48c';
      ring(c, x + 48, y + 9, 6, 3.4, b2); lada(c, x + 83, y + 40, 8, 20, b2); grop(c, x + 48, y + 50, 31, 31, '#4a3a30'); ring(c, x + 48, y + 50, 39, 28, br);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; kula(c, x + 48 + Math.cos(a) * 34.4, y + 50 + Math.sin(a) * 34.4, 2.8, 2.8, b2); }
      if (!o.fixed) for (const [a, b] of [[14, 34], [22, 72], [66, 80], [78, 30], [40, 14]]) { rect(c, x + a, y + b, 4, 2, '#5ca08c'); rect(c, x + a + 1, y + b + 2, 2, 2, '#7cbca4'); }
    },
    inner(c, o, x, y, t) { grop(c, x + 48, y + 50, 28, 28, '#6a4a30'); kugge(c, x + 42, y + 64, 5, MASSING2, 8); kugge(c, x + 38, y + 44, 8, MASSING, 11, o.fixed ? t : 0); kugge(c, x + 62, y + 44, 6, '#e8c878', 9, o.fixed ? -t * 1.3 : 0); },
    cover(c, o, x, y, t) { ring(c, x + 48, y + 50, 29, 25, STAL); tavla(c, x + 48, y + 50, 25, [2.2, 4.4], t, o.fixed); bage(c, x + 48, y + 50, 13, 1.8, 0.5, 1.4, '#d8483e'); blank(c, x + 48, y + 50, 25); },
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 9) > 0.7) { rect(c, x + 3, y + 46, 5, 2, P.lamp1); rect(c, x + 92, y + 46, 4, 2, P.lamp1); } glimt(c, x + 22, y + 28, t); },
    grab: [20, 22, 56, 56],
    steps: [
      { t: 'putsa', area: [10, 12, 76, 76], n: 5 },
      { t: 'skruv', pts: [[48, 22], [76, 50], [48, 78], [20, 50]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'fjader_trasig', at: [56, 58] },
      { t: 'satt_i', part: 'fjader', at: [56, 58] },
      { t: 'olja', pts: [[38, 44]] },
    ],
  },
  sextant: {
    body(c, o, x, y, t) {
      const cx = x + 48, cy = y + 14, R2 = 65, C = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r], L = (a, r0, r1, w, col) => ror(c, ...C(a, r0), ...C(a, r1), w, w, col);
      // ramen: två skänklar, tre tvärstag och bågen med gradskalan
      ror(c, ...C(1.05, 36), ...C(2.09, 36), 3, 3, MASSING2); bage(c, cx, cy + 46, 9, 3, 0, Math.PI * 1.99, MASSING2);
      L(1.05, 0, R2, 5, MASSING); L(2.09, 0, R2, 5, MASSING); bage(c, cx, cy, R2, 8, 1.0, 2.14, MASSING);
      if (!o.fixed) { const [bx, by] = C(1.76, R2); grop(c, bx, by, 4, 3, MASSING2); }
      for (let i = 0; i <= 22; i++) { const a = 1.06 + i * (1.02 / 22), [ax, ay] = C(a, R2 + 2), [bx, by] = C(a, R2 - (i % 5 ? 0 : 2)); line(c, ax, ay, bx, by, P.ink1); }
      const arm = o.fixed ? 1.5 + Math.sin(t * 1.5) * 0.25 : 1.3; L(arm, 0, R2 + 2, 4, STAL); { const [ax, ay] = C(arm, R2 + 1); lada(c, ax - 5, ay - 4, 10, 8, STAL); rect(c, ax - 3, ay - 2, 6, 4, '#fff6e2'); }
      lada(c, cx - 8, cy - 9, 16, 11, MASSING2); lada(c, cx - 6, cy - 7, 12, 7, '#8cd0e4', { inre: 1 }); line(c, cx - 3, cy - 2, cx + 1, cy - 6, P.white); kula(c, cx, cy + 3, 3, 3, MASSING);
      cyl(c, x + 12, y + 34, 9, 13, MASSING, { liggande: 1 }); cyl(c, x + 20, y + 35, 25, 11, '#4a3a40', { liggande: 1 }); cyl(c, x + 43, y + 36, 5, 9, MASSING, { liggande: 1 });
      lada(c, x + 63, y + 36, 9, 9, '#c8443c'); lada(c, x + 65, y + 38, 5, 5, '#ff9a84', { inre: 1 }); cyl(c, x + 58, y + 52, 8, 18, TRA);
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 3; i++) glimt(c, x + 74 + i * 7, y + 8 + i * 6, t + i * 0.7); },
    steps: [
      { t: 'knacka', pts: [[36, 76]] },
      { t: 'skruv', pts: [[48, 14]] },
      { t: 'olja', pts: [[48, 14], [62, 60]] },
      { t: 'putsa', area: [16, 10, 64, 74], n: 4 },
    ],
  },
  fyrlykta: {
    body(c, o, x, y, t) {
      const r = '#d0453c'; ring(c, x + 48, y + 4, 4.4, 2, STAL); cyl(c, x + 45, y + 7, 6, 5, STAL); svarv(c, 'fyrhuv', x + 48, y + 9, 15, (v) => 6 + Math.sqrt(v) * 19, r); lada(c, x + 21, y + 22, 54, 6, r, { hog: 1 });
      cyl(c, x + 25, y + 27, 46, 44, '#a83634'); lada(c, x + 19, y + 69, 58, 8, r, { hog: 1 }); svarv(c, 'fyrfot', x + 48, y + 76, 14, (v) => 20 + v * 6, r); for (let i = 0; i < 4; i++) kula(c, x + 28 + i * 13.3, y + 73, 1.5, 1.5, MASSING, { kant: false });
      if (!o.fixed) rost(c, x, y, [[28, 13], [60, 80], [40, 84], [66, 24]]);
    },
    inner(c, o, x, y, t) { lada(c, x + 29, y + 29, 38, 40, '#4a3a40', { inre: 1 }); cyl(c, x + 38, y + 56, 20, 11, MASSING); cyl(c, x + 43, y + 52, 10, 5, MASSING2); },
    cover(c, o, x, y, t) {
      // fresnellinsen: skikt av slipat glas runt en öga i mitten
      const A = o.fixed ? ['#fffbe0', '#fff0a0', '#f6d050', '#d8a030'] : ['#e4f8fa', '#b4e0ea', '#84bcd0', '#5c98b4'];
      stampel(c, 'fresnel' + (o.fixed ? 1 : 0), x + 29, y + 29, 38, 40, (i, j, W, H) => { if (i < 1 || j < 1 || i > W - 1 || j > H - 1) return P.ink0; const u = (i / W) * 2 - 1, v = (j / H) * 2 - 1, q = Math.hypot(u * 0.95, v); if (q < 0.34) return A[q < 0.18 ? 0 : 1]; const b = (q - 0.34) * 7 % 1; return A[Math.min(3, (b < 0.25 ? 0 : b < 0.7 ? 1 : 2) + (u > 0.55 ? 1 : 0))]; });
      line(c, x + 33, y + 44, x + 42, y + 33, P.white, 1.4); for (const sx of [28, 65]) cyl(c, x + sx, y + 28, 3.6, 42, '#d0453c');
    },
    fixedFx(c, o, x, y, t) { const a = t * 1.6, q = Math.cos(a), h = 5 + Math.abs(q) * 12; c.save(); c.globalAlpha = 0.28; poly(c, [[x + 48, y + 45], [x + 48 + q * 62, y + 48 - h], [x + 48 + q * 62, y + 48 + h], [x + 48, y + 51]], P.lamp0); c.restore(); glow(c, x + 48, y + 48, 40, P.lamp0, 1.2); },
    grab: [28, 28, 40, 42],
    steps: [
      { t: 'knacka', pts: [[32, 16], [64, 82]] },
      { t: 'skruv', pts: [[30, 24], [66, 24]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'veke_brand', at: [48, 50] },
      { t: 'satt_i', part: 'veke', at: [48, 50] },
      { t: 'putsa', area: [22, 8, 52, 80], n: 4 },
    ],
  },
  spelur: {
    body(c, o, x, y, t) {
      tra(c, x + 13, y + 20, 70, 68, TRA, 5); lada(c, x + 9, y + 85, 78, 6, TRA2); poly(c, [[x + 8, y + 21], [x + 48, y + 2], [x + 88, y + 21]], '#8a4e2c', P.ink0); poly(c, [[x + 16, y + 19.4], [x + 48, y + 5], [x + 80, y + 19.4]], '#b87440'); kula(c, x + 48, y + 14, 3, 3, MASSING); lada(c, x + 7, y + 18, 82, 5, TRA2);
      for (const sx of [15, 76]) cyl(c, x + sx, y + 23, 5, 62, '#935832');
      // scenen med ridå
      lada(c, x + 24, y + 59, 48, 25, '#28405c', { inre: 1 }); for (const [a, b] of [[34, 63], [58, 65], [46, 62], [64, 62]]) px(c, x + a, y + b, P.lamp0); lada(c, x + 25, y + 80, 46, 4, '#c98e52');
      for (const s of [-1, 1]) { poly(c, [[x + 48 + s * 23, y + 60], [x + 48 + s * 12, y + 60], [x + 48 + s * 18, y + 72], [x + 48 + s * 17, y + 80], [x + 48 + s * 23, y + 80]], '#b83a48'); line(c, x + 48 + s * 18, y + 61, x + 48 + s * 21, y + 78, '#e8687c'); }
      const k = o.fixed ? Math.sin(t * 6) : 0, dx = x + 48 + Math.round(k); poly(c, [[dx, y + 69], [dx + 6 + Math.abs(k) * 2, y + 77], [dx - 6 - Math.abs(k) * 2, y + 77]], '#f4a8bc', P.ink0); line(c, dx - 1, y + 77, dx - 1, y + 80, '#ffe0c8'); line(c, dx, y + 70, dx - 5, y + 66 + k, '#ffe0c8'); line(c, dx, y + 70, dx + 5, y + 66 - k, '#ffe0c8'); kula(c, dx, y + 66, 2.6, 2.6, '#ffe0c8'); rect(c, dx - 2, y + 63, 4, 1.4, '#7c4a2a');
    },
    inner(c, o, x, y, t) { grop(c, x + 48, y + 38, 18, 18, '#5a3c2c'); kugge(c, x + 42, y + 34, 7, MASSING, 9, o.fixed ? t : 0); kugge(c, x + 56, y + 44, 5, '#e8c878', 8, o.fixed ? -t * 1.4 : 0); },
    cover(c, o, x, y, t) { ring(c, x + 48, y + 38, 19, 16, MASSING); tavla(c, x + 48, y + 38, 16, [5.2, 2.6], t, o.fixed); blank(c, x + 48, y + 38, 16); },
    fixedFx(c, o, x, y, t) { notes(c, x + 48, y + 14, t); },
    grab: [28, 18, 40, 40],
    steps: [
      { t: 'skruv', pts: [[30, 38], [66, 38]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'kugge_trasig', at: [42, 34] },
      { t: 'satt_i', part: 'kugge', at: [42, 34] },
      { t: 'olja', pts: [[56, 44]] },
      { t: 'stam', kind: 'ton' },
    ],
  },
  // ---------- rapportens s3: åtta nya saker ----------
  skrivmaskin: {
    body(c, o, x, y, t) {
      const S = '#3c4450'; lada(c, x + 28, y + 1, 40, 24, '#fff6e2'); if (o.fixed) for (let i = 0; i < 4; i++) rect(c, x + 33, y + 5 + i * 3, 16 + ((i * 11) % 14), 1, P.ink2);
      cyl(c, x + 13, y + 16, 70, 11, '#54484c', { liggande: 1 }); for (const vx of [6, 82]) cyl(c, x + vx, y + 15, 8, 13, STAL, { liggande: 1 }); ror(c, x + 10, y + 14, x + 3, y + 7, 2.2, 2.2, STAL); kula(c, x + 3, y + 7, 2, 2, STAL);
      poly(c, [[x + 13, y + 30], [x + 83, y + 30], [x + 91, y + 86], [x + 5, y + 86]], S, P.ink0); poly(c, [[x + 14, y + 30], [x + 82, y + 30], [x + 82.4, y + 32], [x + 13.6, y + 32]], '#7c8894'); poly(c, [[x + 6, y + 82], [x + 90, y + 82], [x + 91, y + 86], [x + 5, y + 86]], '#282c38');
      line(c, x + 15, y + 34, x + 8, y + 82, '#5c6874'); lada(c, x + 13, y + 51, 70, 31, '#2c303c', { inre: 1 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const kx = x + 17 + r * 1.4 + i * 7.4, ky = y + 55.5 + r * 7; if (kx > x + 80) continue; kula(c, kx, ky, 2.7, 2.7, '#f0e4cc', { matt: 1 }); rect(c, kx - 0.6, ky - 0.6, 1.2, 1.2, P.ink1); } cyl(c, x + 28, y + 75, 40, 5, '#f0e4cc', { liggande: 1 });
      for (const fx of [10, 78]) lada(c, x + fx, y + 86, 9, 4, JARN);
    },
    inner(c, o, x, y, t) { lada(c, x + 15, y + 33, 66, 18, '#28242c', { inre: 1 }); for (let i = 0; i < 11; i++) { if (i === 8 && !o.fixed) continue; const a = -1.05 + i * 0.21; ror(c, x + 48 + Math.sin(a) * 6, y + 49, x + 48 + Math.sin(a) * 30, y + 48 - Math.cos(a) * 13, 1.4, 1.4, STAL); } svarv(c, 'typkorg', x + 48, y + 45, 6, (v) => 9 + v * 3, MASSING); },
    cover(c, o, x, y) { lada(c, x + 14, y + 33, 68, 18, '#4a5462', { hog: 1 }); lada(c, x + 30, y + 37, 36, 9, MASSING); text(c, 'TINKER', x + 48, y + 39, { align: 'c', color: P.ink0 }); },
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 7) > 0.6) glimt(c, x + 84, y + 8, 1); },
    grab: [14, 33, 68, 18],
    steps: [
      { t: 'putsa', area: [8, 30, 80, 56], n: 4 },
      { t: 'skruv', pts: [[20, 42], [76, 42]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'typarm_bojd', at: [62, 42] },
      { t: 'satt_i', part: 'typarm', at: [62, 42] },
      { t: 'olja', pts: [[48, 47]] },
    ],
  },
  grammofon: {
    body(c, o, x, y, t) {
      tra(c, x + 5, y + 61, 62, 27, TRA, 2); lada(c, x + 2, y + 86, 68, 5, TRA2); lada(c, x + 3, y + 58, 66, 5, '#c07c44');
      kula(c, x + 33, y + 56, 27, 6, '#34282e', { matt: 1 }); for (const r of [22, 17]) stampel(c, 'spar' + r, x + 33 - r, y + 56 - r * 0.2, r * 2, r * 0.4, (i, j, W, H) => { const q = Math.hypot((i - W / 2) / (W / 2), (j - H / 2) / (H / 2)); return q < 1 && q > 0.94 ? '#5c4a52' : null; });
      ellipse(c, x + 33, y + 56, 8, 2, '#d8483e'); const v0 = o.fixed ? t * 4 : 0.6; px(c, x + 33 + Math.cos(v0) * 5, y + 56 + Math.sin(v0) * 1.2, P.lamp0); for (let i = 0; i < 2; i++) px(c, x + 33 + Math.cos(v0 + i * 3.1) * 19, y + 56 + Math.sin(v0 + i * 3.1) * 4, '#a89ca0');
      ror(c, x + 67, y + 72, x + 77, y + 72, 2.6, 2.6, STAL); ror(c, x + 77, y + 72, x + 77, y + 80, 2.6, 2.6, STAL); cyl(c, x + 76, y + 79, 9, 5, TRA2, { liggande: 1 });
      // tratten: en rak hals som öppnar sig som en blomma
      ror(c, x + 47, y + 53, x + 57, y + 46, 3, 3.4, MASSING); kula(c, x + 46, y + 54, 3, 2.4, STAL); ror(c, x + 57, y + 47, x + 63, y + 33, 4, 10, MASSING);
      poly(c, [[x + 57, y + 37], [x + 51, y + 15], [x + 94, y + 21], [x + 69, y + 40]], '#c8923c', P.ink0); poly(c, [[x + 57, y + 36], [x + 51, y + 15], [x + 60, y + 16], [x + 61, y + 37]], '#f0d080'); poly(c, [[x + 66, y + 39], [x + 80, y + 20], [x + 94, y + 21], [x + 69, y + 40]], '#96602c'); for (const [a, b, d, e] of [[61, 37, 63, 20], [64, 38, 74, 21]]) line(c, x + a, y + b, x + d, y + e, '#96602c');
      kula(c, x + 73, y + 14, 22.6, 11, '#e8b850'); stampel(c, 'tratt', x + 54, y + 5.4, 38, 18, (i, j, W, H) => { const u = (i - W / 2) / (W / 2), v = (j - H / 2) / (H / 2), q = Math.hypot(u, v); if (q > 1) return null; if (Math.hypot(u + 0.14, v - 0.3) < 0.3) return '#3a2226'; const s = Math.sin(Math.atan2(v, u) * 10); return q > 0.62 ? (s > 0.6 ? '#8a5426' : '#a8682e') : s > 0.6 ? '#5c3420' : '#7a4726'; });
    },
    inner(c, o, x, y, t) { lada(c, x + 12, y + 66, 48, 17, '#4a2e22', { inre: 1 }); kugge(c, x + 24, y + 74, 5.4, MASSING, 8, o.fixed ? t * 2 : 0); kugge(c, x + 48, y + 74, 4.6, '#e8c878', 7, o.fixed ? -t * 2.4 : 0); },
    cover(c, o, x, y) { tra(c, x + 12, y + 66, 48, 17, '#c07c44', 8); skylt(c, x + 27, y + 71, 18, 6); },
    fixedFx(c, o, x, y, t) { notes(c, x + 74, y + 12, t); },
    grab: [12, 66, 48, 16],
    steps: [
      { t: 'putsa', area: [52, 0, 44, 44], n: 3 },
      { t: 'skruv', pts: [[16, 74], [56, 74]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'fjader_trasig', at: [36, 74] },
      { t: 'satt_i', part: 'fjader', at: [36, 74] },
      { t: 'olja', pts: [[24, 74], [48, 74]] },
      { t: 'stam', kind: 'ton' },
    ],
  },
  jordglob: {
    body(c, o, x, y, t) {
      svarv(c, 'globstativ', x + 48, y + 76, 14, (v) => (v < 0.5 ? 3.4 : 4 + Math.pow((v - 0.5) * 2, 1.4) * 17), TRA); bage(c, x + 48, y + 42, 34, 4, -Math.PI * 0.62, Math.PI * 0.62, MASSING);
      const st = Math.floor(((o.fixed ? t * 6 : 3) % 36 + 36) % 36);
      stampel(c, 'jord' + st, x + 17, y + 11, 62, 62, (i, j, W) => {
        const a = W / 2, u = (i - a) / (a - 1), v = (j - a) / (a - 1), q = u * u + v * v; if (q > 1) return Math.hypot(i - a, j - a) <= a ? P.ink0 : null;
        const nz = Math.sqrt(1 - q), lon = Math.atan2(u, nz) + st / 36 * Math.PI * 2, lat = Math.asin(v), n = Math.sin(lon * 2 + 1) * Math.cos(lat * 2.4 - 0.5) + 0.55 * Math.sin(lon * 3 - lat * 4) + 0.3 * Math.cos(lon * 5 + lat * 6), d = u * -0.52 + v * -0.62 + nz * 0.59, land = n > 0.42, is = Math.abs(lat) > 1.18;
        const R = ramp5(is ? '#f0f4f0' : land ? (n > 0.95 ? '#d8b868' : '#7cb450') : '#4a9cc8'); if (!land && !is && n > 0.3) return ramp5('#7cc4dc')[d > 0.3 ? 2 : 3]; return R[d > 0.95 && !land ? 0 : d > 0.74 ? 1 : d > 0.32 ? 2 : d > 0.02 ? 3 : 4];
      });
      if (!o.fixed) { line(c, x + 30, y + 24, x + 37, y + 34, P.ink2); line(c, x + 37, y + 34, x + 33, y + 44, P.ink2); }
      kula(c, x + 48, y + 8, 3, 3, MASSING); kula(c, x + 48, y + 76, 3, 2.6, MASSING); blank(c, x + 48, y + 42, 29);
    },
    fixedFx(c, o, x, y, t) { glimt(c, x + 26, y + 22, t); },
    steps: [
      { t: 'skruv', pts: [[48, 8], [48, 76]] },
      { t: 'olja', pts: [[48, 8], [48, 76]] },
      { t: 'putsa', area: [18, 12, 60, 60], n: 4 },
    ],
  },
  spegel: {
    body(c, o, x, y, t) {
      lada(c, x + 14, y + 85, 68, 6, TRA, { hog: 1 }); for (const sx of [18, 78]) { svarv(c, 'spegelben', x + sx, y + 34, 52, (v) => (v < 0.06 ? 3 : v > 0.9 ? 4 : 2 + Math.abs(Math.sin(v * 9)) * 0.9), TRA); kula(c, x + sx, y + 32, 3, 3, MASSING); }
      kula(c, x + 48, y + 44, 28, 38, MASSING); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; kula(c, x + 48 + Math.cos(a) * 24.8, y + 44 + Math.sin(a) * 34.6, 1.5, 1.5, '#f0d080', { kant: false }); }
      poly(c, [[x + 40, y + 9], [x + 48, y + 1], [x + 56, y + 9]], '#e8b850', P.ink0); kula(c, x + 48, y + 6, 2.6, 2.6, '#d8483e'); ellipse(c, x + 48, y + 44, 22, 32, P.ink1);
      stampel(c, 'spegelglas' + (o.fixed ? 1 : 0), x + 27, y + 13, 42, 62, (i, j, W, H) => { const u = (i - W / 2) / (W / 2), v = (j - H / 2) / (H / 2); if (u * u + v * v > 1) return null; const A = o.fixed ? ['#e4f8fa', '#b4e4ee', '#8cc8dc', '#6cb0cc'] : ['#b8b8ac', '#a4a49a', '#92928c', '#84847e'], d = u * 0.9 + v * 0.7; if (o.fixed && ((d > -0.62 && d < -0.42) || (d > -0.34 && d < -0.28))) return A[0]; return Math.hypot(u - 0.08, v - 0.06) > 0.92 ? A[3] : d < 0.25 ? A[1] : A[2]; });
      if (!o.fixed) for (let i = 0; i < 7; i++) ellipse(c, x + 36 + (i * 13) % 26, y + 26 + (i * 17) % 38, 3, 1.6, '#747468');
      for (const sx of [18, 78]) kula(c, x + sx, y + 44, 3.6, 3.6, MASSING);
    },
    fixedFx(c, o, x, y, t) { glimt(c, x + 36, y + 24, t); glimt(c, x + 60, y + 60, t + 1.3); },
    steps: [
      { t: 'skruv', pts: [[18, 44], [78, 44]] },
      { t: 'olja', pts: [[18, 44], [78, 44]] },
      { t: 'putsa', area: [30, 16, 36, 56], n: 5 },
    ],
  },
  cykelklocka: {
    body(c, o, x, y, t) {
      cyl(c, x + 2, y + 71, 92, 11, '#6c6468', { liggande: 1 }); cyl(c, x + 2, y + 69, 18, 15, '#a85c34', { liggande: 1 }); for (let i = 0; i < 4; i++) rect(c, x + 5 + i * 4, y + 71, 1, 11, '#7a3e22'); lada(c, x + 38, y + 62, 20, 24, JARN, { hog: 1 }); kula(c, x + 48, y + 80, 2.6, 2.6, STAL);
      const sk = o.fixed && Math.sin(t * 30) > 0.6 ? 1 : 0, m = o.fixed ? '#c4ccce' : '#a4a49c';
      ror(c, x + 70, y + 60, x + 87, y + 57, 4, 5, '#d8483e'); kula(c, x + 88, y + 57, 4.4, 4, '#d8483e');
      svarv(c, 'klockkupa' + (o.fixed ? 1 : 0), x + 48 + sk, y + 14, 50, (v) => (v < 0.88 ? 30 * Math.sqrt(1 - Math.pow(1 - Math.min(1, v / 0.8), 2)) + 0.4 : 33), m, { band: (v, s) => (v > 0.88 ? (o.fixed ? '#a8b0b4' : '#8c8c84') : o.fixed && s > 0.12 && s < 0.24 && v > 0.12 ? '#8c989e' : null) });
      if (o.fixed) { line(c, x + 30, y + 38, x + 36, y + 26, P.white, 3); line(c, x + 28, y + 46, x + 29, y + 42, P.white, 2); } else rost(c, x, y, [[26, 38], [58, 30], [42, 50], [64, 50], [34, 24]]);
      kula(c, x + 48 + sk, y + 12, 3.6, 3, MASSING);
    },
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 6) > 0) for (const [a, b, d, e] of [[8, 34, 13, 37], [6, 46, 12, 46], [88, 34, 83, 37], [90, 46, 84, 46]]) line(c, x + a, y + b, x + d, y + e, P.lamp0, 1.4); },
    steps: [
      { t: 'knacka', pts: [[30, 40], [66, 46]] },
      { t: 'skruv', pts: [[48, 12]] },
      { t: 'olja', pts: [[80, 58]] },
      { t: 'stam', kind: 'ton' },
    ],
  },
  kaffekvarn: {
    body(c, o, x, y, t) {
      tra(c, x + 17, y + 42, 62, 44, TRA, 7); lada(c, x + 13, y + 84, 70, 7, TRA2, { hog: 1 }); lada(c, x + 14, y + 39, 68, 6, '#c07c44'); lada(c, x + 25, y + 65, 46, 16, '#c07c44', { tra: 1, fro: 3 }); kula(c, x + 48, y + 73, 3, 3, MASSING);
      svarv(c, 'kvarnskal', x + 48, y + 22, 18, (v) => 25 - v * v * 9, MASSING); ellipse(c, x + 48, y + 22.6, 22, 3, '#5a3420'); for (let i = 0; i < 9; i++) kula(c, x + 31 + i * 4.2, y + 22 + (i % 2) * 1.6, 2, 1.4, '#7a4426', { matt: 1 });
      const a = o.fixed ? t * 5 : 0.6, hx = x + 48 + Math.cos(a) * 24, hy = y + 13 + Math.sin(a) * 4; cyl(c, x + 46, y + 12, 4, 12, STAL); ror(c, x + 48, y + 13, hx, hy, 3, 2.6, STAL); cyl(c, hx - 2.4, hy - 10, 5, 10, TRA2); kula(c, hx, hy - 10, 3.4, 3, '#c8443c'); kula(c, x + 48, y + 13, 3.4, 3, MASSING);
    },
    inner(c, o, x, y, t) { lada(c, x + 24, y + 46, 48, 17, '#4a2e22', { inre: 1 }); kugge(c, x + 40, y + 54, 6, STAL, 10, o.fixed ? t * 3 : 0); kugge(c, x + 58, y + 54, 5, MASSING, 8, o.fixed ? -t * 4 : 0); for (let i = 0; i < 9; i++) rect(c, x + 27 + i * 5, y + 60 + (i % 2), 2, 1, '#7a4426'); },
    cover(c, o, x, y) { tra(c, x + 24, y + 46, 48, 17, '#8c5230', 5); skylt(c, x + 35, y + 51, 26, 7); },
    fixedFx(c, o, x, y, t) { steam(c, x + 70, y + 64, t); },
    grab: [24, 46, 48, 16],
    steps: [
      { t: 'skruv', pts: [[28, 54], [68, 54]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'kugge_trasig', at: [40, 54] },
      { t: 'satt_i', part: 'kugge', at: [40, 54] },
      { t: 'olja', pts: [[48, 18]] },
      { t: 'putsa', area: [18, 36, 60, 52], n: 3 },
    ],
  },
  dockskap: {
    body(c, o, x, y, t) {
      lada(c, x + 64, y + 4, 9, 18, '#b85c44'); poly(c, [[x + 2, y + 34], [x + 26, y + 7], [x + 70, y + 7], [x + 94, y + 34]], '#c8503e', P.ink0);
      for (let r = 0; r < 5; r++) { const yy = y + 11 + r * 5, w = 24 + r * 4.7; rect(c, x + 48 - w, yy, w * 2, 1, '#8c2f30'); for (let i = 0; i < w / 3; i++) rect(c, x + 48 - w + i * 6 + (r % 2) * 3, yy - 4, 1, 4, '#a03a32'); rect(c, x + 48 - w + 2, yy - 4, w * 2 - 4, 0.8, '#e8705a'); }
      lada(c, x + 9, y + 33, 78, 55, '#f0b4ac', { hog: 1 }); for (let i = 0; i < 7; i++) rect(c, x + 11, y + 40 + i * 7, 74, 0.7, '#d89490'); lada(c, x + 7, y + 58, 82, 4, '#fff4e0'); lada(c, x + 5, y + 86, 86, 5, '#8cac64');
      for (const [wx, wy] of [[19, 38], [57, 38], [19, 65]]) {
        lada(c, x + wx - 1, y + wy - 1, 20, 18, '#fff4e0'); lada(c, x + wx + 1, y + wy + 1, 16, 14, o.fixed ? '#ffd668' : '#5c7c98', { inre: 1 }); if (o.fixed) rect(c, x + wx + 3, y + wy + 3, 5, 4, '#fff6c0'); poly(c, [[x + wx + 2, y + wy + 2], [x + wx + 7, y + wy + 2], [x + wx + 2, y + wy + 9]], o.fixed ? '#fff' : '#a8b8c4'); poly(c, [[x + wx + 16, y + wy + 2], [x + wx + 11, y + wy + 2], [x + wx + 16, y + wy + 9]], o.fixed ? '#fff' : '#a8b8c4'); rect(c, x + wx + 8.4, y + wy + 1, 1, 14, '#fff4e0');
        cyl(c, x + wx - 1, y + wy + 16, 20, 4, TRA, { liggande: 1 }); for (let i = 0; i < 5; i++) rect(c, x + wx + 1 + i * 3.6, y + wy + 14.4, 2, 2, ['#d8483e', '#f6d050', '#e87ca0'][i % 3]);
      }
      lada(c, x + 56, y + 64, 19, 23, '#fff4e0'); lada(c, x + 58, y + 66, 15, 21, '#4a9c94'); lada(c, x + 61, y + 69, 9, 6, o.fixed ? '#ffe08a' : '#5c7c98', { inre: 1 }); kula(c, x + 70, y + 79, 1.3, 1.3, MASSING);
      if (!o.fixed) { ror(c, x + 11, y + 43, x + 18, y + 49, 2.4, 2.4, TRA2); line(c, x + 85, y + 38, x + 79, y + 50, P.ink1); }
    },
    fixedFx(c, o, x, y, t) { for (const [wx, wy] of [[28, 46], [66, 46], [28, 73]]) glow(c, x + wx, y + wy, 12 + Math.sin(t * 3 + wx) * 1.5, P.lamp0, 0.8); },
    steps: [
      { t: 'knacka', pts: [[16, 46], [82, 44]] },
      { t: 'skruv', pts: [[14, 36], [82, 36]] },
      { t: 'loda', wires: [{ from: [22, 82], to: [34, 72] }] },
      { t: 'putsa', area: [10, 8, 76, 80], n: 4 },
    ],
  },
  snurra: {
    body(c, o, x, y, t) {
      const st = o.fixed ? Math.floor(t * 12) % 4 : 0, tl = o.fixed ? Math.sin(t * 2) * 2 : 3; x += Math.round(tl * 0.3);
      cyl(c, x + 45, y + 5, 6, 20, LJUSTRA); kula(c, x + 48, y + 5, 5, 4, '#d8483e'); ror(c, x + 48, y + 82, x + 48, y + 91, 4.4, 1.6, STAL);
      const F = ['#d8483e', '#f6c848', '#4aa498', '#8c64b8']; svarv(c, 'snurra', x + 48, y + 22, 61, (v) => (v < 0.14 ? 8 + (v / 0.14) * 28 : v < 0.24 ? 37 : 37 * Math.pow(Math.max(0, 1 - (v - 0.24) / 0.78), 0.8) + 1.6), LJUSTRA, { vrid: st, band: (v) => (v < 0.11 ? null : v < 0.24 ? F[st] : v < 0.27 || (v > 0.46 && v < 0.49) || (v > 0.68 && v < 0.71) ? '#fff0c8' : F[(st + (v < 0.48 ? 1 : v < 0.7 ? 2 : 3)) % 4]) });
      for (let i = 0; i < 6; i++) { const a = ((i / 6 + (o.fixed ? t * 0.9 : 0)) % 1) * 2 - 1; const r = Math.sin(a * 1.57) * 34; poly(c, [[x + 48 + r, y + 30], [x + 48 + r + 2, y + 33], [x + 48 + r, y + 36], [x + 48 + r - 2, y + 33]], '#fff0c8'); }
      if (!o.fixed) { line(c, x + 30, y + 40, x + 37, y + 50, P.ink0); line(c, x + 60, y + 42, x + 66, y + 36, P.ink0); }
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.57; rect(c, x + 48 + Math.cos(a) * 42, y + 48 + Math.sin(a) * 8, 3, 1, P.lamp0); } },
    steps: [
      { t: 'knacka', pts: [[34, 42], [62, 38]] },
      { t: 'olja', pts: [[48, 86]] },
      { t: 'putsa', area: [12, 24, 72, 60], n: 4 },
    ],
  },
  // ---------- Stationen (1.3, expansionen E1): svårare saker med fler handgrepp ----------
  stationsur: {
    body(c, o, x, y, t) {
      const G = o.fixed ? '#3f8a50' : '#74806c'; cyl(c, x + 6, y + 3, 84, 7, G, { liggande: 1 }); kula(c, x + 7, y + 6.5, 4, 4, MASSING); kula(c, x + 89, y + 6.5, 4, 4, MASSING); for (const s of [-1, 1]) { bage(c, x + 48 + s * 26, y + 15, 7, 2.4, 0, Math.PI * 1.99, G); bage(c, x + 48 + s * 13, y + 13, 4, 2, 0, Math.PI * 1.99, G); }
      cyl(c, x + 44, y + 9, 8, 15, G); grop(c, x + 48, y + 56, 28, 28, '#3c342c'); ring(c, x + 48, y + 56, 35, 27, G); ring(c, x + 48, y + 56, 35, 32.6, MASSING);
      if (!o.fixed) rost(c, x, y, [[18, 42], [72, 70], [26, 80], [60, 24], [16, 60]]);
    },
    inner(c, o, x, y, t) { grop(c, x + 48, y + 56, 27, 27, '#6a4a30'); kugge(c, x + 44, y + 72, 5, MASSING2, 8); kugge(c, x + 38, y + 50, 9, MASSING, 11, o.fixed ? t : 0); kugge(c, x + 60, y + 48, 7, '#e8c878', 9, o.fixed ? -t * 1.2 : 0); },
    cover(c, o, x, y, t) { ring(c, x + 48, y + 56, 28, 25, MASSING); tavla(c, x + 48, y + 56, 25, [4.8, 1.2], t, o.fixed, { col: o.fixed ? '#fff6d8' : '#dcd2ba' }); blank(c, x + 48, y + 56, 25); if (!o.fixed) { ellipse(c, x + 36, y + 64, 6, 3, '#b4a88c'); ellipse(c, x + 60, y + 46, 5, 2.4, '#b4a88c'); } },
    fixedFx(c, o, x, y, t) { glow(c, x + 48, y + 56, 32 + Math.sin(t * 2), P.lamp0, 0.6); },
    grab: [22, 30, 52, 52],
    steps: [
      { t: 'knacka', pts: [[48, 16]] },
      { t: 'putsa', area: [14, 22, 68, 68], n: 5 },
      { t: 'skruv', pts: [[48, 26], [78, 56], [48, 86], [18, 56]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'kugge_trasig', at: [38, 50] },
      { t: 'satt_i', part: 'kugge', at: [38, 50] },
      { t: 'ta_ur', part: 'fjader_trasig', at: [60, 62] },
      { t: 'satt_i', part: 'fjader', at: [60, 62] },
      { t: 'olja', pts: [[48, 56], [44, 70]] },
    ],
  },
  lokmodell: {
    body(c, o, x, y, t) {
      const G = '#3f8a4c'; cyl(c, x + 1, y + 82, 94, 4, STAL, { liggande: 1 }); for (let i = 0; i < 8; i++) lada(c, x + 4 + i * 11.4, y + 86, 8, 5, TRA2);
      cyl(c, x + 18, y + 24, 9, 20, JARN); svarv(c, 'loktratt', x + 22.5, y + 16, 10, (v) => 9 - v * 3.4, '#c8443c'); kula(c, x + 41, y + 41, 6.4, 6.4, MASSING); kula(c, x + 52, y + 41, 3, 4, MASSING2);
      cyl(c, x + 12, y + 41, 50, 26, G, { liggande: 1 }); for (const bx of [16, 32, 47]) rect(c, x + bx, y + 42, 2, 24, MASSING); kula(c, x + 12, y + 54, 4, 11, JARN); lada(c, x + 5, y + 62, 14, 8, '#c8443c'); kula(c, x + 11, y + 46, 3.4, 3.4, o.fixed ? '#ffe27a' : STAL);
      lada(c, x + 57, y + 29, 31, 39, G, { hog: 1 }); lada(c, x + 62, y + 33, 20, 13, o.fixed ? '#ffd86a' : '#5c809a', { inre: 1 }); rect(c, x + 71.4, y + 34, 1.4, 11, '#2c6438'); lada(c, x + 52, y + 24, 41, 6, '#c8443c', { hog: 1 }); lada(c, x + 14, y + 66, 76, 5, JARN);
      const sp = o.fixed ? t * 6 : 0; for (const [wx, r] of [[26, 9], [46, 9], [72, 8]]) { if (!o.fixed && wx === 46) continue; hjulet(c, x + wx, y + 74, r, '#d0453c', sp); }
      ror(c, x + 26 + Math.cos(sp) * 4, y + 74 + Math.sin(sp) * 4, x + 46 + Math.cos(sp) * 4, y + 74 + Math.sin(sp) * 4, 2.6, 2.6, STAL);
    },
    inner(c, o, x, y, t) { lada(c, x + 60, y + 48, 25, 17, '#3c2c2c', { inre: 1 }); cyl(c, x + 63, y + 51, 9, 11, STAL); lada(c, x + 74, y + 51, 8, 5, MASSING); },
    cover(c, o, x, y) { lada(c, x + 59, y + 47, 27, 19, '#4c9c58', { hog: 1 }); text(c, '7', x + 72.5, y + 52, { align: 'c', color: '#ffe08a' }); },
    fixedFx(c, o, x, y, t) { steam(c, x + 24, y + 13, t); steam(c, x + 26, y + 9, t + 0.4); },
    grab: [59, 47, 26, 18],
    steps: [
      { t: 'skruv', pts: [[62, 50], [82, 50]] },
      { t: 'lossa' },
      { t: 'loda', wires: [{ from: [64, 60], to: [76, 54] }] },
      { t: 'ta_ur', part: 'hjul_trasigt', at: [46, 74] },
      { t: 'satt_i', part: 'hjul', at: [46, 74] },
      { t: 'olja', pts: [[26, 74], [46, 74], [72, 74]] },
      { t: 'putsa', area: [10, 22, 80, 46], n: 4 },
    ],
  },
  gubbelada: {
    body(c, o, x, y, t) {
      const up = o.fixed ? Math.abs(Math.sin(t * 3)) * 5 : 0, F = ['#d8483e', '#4aa498', '#8c64b8'];
      if (o.fixed) {
        const by = y + 24 - up; spiral(c, x + 48, y + 42 - up / 2, 13, 18 + up, 4, STAL); poly(c, [[x + 34, by + 21], [x + 40, by + 8], [x + 56, by + 8], [x + 62, by + 21]], '#d8483e', P.ink0); poly(c, [[x + 48, by + 8], [x + 56, by + 8], [x + 62, by + 21], [x + 48, by + 21]], '#f6c848'); for (const s of [-1, 1]) { ror(c, x + 48 + s * 9, by + 11, x + 48 + s * 18, by + 4, 4, 3.4, s < 0 ? '#d8483e' : '#f6c848'); kula(c, x + 48 + s * 19, by + 3, 2.6, 2.6, '#fff4e0'); }
        for (let i = 0; i < 6; i++) kula(c, x + 38 + i * 4, by + 9, 2.4, 2, '#fff4e0', { matt: 1 }); for (const s of [-1, 1]) kula(c, x + 48 + s * 9, by - 1, 4, 5, '#e87c3c', { matt: 1 }); kula(c, x + 48, by, 9, 8.6, '#ffe0c8'); poly(c, [[x + 40, by - 6], [x + 56, by - 6], [x + 50, by - 20]], '#4aa498', P.ink0); rect(c, x + 41, by - 8, 14, 1.4, '#a8e4d8'); kula(c, x + 50, by - 20, 2.6, 2.6, '#f6c848');
        rect(c, x + 44, by - 3, 1.6, 3, P.ink0); rect(c, x + 51, by - 3, 1.6, 3, P.ink0); kula(c, x + 48, by + 1, 2.2, 2, '#d8483e'); line(c, x + 45, by + 4, x + 51, by + 4, '#a03a32', 1.2); ellipse(c, x + 42, by + 2, 1.6, 1, '#f08a7c'); ellipse(c, x + 54, by + 2, 1.6, 1, '#f08a7c');
      }
      lada(c, x + 21, y + 46, 54, 45, '#f0c04c', { hog: 1 }); for (const [a, b] of [[22, 47], [70, 47], [22, 86], [70, 86]]) lada(c, x + a, y + b, 4, 4, MASSING2); klossar(c, x, y, F);
      if (!o.fixed) { lada(c, x + 18, y + 39, 60, 8, '#e0a03c', { hog: 1 }); poly(c, [[x + 38, y + 41], [x + 44, y + 36], [x + 58, y + 40]], '#d8483e', P.ink0); }
      cyl(c, x + 74, y + 62, 10, 5, STAL, { liggande: 1 }); const hv = o.fixed ? Math.round(Math.sin(t * 6) * 3) : 0; ror(c, x + 84, y + 65, x + 84, y + 57 + hv, 2.4, 2.4, STAL); kula(c, x + 84, y + 56 + hv, 3, 3, '#d8483e');
    },
    inner(c, o, x, y, t) { lada(c, x + 25, y + 49, 46, 38, '#4a2e22', { inre: 1 }); lada(c, x + 38, y + 80, 20, 6, TRA2); },
    cover(c, o, x, y) { lada(c, x + 23, y + 48, 50, 41, '#f0c04c', { hog: 1 }); klossar(c, x, y, ['#d8483e', '#4aa498', '#8c64b8']); },
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 3) > 0.6) for (let i = 0; i < 6; i++) rect(c, x + 18 + i * 12, y + 4 + (i % 3) * 7, 2, 2, [P.lamp0, P.rose0, P.teal0][i % 3]); },
    grab: [24, 48, 48, 40],
    steps: [
      { t: 'skruv', pts: [[26, 50], [70, 50], [26, 86], [70, 86]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'fjader_trasig', at: [48, 66] },
      { t: 'satt_i', part: 'fjader', at: [48, 66] },
      { t: 'sy', path: [[38, 39], [44, 42], [50, 42], [58, 39]] },
      { t: 'olja', pts: [[78, 65]] },
      { t: 'putsa', area: [18, 42, 60, 50], n: 4 },
    ],
  },
  projektor: {
    body(c, o, x, y, t) {
      const sp = o.fixed ? t * 4 : 0;
      for (const [a, b, d, e] of [[30, 33, 36, 46], [62, 33, 58, 46]]) ror(c, x + a, y + b, x + d, y + e, 4, 4, JARN);
      for (const rx of [30, 62]) { ring(c, x + rx, y + 19, 16, 12.6, STAL); grop(c, x + rx, y + 19, 12.6, 12.6, rx === 30 ? '#7a4a30' : '#54484c'); for (let a = 0; a < 3; a++) { const v = sp + a * 2.09; ror(c, x + rx, y + 19, x + rx + Math.cos(v) * 12.6, y + 19 + Math.sin(v) * 12.6, 3, 3, STAL); } kula(c, x + rx, y + 19, 3, 3, MASSING); }
      for (const fx of [16, 62]) { ror(c, x + fx + 6, y + 76, x + fx + 2 + (fx > 40 ? 8 : 0), y + 88, 5, 4, JARN); } lada(c, x + 10, y + 87, 70, 5, JARN); lada(c, x + 13, y + 43, 64, 34, '#4c7078', { hog: 1 }); rect(c, x + 16, y + 74, 58, 1, MASSING);
      cyl(c, x + 76, y + 50, 7, 18, JARN, { liggande: 1 }); cyl(c, x + 82, y + 52, 10, 14, MASSING, { liggande: 1 }); kula(c, x + 91, y + 59, 2.4, 6, o.fixed ? '#fff4b0' : '#5c809a');
    },
    inner(c, o, x, y, t) { lada(c, x + 20, y + 48, 50, 24, '#34282e', { inre: 1 }); lada(c, x + 24, y + 65, 14, 5, JARN); lada(c, x + 44, y + 52, 12, 10, '#c86c48'); },
    cover(c, o, x, y) { lada(c, x + 19, y + 47, 52, 26, '#5c848c', { hog: 1 }); for (let i = 0; i < 6; i++) lada(c, x + 42 + i * 4.4, y + 52, 3, 15, '#2c444c', { inre: 1 }); skylt(c, x + 25, y + 56, 13, 7); },
    fixedFx(c, o, x, y, t) { c.save(); c.globalAlpha = 0.3 + Math.sin(t * 20) * 0.05; poly(c, [[x + 92, y + 55], [x + 114, y + 42], [x + 114, y + 76], [x + 92, y + 63]], P.lamp0); c.restore(); glow(c, x + 91, y + 59, 10, P.lamp0, 1); },
    grab: [19, 47, 52, 26],
    steps: [
      { t: 'skruv', pts: [[22, 50], [68, 50]] },
      { t: 'lossa' },
      { t: 'ta_ur', part: 'glodlampa_trasig', at: [31, 58] },
      { t: 'satt_i', part: 'glodlampa', at: [31, 58] },
      { t: 'loda', wires: [{ from: [24, 68], to: [44, 60] }, { from: [66, 68], to: [52, 60] }] },
      { t: 'olja', pts: [[30, 20], [62, 20]] },
      { t: 'putsa', area: [72, 46, 22, 26], n: 3 },
    ],
  },
  teleskop: {
    body(c, o, x, y, t) {
      ror(c, x + 48, y + 54, x + 51, y + 92, 4, 3.4, TRA2); ror(c, x + 48, y + 54, x + 22, y + 92, 5, 3.6, TRA); ror(c, x + 48, y + 54, x + 75, y + 92, 5, 3.6, TRA); ror(c, x + 35, y + 74, x + 62, y + 74, 2, 2, MASSING2); for (const [a, b] of [[22, 92], [75, 92], [51, 92]]) kula(c, x + a, y + b, 2.4, 1.8, JARN);
      ror(c, x + 13, y + 69, x + 22, y + 64, 6, 6, JARN); ror(c, x + 21, y + 64.4, x + 47, y + 49, 9, 9, MASSING); ror(c, x + 45, y + 50, x + 73, y + 34, 13, 13, '#8c4a3c'); ror(c, x + 71, y + 35, x + 86, y + 26.4, 17, 17, MASSING); for (const [a, b, w] of [[46, 49.6, 15], [58, 42.6, 15]]) ror(c, x + a, y + b, x + a + 2.6, y + b - 1.5, w, w, '#e8c878');
      ror(c, x + 38, y + 44, x + 54, y + 34.6, 4, 4, STAL);
      if (o.fixed) { kula(c, x + 86.6, y + 26, 5, 8, '#7cc4e4'); line(c, x + 84, y + 24, x + 86, y + 20, P.white); } else { kula(c, x + 86.6, y + 26, 5, 8, '#4a3a40', { matt: 1 }); for (const [a, b] of [[58, 40], [64, 36]]) grop(c, x + a, y + b, 3, 2.4, '#7a3c30'); }
      kula(c, x + 48, y + 52, 5, 5, MASSING2);
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 4; i++) glimt(c, x + 56 + i * 11, y + 4 + (i % 2) * 9, t + i * 0.6); },
    steps: [
      { t: 'knacka', pts: [[58, 42], [64, 36]] },
      { t: 'ta_ur', part: 'lins_sprucken', at: [86, 26] },
      { t: 'satt_i', part: 'lins', at: [86, 26] },
      { t: 'skruv', pts: [[48, 52]] },
      { t: 'olja', pts: [[48, 52], [17, 67]] },
      { t: 'putsa', area: [14, 18, 78, 54], n: 5 },
    ],
  },
};

// porslinsbitarna: saken ritas på en egen canvas och skärs i bitar längs polygonerna (cachas per sak)
const shardCache = new Map();
export function shardImages(id, z = 1) {
  const key = id + '@' + z;
  if (shardCache.has(key)) return shardCache.get(key);
  const it = ITEMS[id], S = Math.ceil(96 * z);
  const full = document.createElement('canvas'); full.width = full.height = S;
  const fc = full.getContext('2d'); fc.imageSmoothingEnabled = false; fc.__z = z;
  it.body(fc, { fixed: false }, 0, 0, 0); fc.__z = 0;
  const path = (g, poly) => { g.beginPath(); poly.forEach(([px2, py], i) => (i ? g.lineTo(px2 * z, py * z) : g.moveTo(px2 * z, py * z))); g.closePath(); g.fill(); };
  const hard = (g) => { const d = g.getImageData(0, 0, S, S); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 127 ? 255 : 0; g.putImageData(d, 0, 0); };
  const cut = (poly) => {
    const k = document.createElement('canvas'); k.width = k.height = S;
    const g = k.getContext('2d');
    g.drawImage(full, 0, 0);
    g.globalCompositeOperation = 'destination-in'; path(g, poly);
    hard(g); return k;
  };
  let base = full;
  const pieces = (it.shards || []).filter((s) => s.poly).map((s) => cut(s.poly));
  if (pieces.length) {
    base = document.createElement('canvas'); base.width = base.height = S;
    const bg = base.getContext('2d'); bg.drawImage(full, 0, 0);
    bg.globalCompositeOperation = 'destination-out';
    for (const s of it.shards) if (s.poly) path(bg, s.poly);
    hard(bg);
  }
  const out = { base, pieces };
  shardCache.set(key, out);
  return out;
}

// smutsfläckarna för putsa: deterministiska positioner i området
export function dirtSpots(area, n, seed) {
  const [ax, ay, aw, ah] = area, out = [];
  for (let i = 0; i < n; i++) out.push({ x: ax + 8 + rnd(seed * 31 + i * 7) * (aw - 16), y: ay + 8 + rnd(seed * 17 + i * 13) * (ah - 16), r: 7 + Math.floor(rnd(seed + i * 5) * 4), hp: 1 });
  return out;
}

// liten bild av saken (kön, hyllan, boken): saken ritas i 96 och vägs ihop till storleken, konturen läggs på efteråt.
// Varje storlek får sin egen bild, så att en bildpunkt alltid är en bildpunkt.
const thumbs = new Map();
export function thumb(c, id, x, y, size = 24) {
  const key = id + size;
  let k = thumbs.get(key);
  if (!k) {
    const it = ITEMS[id]; if (!it) return;
    const Q = 6, N = size - 2, big = document.createElement('canvas'); big.width = big.height = N * Q;
    const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.__z = N * Q / 96;
    it.body(g, { fixed: true, parts: {} }, 0, 0, 0);
    for (const s of it.shards || []) s.draw?.(g, s.at[0], s.at[1]);
    if (it.cover) it.cover(g, { fixed: true }, 0, 0, 0);
    if (it.needle) it.needle(g, {}, 0, 0, -Math.PI / 2 + 0.5);
    k = document.createElement('canvas'); k.width = k.height = size;
    const s = k.getContext('2d'), src = g.getImageData(0, 0, N * Q, N * Q).data, dst = s.createImageData(size, size);
    for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
      let r = 0, gg = 0, b = 0, w = 0, n = 0;
      for (let dy = 0; dy < Q; dy++) for (let dx = 0; dx < Q; dx++) {
        const i = ((yy * Q + dy) * N * Q + xx * Q + dx) * 4; if (src[i + 3] < 128) continue; n++;
        const v = src[i] === 0x2a && src[i + 1] === 0x1c ? 0.35 : 1; r += src[i] * v; gg += src[i + 1] * v; b += src[i + 2] * v; w += v;
      }
      if (n < Q * Q * 0.42) continue;
      const j = ((yy + 1) * size + xx + 1) * 4; dst.data[j] = r / w; dst.data[j + 1] = gg / w; dst.data[j + 2] = b / w; dst.data[j + 3] = 255;
    }
    s.putImageData(dst, 0, 0);
    selout(k);
    thumbs.set(key, k);
  }
  c.drawImage(k, Math.round(x), Math.round(y));
}
