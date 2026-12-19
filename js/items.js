// Sakerna som lagas, ritade i koden i en ruta på 96×96 pixlar (ox, oy = rutans övre vänstra hörn).
// Varje sak har: body (själva saken), inner (det som syns när locket är av), cover (locket), fixed (hur den ser ut när
// den fungerar igen) och steps: handgreppen i ordning. Positionerna i stegen är i rutans koordinater.
// Stegtyperna (steps.js): skruv, lossa, ta_ur, satt_i, olja, putsa, sy, guld, pussla, loda, knacka, stam.
import { PAL, rect, px, disc, ball, ellipse, line, glow, dither, rnd, selout, clear, hole } from './gfx.js';
import { text } from './font.js';

const P = PAL;
// ---------- små ritverktyg ----------
function gear(c, x, y, r, col, teeth = 8, missing = -1, rot = 0) {
  for (let a = 0; a < teeth; a++) {
    if (a === missing) continue;
    const ang = rot + a * Math.PI * 2 / teeth;
    const tx = x + Math.cos(ang) * (r + 1), ty = y + Math.sin(ang) * (r + 1);
    rect(c, tx - 1.5, ty - 1.5, 3, 3, P.ink0);
  }
  ball(c, x, y, r, col); disc(c, x, y, Math.max(1, r * 0.35), P.ink0);
  rect(c, x - r * 0.6, y - r * 0.6, Math.max(1, r * 0.4), 1, P.brass0);
}
function screwHole(c, x, y) { disc(c, x, y, 2, P.ink1); }
function face(c, x, y, r, hands, t, run) {
  ball(c, x, y, r, P.paper);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rect(c, x + Math.cos(a) * (r - 3) - 0.5, y + Math.sin(a) * (r - 3) - 0.5, i % 3 ? 1 : 2, i % 3 ? 1 : 2, P.ink2); }
  const m = run ? t * 0.8 : hands[0], h = run ? t * 0.07 : hands[1];
  line(c, x, y, x + Math.cos(m - Math.PI / 2) * (r - 5), y + Math.sin(m - Math.PI / 2) * (r - 5), P.ink0);
  line(c, x, y, x + Math.cos(h - Math.PI / 2) * (r - 9), y + Math.sin(h - Math.PI / 2) * (r - 9), P.ink0, 2);
  disc(c, x, y, 1.5, P.red1);
}
function notes(c, x, y, t) { for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1), nx = x + Math.sin(k * 6 + i) * 8 + i * 6 - 6, ny = y - k * 30; c.save(); c.globalAlpha = 1 - k; text(c, '♪', nx, ny, { color: [P.lamp1, P.rose1, P.teal0][i], outline: P.ink0 }); c.restore(); } }
function steam(c, x, y, t) { for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = 0.7 * (1 - k); disc(c, x + Math.sin(k * 7 + i * 2) * 3 + (i - 1) * 4, y - k * 22, 2 + k * 2, P.paper); c.restore(); } }

// ---------- reservdelarna (ritas runt sin mittpunkt) ----------
export const PARTS = {
  fjader_trasig: (c, x, y) => { for (let i = 0; i < 4; i++) { line(c, x - 6, y - 8 + i * 4, x + 6, y - 6 + i * 4, P.grey2, 2); } line(c, x - 6, y + 8, x - 2, y + 12, P.grey2, 2); line(c, x + 3, y + 5, x + 9, y + 9, P.grey2, 2); },
  fjader: (c, x, y) => { for (let i = 0; i < 6; i++) { line(c, x - 6, y - 10 + i * 4, x + 6, y - 8 + i * 4, P.ink0, 2); line(c, x - 5, y - 10 + i * 4, x + 5, y - 8 + i * 4, P.grey0); } },
  kugge_trasig: (c, x, y) => { gear(c, x, y, 7, P.grey2, 8, 2); line(c, x - 2, y - 6, x + 3, y + 2, P.ink0); },
  kugge: (c, x, y) => gear(c, x, y, 7, P.brass1, 8),
  hjul_trasigt: (c, x, y) => { ball(c, x, y, 8, P.grey2); disc(c, x, y, 3, P.ink1); line(c, x - 7, y - 3, x + 2, y + 7, P.ink0, 2); clear(c, x + 3, y - 8, 5, 5); },
  hjul: (c, x, y) => { ball(c, x, y, 8, P.red1); disc(c, x, y, 5, P.red2); for (let a = 0; a < 4; a++) line(c, x, y, x + Math.cos(a * 1.57) * 6, y + Math.sin(a * 1.57) * 6, P.brass1); disc(c, x, y, 2, P.brass1); },
  lins_sprucken: (c, x, y) => { ball(c, x, y, 9, P.grey1); line(c, x - 6, y - 5, x + 1, y + 1, P.white); line(c, x + 1, y + 1, x + 6, y - 2, P.white); line(c, x + 1, y + 1, x - 1, y + 8, P.white); },
  lins: (c, x, y) => { ball(c, x, y, 9, P.rain3); disc(c, x, y, 6, P.sky1); rect(c, x - 4, y - 5, 3, 2, P.white); px(c, x + 3, y + 3, P.sky0); },
  glodlampa_trasig: (c, x, y) => { ball(c, x, y - 2, 6, P.grey1); rect(c, x - 3, y + 4, 6, 5, P.grey2); line(c, x - 2, y - 2, x + 2, y - 4, P.ink0); },
  glodlampa: (c, x, y) => { ball(c, x, y - 2, 6, P.lamp0); rect(c, x - 3, y + 4, 6, 5, P.brass2); rect(c, x - 2, y - 3, 4, 1, P.lamp2); },
  veke_brand: (c, x, y) => { rect(c, x - 2, y - 6, 4, 12, P.ink0); rect(c, x - 1, y - 5, 2, 10, P.grey2); rect(c, x - 2, y - 8, 4, 3, P.ink0); },
  veke: (c, x, y) => { rect(c, x - 2, y - 7, 4, 13, P.ink0); rect(c, x - 1, y - 6, 2, 11, P.paper); rect(c, x - 1, y - 8, 2, 2, P.grey1); },
  strang_brusten: (c, x, y) => { line(c, x, y - 30, x, y - 8, P.grey0); line(c, x, y - 8, x + 4, y - 4, P.grey0); line(c, x, y + 30, x, y + 10, P.grey0); line(c, x, y + 10, x - 4, y + 6, P.grey0); },
  strang: (c, x, y, tray) => { if (tray) { for (let a = 0; a < 16; a++) px(c, x + Math.cos(a / 2.5) * 6, y + Math.sin(a / 2.5) * 6, P.brass1); disc(c, x, y, 2, P.brass2); return; } line(c, x, y - 30, x, y + 30, P.brass0); },
  knappoga: (c, x, y) => { ball(c, x, y, 3, P.ink1); px(c, x - 1, y - 1, P.grey1); px(c, x + 1, y + 1, P.grey1); },
  nal_gammal: (c, x, y) => { line(c, x, y - 6, x + 1, y + 6, P.grey2, 2); },
};

// ---------- sakerna ----------
export const ITEMS = {
  klocka: {
    body(c, o, x, y) {
      ball(c, x + 28, y + 16, 9, P.brass2); ball(c, x + 68, y + 16, 9, P.brass2); rect(c, x + 46, y + 10, 4, 10, P.ink0);
      line(c, x + 30, y + 78, x + 22, y + 90, P.ink0, 3); line(c, x + 66, y + 78, x + 74, y + 90, P.ink0, 3);
      ball(c, x + 48, y + 54, 31, P.red1); disc(c, x + 48, y + 54, 31, P.red1); rect(c, x + 26, y + 30, 8, 2, P.red0);
    },
    inner(c, o, x, y, t) { ball(c, x + 48, y + 54, 25, P.wood3); gear(c, x + 36, y + 44, 8, P.brass2, 10, -1, o.fixed ? t : 0); gear(c, x + 60, y + 48, 6, P.brass1, 8, -1, o.fixed ? -t * 1.3 : 0); gear(c, x + 40, y + 66, 5, P.brass3, 7); },
    cover(c, o, x, y, t) { ball(c, x + 48, y + 54, 26, P.brass2); face(c, x + 48, y + 54, 23, [0.6, 3.9], t, o.fixed); if (!o.fixed) { line(c, x + 36, y + 40, x + 44, y + 50, 'rgba(255,255,255,0.5)'); } },
    grab: [22, 28, 52, 52],
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 9) > 0.6) { rect(c, x + 16, y + 6, 2, 4, P.ink0); rect(c, x + 78, y + 6, 2, 4, P.ink0); } },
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
    body(c, o, x, y) { ball(c, x + 48, y + 14, 6, P.brass3); disc(c, x + 48, y + 14, 3, P.ink0); for (let i = 0; i < 8; i++) ball(c, x + 56 + i * 4, y + 12 - i, 1.5, P.brass1); ball(c, x + 48, y + 54, 30, P.brass2); disc(c, x + 48, y + 54, 26, P.brass3); },
    inner(c, o, x, y, t) { disc(c, x + 48, y + 54, 24, P.ink1); gear(c, x + 40, y + 50, 7, P.brass1, 9, -1, o.fixed ? t : 0); gear(c, x + 58, y + 60, 6, P.brass2, 8, -1, o.fixed ? -t : 0); ball(c, x + 50, y + 40, 3, P.red1); },
    cover(c, o, x, y, t) { ball(c, x + 48, y + 54, 26, P.brass1); face(c, x + 48, y + 54, 21, [1.2, 5.0], t, o.fixed); },
    grab: [22, 28, 52, 52],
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
      rect(c, x + 10, y + 60, 76, 6, P.ink0); rect(c, x + 12, y + 36, 50, 26, P.ink0); rect(c, x + 13, y + 37, 48, 24, P.red1); rect(c, x + 13, y + 40, 48, 2, P.red0);
      rect(c, x + 58, y + 22, 26, 40, P.ink0); rect(c, x + 59, y + 23, 24, 38, P.teal1); rect(c, x + 63, y + 28, 14, 10, P.sky0); rect(c, x + 56, y + 20, 30, 4, P.ink0);
      rect(c, x + 18, y + 22, 9, 15, P.ink0); rect(c, x + 19, y + 23, 7, 14, P.grey3); rect(c, x + 16, y + 20, 13, 4, P.ink0);
      ball(c, x + 10, y + 50, 4, P.brass1); ball(c, x + 26, y + 70, 8, P.red1); disc(c, x + 26, y + 70, 3, P.brass1); ball(c, x + 74, y + 70, 8, P.red1); disc(c, x + 74, y + 70, 3, P.brass1);
      if (o.fixed) { for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; c.save(); c.globalAlpha = 1 - k; disc(c, x + 22 - k * 10, y + 16 - k * 16, 3 + k * 4, P.paper); c.restore(); } }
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
      rect(c, x + 12, y + 30, 72, 48, P.ink0); rect(c, x + 13, y + 31, 70, 46, P.ink2); rect(c, x + 13, y + 40, 70, 30, P.ink1); for (let i = 0; i < 14; i++) { px(c, x + 15 + i * 5, y + 41, P.ink3); px(c, x + 15 + i * 5, y + 68, P.ink3); }
      rect(c, x + 13, y + 31, 70, 8, P.grey1); rect(c, x + 30, y + 22, 24, 10, P.ink0); rect(c, x + 31, y + 23, 22, 8, P.grey1); rect(c, x + 66, y + 24, 10, 7, P.ink0); rect(c, x + 67, y + 25, 8, 5, P.grey0);
      ball(c, x + 48, y + 56, 17, P.grey0); disc(c, x + 48, y + 56, 13, P.ink1);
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
    body(c, o, x, y) { ball(c, x + 48, y + 16, 5, P.brass3); ball(c, x + 48, y + 54, 32, P.brass2); disc(c, x + 48, y + 54, 27, P.brass3); ball(c, x + 48, y + 54, 25, P.paper);
      for (const [d, a] of [['N', -1.57], ['E', 0], ['S', 1.57], ['W', 3.14]]) text(c, d, x + 48 + Math.cos(a) * 18 - 2, y + 50 + Math.sin(a) * 18, { color: d === 'N' ? P.red1 : P.ink2 }); },
    needle(c, o, x, y, ang) { const cx = x + 48, cy = y + 54; line(c, cx, cy, cx + Math.cos(ang) * 15, cy + Math.sin(ang) * 15, P.red1, 2); line(c, cx, cy, cx - Math.cos(ang) * 13, cy - Math.sin(ang) * 13, P.ink2, 2); disc(c, cx, cy, 2, P.brass1); },
    steps: [
      { t: 'putsa', area: [16, 20, 64, 66], n: 4 },
      { t: 'skruv', pts: [[48, 82]] },
      { t: 'stam', kind: 'nal' },
    ],
  },
  cykellampa: {
    body(c, o, x, y) { rect(c, x + 40, y + 74, 16, 14, P.ink0); rect(c, x + 42, y + 75, 12, 12, P.grey2); ball(c, x + 48, y + 48, 30, P.red1); rect(c, x + 26, y + 24, 10, 2, P.red0); },
    inner(c, o, x, y) { ball(c, x + 48, y + 48, 24, P.grey0); disc(c, x + 48, y + 48, 18, P.grey1); disc(c, x + 48, y + 48, 10, P.ink1); },
    cover(c, o, x, y) { ball(c, x + 48, y + 48, 25, P.grey0); disc(c, x + 48, y + 48, 21, P.sky0); disc(c, x + 42, y + 42, 9, P.sky0); rect(c, x + 33, y + 36, 3, 6, P.white); rect(c, x + 36, y + 34, 6, 2, P.white); },
    grab: [22, 22, 52, 52],
    fixedFx(c, o, x, y, t) { glow(c, x + 48, y + 48, 40 + Math.sin(t * 4) * 2, P.lamp0, 2.5); },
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
      ball(c, x + 48, y + 10, 5, P.ink0); disc(c, x + 48, y + 10, 3, P.rain2);
      rect(c, x + 28, y + 16, 40, 8, P.ink0); rect(c, x + 29, y + 17, 38, 6, P.ink2);
      rect(c, x + 26, y + 24, 44, 50, P.ink0); rect(c, x + 29, y + 26, 38, 46, o.fixed ? P.lamp0 : P.rain1);
      rect(c, x + 33, y + 30, 30, 38, o.fixed ? P.lamp1 : P.rain2); rect(c, x + 33, y + 30, 30, 4, o.fixed ? P.lamp0 : P.rain3);
      rect(c, x + 47, y + 24, 2, 50, P.ink0); rect(c, x + 24, y + 74, 48, 8, P.ink0); rect(c, x + 25, y + 75, 46, 6, P.ink2);
      if (o.fixed) { const f = Math.sin(t * 12) > 0 ? 1 : 0; disc(c, x + 48, y + 50 - f, 5, P.lamp2); disc(c, x + 48, y + 49 - f, 3, P.lamp0); }
    },
    fixedFx(c, o, x, y, t) { glow(c, x + 48, y + 50, 38 + Math.sin(t * 6) * 2, P.lamp1, 2.5); },
    steps: [
      { t: 'knacka', pts: [[30, 30], [66, 44], [34, 68]] },
      { t: 'ta_ur', part: 'veke_brand', at: [48, 58] },
      { t: 'satt_i', part: 'veke', at: [48, 58] },
      { t: 'putsa', area: [24, 12, 48, 70], n: 4 },
    ],
  },
  speldosa: {
    body(c, o, x, y) {
      rect(c, x + 10, y + 10, 76, 28, P.ink0); rect(c, x + 11, y + 11, 74, 26, P.wood1); rect(c, x + 14, y + 14, 68, 20, P.rose0); rect(c, x + 40, y + 20, 16, 8, P.brass1);
      rect(c, x + 10, y + 40, 76, 44, P.ink0); rect(c, x + 11, y + 41, 74, 42, P.wood1); rect(c, x + 11, y + 41, 74, 3, P.wood0); rect(c, x + 11, y + 78, 74, 5, P.wood2);
    },
    inner(c, o, x, y, t) { rect(c, x + 18, y + 48, 60, 26, P.wood3); rect(c, x + 22, y + 52, 30, 18, P.ink0); rect(c, x + 23, y + 53, 28, 16, P.brass2); for (let i = 0; i < 10; i++) px(c, x + 25 + i * 3, y + 55 + (i * 7) % 12, P.ink0); for (let i = 0; i < 9; i++) rect(c, x + 56 + i * 2, y + 54, 1, 14 - (i % 3), P.grey0); },
    cover(c, o, x, y) { rect(c, x + 16, y + 46, 64, 30, P.ink0); rect(c, x + 17, y + 47, 62, 28, P.wood2); rect(c, x + 17, y + 47, 62, 2, P.wood0); rect(c, x + 40, y + 56, 16, 10, P.brass2); },
    grab: [16, 46, 64, 30],
    fixedFx(c, o, x, y, t) { notes(c, x + 48, y + 40, t); },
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
      rect(c, x + 45, y + 2, 6, 34, P.ink0); rect(c, x + 46, y + 3, 4, 32, P.ink2); ball(c, x + 48, y + 4, 4, P.wood3);
      ellipse(c, x + 48, y + 46, 20, 14, P.ink0); ellipse(c, x + 48, y + 46, 19, 13, P.wood1); ellipse(c, x + 48, y + 74, 24, 16, P.ink0); ellipse(c, x + 48, y + 74, 23, 15, P.wood1);
      ellipse(c, x + 48, y + 60, 15, 6, P.wood1); rect(c, x + 37, y + 58, 2, 8, P.ink0); rect(c, x + 57, y + 58, 2, 8, P.ink0);
      rect(c, x + 40, y + 76, 16, 3, P.ink0);
      line(c, x + 44, y + 10, x + 44, y + 78, P.grey0); line(c, x + 52, y + 10, x + 52, y + 78, P.grey0);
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
      ball(c, x + 30, y + 14, 7, P.wood0); ball(c, x + 66, y + 14, 7, P.wood0); disc(c, x + 30, y + 14, 4, P.rose1); disc(c, x + 66, y + 14, 4, P.rose1);
      ball(c, x + 48, y + 30, 20, P.wood0); ellipse(c, x + 48, y + 38, 9, 6, P.cream2); disc(c, x + 48, y + 35, 2, P.ink0); rect(c, x + 46, y + 40, 4, 1, P.ink0);
      ball(c, x + 58, y + 26, 3, P.ink1);
      ellipse(c, x + 48, y + 68, 22, 22, P.ink0); ellipse(c, x + 48, y + 68, 21, 21, P.wood0); ellipse(c, x + 48, y + 72, 12, 12, P.cream2);
      ellipse(c, x + 32, y + 88, 8, 5, P.ink0); ellipse(c, x + 32, y + 88, 7, 4, P.wood1); ellipse(c, x + 64, y + 88, 8, 5, P.ink0); ellipse(c, x + 64, y + 88, 7, 4, P.wood1);
      ellipse(c, x + 72, y + 62, 7, 12, P.ink0); ellipse(c, x + 72, y + 62, 6, 11, P.wood0);
      if (o.fixed) { rect(c, x + 45, y + 41, 6, 1, P.ink0); px(c, x + 44, y + 40, P.ink0); px(c, x + 51, y + 40, P.ink0); }
    },
    shards: [{ at: [22, 62], from: [-18, 22], draw: (c, x, y) => { ellipse(c, x, y, 7, 12, P.ink0); ellipse(c, x, y, 6, 11, P.wood0); } }],
    steps: [
      { t: 'pussla' },
      { t: 'sy', path: [[26, 50], [30, 56], [30, 64], [28, 72]] },
      { t: 'satt_i', part: 'knappoga', at: [38, 26] },
      { t: 'putsa', area: [24, 8, 52, 84], n: 4, borste: true },
    ],
  },
  paraply: {
    body(c, o, x, y) {
      for (let i = 0; i < 40; i++) { const a = Math.PI + i / 39 * Math.PI; line(c, x + 48, y + 44, x + 48 + Math.cos(a) * 40, y + 44 + Math.sin(a) * 30, i % 10 < 5 ? P.rain3 : P.teal1, 2); }
      rect(c, x + 8, y + 44, 80, 3, P.ink0);
      for (let i = 0; i < 5; i++) { const a = Math.PI + i / 4 * Math.PI; line(c, x + 48, y + 44, x + 48 + Math.cos(a) * 40, y + 44 + Math.sin(a) * 30, P.ink0); }
      rect(c, x + 47, y + 10, 2, 74, P.ink0); line(c, x + 47, y + 84, x + 40, y + 90, P.wood2, 3); rect(c, x + 46, y + 8, 4, 4, P.brass1);
      if (!o.fixed) { clear(c, x + 56, y + 22, 10, 12); }
    },
    steps: [
      { t: 'knacka', pts: [[16, 40], [80, 40]] },
      { t: 'sy', path: [[56, 22], [61, 27], [66, 30], [62, 34], [56, 33]] },
      { t: 'olja', pts: [[48, 60]] },
    ],
  },
  radio: {
    body(c, o, x, y) {
      rect(c, x + 8, y + 18, 80, 66, P.ink0); rect(c, x + 9, y + 19, 78, 64, P.wood1); rect(c, x + 9, y + 19, 78, 3, P.wood0);
      for (let i = 0; i < 4; i++) rect(c, x + 9, y + 30 + i * 14, 78, 1, P.wood2);
      rect(c, x + 6, y + 82, 84, 4, P.ink0);
    },
    inner(c, o, x, y, t) {
      rect(c, x + 14, y + 26, 68, 50, P.ink1); rect(c, x + 16, y + 28, 64, 46, P.wood3);
      for (const [tx, col] of [[28, P.lamp1], [44, P.lamp2], [60, P.lamp1]]) { ball(c, x + tx, y + 44, 5, o.fixed ? col : P.grey1); rect(c, x + tx - 4, y + 48, 8, 6, P.ink0); }
      rect(c, x + 20, y + 62, 56, 6, P.grn2); for (let i = 0; i < 6; i++) rect(c, x + 22 + i * 9, y + 63, 3, 4, P.brass1);
    },
    cover(c, o, x, y, t) {
      rect(c, x + 14, y + 26, 68, 50, P.ink0); rect(c, x + 15, y + 27, 66, 48, P.wood2);
      rect(c, x + 20, y + 30, 36, 30, P.ink0); rect(c, x + 21, y + 31, 34, 28, P.cream2); for (let i = 0; i < 4; i++) rect(c, x + 23, y + 35 + i * 6, 30, 1, P.cream3);
      rect(c, x + 60, y + 32, 16, 10, P.ink0); rect(c, x + 61, y + 33, 14, 8, P.lamp0); rect(c, x + 66, y + 33, 1, 8, P.red1);
      ball(c, x + 64, y + 54, 4, P.brass2); ball(c, x + 74, y + 54, 4, P.brass2);
      if (o.fixed) { const k = Math.sin(t * 10) > 0 ? 1 : 0; rect(c, x + 26 - k, y + 36 - k, 24 + k * 2, 18 + k * 2, 'rgba(201,162,74,0.25)'); }
    },
    grab: [14, 26, 68, 50],
    fixedFx(c, o, x, y, t) { notes(c, x + 40, y + 24, t); },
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
      ellipse(c, x + 48, y + 80, 38, 8, P.ink0); ellipse(c, x + 48, y + 80, 37, 7, P.paper); ellipse(c, x + 48, y + 79, 22, 4, P.cream2);
      ball(c, x + 78, y + 50, 10, P.paper); hole(c, x + 78, y + 50, 5);
      rect(c, x + 20, y + 30, 56, 4, P.ink0); ellipse(c, x + 48, y + 52, 29, 28, P.ink0); ellipse(c, x + 48, y + 52, 28, 27, P.paper); clear(c, x + 17, y + 22, 62, 12);
      ellipse(c, x + 48, y + 33, 28, 5, P.ink0); ellipse(c, x + 48, y + 33, 27, 4, P.wood2);
      for (let i = 0; i < 5; i++) { disc(c, x + 30 + i * 9, y + 50 + (i % 2) * 6, 2, P.rain3); px(c, x + 30 + i * 9, y + 50 + (i % 2) * 6, P.sky0); }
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
      // foten i trä med en mässingsplatta
      rect(c, x + 20, y + 64, 56, 24, P.ink0); rect(c, x + 21, y + 65, 54, 22, P.wood2); rect(c, x + 21, y + 65, 54, 2, P.wood0); rect(c, x + 21, y + 84, 54, 3, P.wood3);
      rect(c, x + 38, y + 72, 20, 7, P.ink0); rect(c, x + 39, y + 73, 18, 5, P.brass1); rect(c, x + 39, y + 73, 18, 1, P.brass0);
      // glaskulan med ett litet hus, en gran och snö
      ball(c, x + 48, y + 38, 28, P.sky0); disc(c, x + 48, y + 38, 26, '#cfe8ee');
      ellipse(c, x + 48, y + 58, 22, 6, P.white);
      rect(c, x + 36, y + 40, 16, 14, P.ink0); rect(c, x + 37, y + 41, 14, 13, P.red1); rect(c, x + 34, y + 36, 20, 5, P.ink0); rect(c, x + 35, y + 36, 18, 3, P.white);
      rect(c, x + 42, y + 46, 4, 8, P.wood3); rect(c, x + 39, y + 43, 3, 3, P.lamp1);
      for (let i = 0; i < 4; i++) rect(c, x + 59 - i, y + 34 + i * 5, 3 + i * 2, 5, i % 2 ? P.grn2 : P.grn1); rect(c, x + 60, y + 54, 2, 3, P.wood3);
      rect(c, x + 32, y + 20, 6, 3, P.white); rect(c, x + 31, y + 22, 2, 5, P.white);
      // snön i kulan: ligger stilla när den är trasig, virvlar när den är lagad
      for (let i = 0; i < 12; i++) { const a = i * 2.4 + (o.fixed ? t * (0.6 + (i % 3) * 0.2) : 0), r = 6 + (i * 7) % 18; const fx = x + 48 + Math.cos(a) * r, fy = o.fixed ? y + 38 + Math.sin(a * 1.3) * r * 0.8 : y + 56 - (i % 3); rect(c, fx, fy, 1, 1, P.white); }
    },
    steps: [
      { t: 'skruv', pts: [[28, 76], [68, 76]] },
      { t: 'putsa', area: [22, 12, 52, 50], n: 5 },
      { t: 'olja', pts: [[48, 75]] },
    ],
  },
  julgransfot: {
    body(c, o, x, y, t) {
      // stammen
      rect(c, x + 41, y + 8, 14, 56, P.ink0); rect(c, x + 42, y + 9, 12, 55, P.wood2); rect(c, x + 42, y + 9, 3, 55, P.wood1); rect(c, x + 43, y + 8, 10, 3, P.wood0);
      // tre ben och skålen i grönt gjutjärn
      for (const [lx, d] of [[20, -1], [76, 1]]) { line(c, x + 48 + d * 18, y + 72, x + lx, y + 88, P.ink0, 5); line(c, x + 48 + d * 18, y + 72, x + lx, y + 88, o.fixed ? P.grn2 : '#6a6a5a', 2); }
      line(c, x + 48, y + 76, x + 48, y + 90, P.ink0, 5); line(c, x + 48, y + 76, x + 48, y + 90, o.fixed ? P.grn2 : '#6a6a5a', 2);
      ellipse(c, x + 48, y + 66, 32, 14, P.ink0); ellipse(c, x + 48, y + 66, 30, 12, o.fixed ? P.grn2 : '#7a7a68'); ellipse(c, x + 48, y + 62, 26, 6, o.fixed ? P.grn1 : '#8a8a76');
      rect(c, x + 26, y + 62, 6, 2, o.fixed ? P.grn0 : '#a0a090');
      if (!o.fixed) for (let i = 0; i < 6; i++) rect(c, x + 26 + (i * 11) % 44, y + 66 + (i * 5) % 8, 3, 2, '#a0583a');
      // vingskruvarna som håller stammen
      for (const sx of [26, 70]) { rect(c, x + sx - 3, y + 52, 6, 3, P.ink0); rect(c, x + sx - 2, y + 53, 4, 1, P.brass1); }
    },
    fixedFx(c, o, x, y, t) { const k = Math.sin(t * 4) > 0 ? 1 : 0; rect(c, x + 47, y + 1, 2, 6, P.lamp1); rect(c, x + 45, y + 3, 6, 2, P.lamp1); glow(c, x + 48, y + 4, 10 + k * 3, P.lamp0, 1); },
    steps: [
      { t: 'knacka', pts: [[34, 68], [60, 70]] },
      { t: 'skruv', pts: [[26, 53], [70, 53]] },
      { t: 'olja', pts: [[26, 53], [70, 53]] },
    ],
  },
  vas: {
    body(c, o, x, y, t) {
      ellipse(c, x + 48, y + 16, 12, 4, P.ink0); ellipse(c, x + 48, y + 16, 11, 3, P.teal2);
      rect(c, x + 40, y + 16, 16, 16, P.ink0); rect(c, x + 41, y + 16, 14, 16, P.teal1);
      ellipse(c, x + 48, y + 56, 27, 28, P.ink0); ellipse(c, x + 48, y + 56, 26, 27, P.teal1); rect(c, x + 34, y + 82, 28, 6, P.ink0); rect(c, x + 35, y + 82, 26, 5, P.teal2);
      for (let i = 0; i < 3; i++) { ellipse(c, x + 36 + i * 12, y + 56, 3, 6, P.paper); px(c, x + 36 + i * 12, y + 56, P.lamp1); }
      rect(c, x + 26, y + 46, 44, 2, P.teal0);
      if (o.fixed) { for (const [fx, fc] of [[42, P.rose1], [50, P.lamp1], [56, P.plum0]]) { line(c, x + 48, y + 16, x + fx, y + 2, P.grn2); disc(c, x + fx, y + 1, 3, fc); } }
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

// liten ikon av saken (kön, tack-korten, morgondagens kö): saken förminskad till 24×24
const thumbs = new Map();
export function thumb(c, id, x, y, size = 24) {
  let k = thumbs.get(id);
  if (!k) {
    const it = ITEMS[id]; if (!it) return;
    const big = document.createElement('canvas'); big.width = big.height = 96;
    const g = big.getContext('2d'); g.imageSmoothingEnabled = false;
    it.body(g, { fixed: true }, 0, 0, 0);
    if (it.cover) it.cover(g, { fixed: true }, 0, 0, 0);
    if (it.needle) it.needle(g, {}, 0, 0, -Math.PI / 2);
    k = document.createElement('canvas'); k.width = k.height = 24;
    const s = k.getContext('2d');
    // nedskalning genom att ta var fjärde pixel (skarpt, ingen utsmetning)
    const src = g.getImageData(0, 0, 96, 96), dst = s.createImageData(24, 24);
    for (let yy = 0; yy < 24; yy++) for (let xx = 0; xx < 24; xx++) {
      let best = -1, bi = 0;
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) { const i = ((yy * 4 + dy) * 96 + xx * 4 + dx) * 4; if (src.data[i + 3] > best) { best = src.data[i + 3]; bi = i; } }
      const j = (yy * 24 + xx) * 4; for (let q = 0; q < 4; q++) dst.data[j + q] = src.data[bi + q];
    }
    s.putImageData(dst, 0, 0);
    selout(k, 0, 0, 24, 24, false);
    thumbs.set(id, k);
  }
  c.drawImage(k, Math.round(x), Math.round(y), size, size);
}
