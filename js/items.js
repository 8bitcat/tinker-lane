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
  // skrivmaskinens typarm: böjd och hel
  typarm_bojd: (c, x, y) => { line(c, x - 8, y + 8, x - 1, y - 1, P.ink0, 3); line(c, x - 1, y - 1, x + 7, y + 2, P.ink0, 3); line(c, x - 8, y + 8, x - 1, y - 1, P.grey2); line(c, x - 1, y - 1, x + 7, y + 2, P.grey2); rect(c, x + 6, y, 4, 4, P.ink1); },
  typarm: (c, x, y) => { line(c, x - 8, y + 8, x + 6, y - 6, P.ink0, 3); line(c, x - 8, y + 8, x + 6, y - 6, P.grey0); rect(c, x + 5, y - 9, 5, 5, P.ink0); rect(c, x + 6, y - 8, 3, 3, P.brass1); },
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
  // ---------- Hamnen (rapportens s2) ----------
  skeppsklocka: {
    body(c, o, x, y, t) {
      // mässingshuset som en ventil med åtta bultar, irgrönt av saltet tills det är putsat
      const br = o.fixed ? P.brass2 : '#8a9a6a', br2 = o.fixed ? P.brass1 : '#a0b080';
      ball(c, x + 48, y + 50, 38, br); disc(c, x + 48, y + 50, 34, br2); disc(c, x + 48, y + 50, 31, br);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; ball(c, x + 48 + Math.cos(a) * 35, y + 50 + Math.sin(a) * 35, 3, o.fixed ? P.brass0 : P.grey1); }
      rect(c, x + 22, y + 22, 10, 2, o.fixed ? P.brass0 : '#c0d0a0');
      rect(c, x + 44, y + 8, 8, 6, P.ink0); rect(c, x + 45, y + 9, 6, 4, br2);
    },
    inner(c, o, x, y, t) { disc(c, x + 48, y + 50, 28, P.ink1); gear(c, x + 38, y + 44, 8, P.brass1, 10, -1, o.fixed ? t : 0); gear(c, x + 60, y + 56, 6, P.brass2, 8, -1, o.fixed ? -t * 1.3 : 0); gear(c, x + 42, y + 64, 4, P.brass3, 7); },
    cover(c, o, x, y, t) { ball(c, x + 48, y + 50, 29, P.grey0); face(c, x + 48, y + 50, 26, [2.2, 4.4], t, o.fixed); disc(c, x + 48, y + 64, 2, P.ink2); rect(c, x + 36, y + 30, 6, 2, 'rgba(255,255,255,0.6)'); },
    grab: [20, 22, 56, 56],
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 9) > 0.7) { rect(c, x + 8, y + 46, 4, 2, P.lamp1); rect(c, x + 84, y + 46, 4, 2, P.lamp1); } },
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
      // en tredjedels cirkel i mässing med gradskala, spegeln, kikaren och armen
      const cx = x + 48, cy = y + 14, R2 = 66;
      for (let a = 1.05; a <= 2.1; a += 0.012) { rect(c, cx + Math.cos(a) * (R2 + 1) - 1, cy + Math.sin(a) * (R2 + 1) - 1, 3, 3, P.ink0); }
      for (let a = 1.05; a <= 2.1; a += 0.012) { const dent = !o.fixed && Math.abs(a - 1.75) < 0.06 ? 3 : 0; rect(c, cx + Math.cos(a) * (R2 - dent), cy + Math.sin(a) * (R2 - dent), 2, 2, P.brass1); }
      for (let i = 0; i <= 12; i++) { const a = 1.05 + i * (1.05 / 12); px(c, cx + Math.cos(a) * (R2 - 4), cy + Math.sin(a) * (R2 - 4), P.ink1); }
      line(c, cx, cy, cx + Math.cos(1.05) * R2, cy + Math.sin(1.05) * R2, P.ink0, 4); line(c, cx, cy, cx + Math.cos(1.05) * R2, cy + Math.sin(1.05) * R2, P.brass2, 2);
      line(c, cx, cy, cx + Math.cos(2.1) * R2, cy + Math.sin(2.1) * R2, P.ink0, 4); line(c, cx, cy, cx + Math.cos(2.1) * R2, cy + Math.sin(2.1) * R2, P.brass2, 2);
      // armen svänger fritt när den är lagad
      const arm = o.fixed ? 1.45 + Math.sin(t * 1.5) * 0.25 : 1.3;
      line(c, cx, cy, cx + Math.cos(arm) * (R2 + 4), cy + Math.sin(arm) * (R2 + 4), P.ink0, 4); line(c, cx, cy, cx + Math.cos(arm) * (R2 + 4), cy + Math.sin(arm) * (R2 + 4), P.grey0, 2);
      rect(c, cx - 6, cy - 4, 12, 10, P.ink0); rect(c, cx - 5, cy - 3, 10, 8, P.sky1); rect(c, cx - 4, cy - 2, 3, 3, P.white);
      rect(c, x + 18, y + 34, 30, 8, P.ink0); rect(c, x + 19, y + 35, 28, 6, P.ink1); rect(c, x + 19, y + 35, 28, 2, P.grey3); rect(c, x + 14, y + 33, 6, 10, P.ink0); rect(c, x + 15, y + 34, 4, 8, P.brass2);
      rect(c, x + 60, y + 52, 6, 18, P.ink0); rect(c, x + 61, y + 53, 4, 16, P.wood2);
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 3; i++) { const k = Math.sin(t * 3 + i * 2) > 0.6; if (k) { rect(c, x + 74 + i * 6, y + 8 + i * 5, 1, 3, P.lamp0); rect(c, x + 73 + i * 6, y + 9 + i * 5, 3, 1, P.lamp0); } } },
    steps: [
      { t: 'knacka', pts: [[36, 76]] },
      { t: 'skruv', pts: [[48, 14]] },
      { t: 'olja', pts: [[48, 14], [62, 60]] },
      { t: 'putsa', area: [16, 10, 64, 74], n: 4 },
    ],
  },
  fyrlykta: {
    body(c, o, x, y, t) {
      // en röd järnlykta med kupol, ring och fot
      rect(c, x + 44, y + 2, 8, 6, P.ink0); rect(c, x + 45, y + 3, 6, 4, P.grey1);
      ellipse(c, x + 48, y + 16, 22, 10, P.ink0); ellipse(c, x + 48, y + 16, 21, 9, P.red1); rect(c, x + 36, y + 10, 10, 2, P.red0);
      rect(c, x + 24, y + 22, 48, 4, P.ink0); rect(c, x + 25, y + 23, 46, 2, P.red2);
      rect(c, x + 26, y + 26, 44, 44, P.ink0); rect(c, x + 27, y + 27, 42, 42, P.red2);
      rect(c, x + 22, y + 70, 52, 6, P.ink0); rect(c, x + 23, y + 71, 50, 4, P.red1); rect(c, x + 30, y + 76, 36, 12, P.ink0); rect(c, x + 31, y + 77, 34, 10, P.red2); rect(c, x + 31, y + 77, 34, 2, P.red1);
    },
    inner(c, o, x, y, t) { rect(c, x + 30, y + 30, 36, 38, P.ink1); rect(c, x + 40, y + 56, 16, 10, P.brass2); rect(c, x + 41, y + 57, 14, 2, P.brass0); },
    cover(c, o, x, y, t) {
      // fresnellinsen: ringar av glas
      rect(c, x + 30, y + 30, 36, 38, P.sky0);
      for (let i = 0; i < 5; i++) rect(c, x + 30, y + 32 + i * 7, 36, 2, '#cfe8ee');
      rect(c, x + 46, y + 30, 4, 38, 'rgba(255,255,255,0.35)'); rect(c, x + 32, y + 32, 3, 10, P.white);
      if (o.fixed) { glow(c, x + 48, y + 48, 16 + Math.sin(t * 4), P.lamp0, 1.6); rect(c, x + 44, y + 44, 8, 10, P.lamp0); }
    },
    grab: [28, 28, 40, 42],
    fixedFx(c, o, x, y, t) { const a = t * 1.6; c.save(); c.globalAlpha = 0.35; line(c, x + 48, y + 48, x + 48 + Math.cos(a) * 60, y + 48 + Math.sin(a) * 14, P.lamp0, 6); c.restore(); glow(c, x + 48, y + 48, 44, P.lamp0, 1.4); },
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
      // ett spelur i valnöt: urtavla överst, en liten scen med en dansare under
      for (let i = 0; i < 7; i++) rect(c, x + 48 - 6 - i * 5, y + 4 + i * 2, 12 + i * 10, 2, P.ink0);
      for (let i = 0; i < 6; i++) rect(c, x + 48 - 5 - i * 5, y + 5 + i * 2, 10 + i * 10, 2, P.wood1);
      rect(c, x + 14, y + 18, 68, 70, P.ink0); rect(c, x + 15, y + 19, 66, 68, P.wood2); rect(c, x + 15, y + 19, 66, 2, P.wood1); rect(c, x + 15, y + 84, 66, 3, P.wood3);
      rect(c, x + 26, y + 60, 44, 22, P.ink0); rect(c, x + 27, y + 61, 42, 20, P.rain0);
      // dansaren snurrar när speluret går
      const k = o.fixed ? Math.sin(t * 6) : 0;
      ellipse(c, x + 48, y + 79, 12, 2, P.brass2);
      rect(c, x + 46 + Math.round(k), y + 68, 4, 9, P.rose1); ellipse(c, x + 48, y + 76, 6 + Math.round(Math.abs(k) * 2), 2, P.rose0); disc(c, x + 48 + Math.round(k), y + 66, 3, '#ffe8d8');
      if (!o.fixed) line(c, x + 30, y + 62, x + 36, y + 70, P.grey2);
    },
    inner(c, o, x, y, t) { disc(c, x + 48, y + 38, 18, P.ink1); gear(c, x + 42, y + 34, 7, P.brass1, 9, -1, o.fixed ? t : 0); gear(c, x + 56, y + 44, 5, P.brass2, 8, -1, o.fixed ? -t * 1.4 : 0); },
    cover(c, o, x, y, t) { ball(c, x + 48, y + 38, 19, P.brass2); face(c, x + 48, y + 38, 16, [5.2, 2.6], t, o.fixed); },
    grab: [28, 18, 40, 40],
    fixedFx(c, o, x, y, t) { notes(c, x + 48, y + 14, t); },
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
      // pappersrullen med ett ark, sedan kroppen i svart lack med tangentrader
      rect(c, x + 14, y + 18, 68, 10, P.ink0); rect(c, x + 15, y + 19, 66, 8, P.grey3); rect(c, x + 15, y + 19, 66, 2, P.grey1);
      ball(c, x + 12, y + 23, 4, P.grey1); ball(c, x + 84, y + 23, 4, P.grey1);
      rect(c, x + 28, y + 4, 40, 16, P.ink0); rect(c, x + 29, y + 5, 38, 15, P.paper);
      if (o.fixed) for (let i = 0; i < 3; i++) rect(c, x + 32, y + 8 + i * 3, 18 + ((i * 7) % 12), 1, P.ink2);
      rect(c, x + 8, y + 30, 80, 56, P.ink0); rect(c, x + 9, y + 31, 78, 54, P.ink1); rect(c, x + 9, y + 31, 78, 2, P.grey3); rect(c, x + 9, y + 82, 78, 3, P.black);
      rect(c, x + 34, y + 33, 28, 4, P.brass2); rect(c, x + 35, y + 34, 10, 1, P.brass0);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
        const kx = x + 16 + r * 3 + i * 8, ky = y + 52 + r * 8;
        if (r === 3) { rect(c, x + 30, ky, 36, 5, P.ink0); rect(c, x + 31, ky, 34, 4, P.grey1); break; }
        ball(c, kx + 3, ky + 2, 3, P.grey0);
      }
    },
    inner(c, o, x, y, t) {
      rect(c, x + 16, y + 34, 64, 16, P.black);
      for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.15; line(c, x + 48 + Math.cos(a - 1.57) * 4, y + 48, x + 48 + Math.cos(a - 1.57) * 22, y + 48 + Math.sin(a - 1.57) * 12, P.grey1); }
      disc(c, x + 48, y + 48, 3, P.brass2);
    },
    cover(c, o, x, y) { rect(c, x + 14, y + 33, 68, 18, P.ink0); rect(c, x + 15, y + 34, 66, 16, P.ink1); rect(c, x + 15, y + 34, 66, 2, P.grey3); rect(c, x + 34, y + 38, 28, 6, P.brass2); rect(c, x + 35, y + 39, 26, 1, P.brass0); },
    grab: [14, 33, 68, 18],
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 7) > 0.7) { rect(c, x + 80, y + 2, 2, 6, P.lamp1); rect(c, x + 78, y + 4, 6, 2, P.lamp1); } },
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
      // lådan i valnöt, skivan, armen och den stora tratten i mässing
      rect(c, x + 6, y + 60, 60, 28, P.ink0); rect(c, x + 7, y + 61, 58, 26, P.wood2); rect(c, x + 7, y + 61, 58, 2, P.wood1); rect(c, x + 7, y + 84, 58, 3, P.wood3);
      rect(c, x + 12, y + 66, 48, 16, P.wood3); rect(c, x + 13, y + 67, 46, 1, P.wood1);
      ellipse(c, x + 34, y + 58, 26, 7, P.ink0); ellipse(c, x + 34, y + 58, 25, 6, P.black);
      const rot = o.fixed ? t * 4 : 0; for (let i = 0; i < 3; i++) px(c, x + 34 + Math.cos(rot + i * 2.1) * 16, y + 58 + Math.sin(rot + i * 2.1) * 4, P.grey3);
      ellipse(c, x + 34, y + 58, 6, 2, P.red1);
      rect(c, x + 64, y + 64, 6, 4, P.ink0); line(c, x + 70, y + 66, x + 78, y + 72, P.ink0, 3); line(c, x + 70, y + 66, x + 78, y + 72, P.brass2); ball(c, x + 79, y + 74, 3, P.wood1);
      line(c, x + 56, y + 56, x + 60, y + 40, P.ink0, 4); line(c, x + 56, y + 56, x + 60, y + 40, P.brass2, 2);
      // tratten
      for (let i = 0; i < 8; i++) { const r = 3 + i * 2.6; ellipse(c, x + 60 + i * 1.8, y + 40 - i * 3.4, r + 1, r * 0.55 + 1, P.ink0); }
      for (let i = 0; i < 8; i++) { const r = 3 + i * 2.6; ellipse(c, x + 60 + i * 1.8, y + 40 - i * 3.4, r, r * 0.55, i % 2 ? P.brass1 : P.brass2); }
      ellipse(c, x + 74, y + 12, 22, 11, P.ink0); ellipse(c, x + 74, y + 12, 21, 10, P.brass2); ellipse(c, x + 74, y + 13, 16, 6, P.lamp4); ellipse(c, x + 67, y + 8, 5, 2, P.brass0);
    },
    inner(c, o, x, y, t) { rect(c, x + 12, y + 66, 48, 16, P.ink1); gear(c, x + 24, y + 74, 6, P.brass1, 8, -1, o.fixed ? t * 2 : 0); gear(c, x + 48, y + 74, 5, P.brass2, 7, -1, o.fixed ? -t * 2.4 : 0); },
    cover(c, o, x, y) { rect(c, x + 12, y + 66, 48, 16, P.ink0); rect(c, x + 13, y + 67, 46, 14, P.wood1); rect(c, x + 13, y + 67, 46, 2, P.wood0); rect(c, x + 30, y + 72, 12, 4, P.brass2); },
    grab: [12, 66, 48, 16],
    fixedFx(c, o, x, y, t) { notes(c, x + 74, y + 12, t); },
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
      // foten, meridianringen i mässing och klotet med länder som snurrar när det är lagat
      rect(c, x + 30, y + 84, 36, 6, P.ink0); rect(c, x + 31, y + 85, 34, 4, P.wood2); rect(c, x + 31, y + 85, 34, 1, P.wood1);
      rect(c, x + 45, y + 74, 6, 11, P.ink0); rect(c, x + 46, y + 74, 4, 11, P.wood1);
      ball(c, x + 48, y + 42, 30, P.sky1); disc(c, x + 48, y + 42, 28, P.sky1);
      const off = o.fixed ? t * 10 : 6;
      for (const [lx, ly, w, h] of [[0, -16, 14, 8], [10, -4, 10, 14], [26, -12, 12, 10], [36, 6, 8, 12], [-12, 8, 10, 8]]) {
        const cx = ((lx + off) % 56 + 56) % 56 - 28;
        if (Math.abs(cx) + w / 2 > 26) continue;
        const sq = Math.cos(cx / 28 * 1.4);
        ellipse(c, x + 48 + cx, y + 42 + ly, Math.max(1, w / 2 * sq), h / 2, P.grn1); px(c, x + 48 + cx - 1, y + 42 + ly - 1, P.grn0);
      }
      disc(c, x + 38, y + 30, 5, 'rgba(255,255,255,0.35)');
      // ringen
      for (let a = -2.4; a < 2.4; a += 0.05) { rect(c, x + 48 + Math.sin(a) * 34, y + 42 - Math.cos(a) * 34, 2, 2, P.ink0); }
      for (let a = -2.4; a < 2.4; a += 0.05) { px(c, x + 48 + Math.sin(a) * 34, y + 42 - Math.cos(a) * 34, P.brass1); }
      rect(c, x + 46, y + 6, 4, 4, P.ink0); rect(c, x + 47, y + 7, 2, 2, P.brass0); rect(c, x + 46, y + 74, 4, 3, P.brass2);
      if (!o.fixed) { line(c, x + 30, y + 22, x + 38, y + 34, P.ink2); line(c, x + 38, y + 34, x + 34, y + 44, P.ink2); }
    },
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 5) > 0.5) { px(c, x + 22, y + 18, P.lamp0); px(c, x + 76, y + 28, P.lamp0); } },
    steps: [
      { t: 'skruv', pts: [[48, 8], [48, 76]] },
      { t: 'olja', pts: [[48, 8], [48, 76]] },
      { t: 'putsa', area: [18, 12, 60, 60], n: 4 },
    ],
  },
  spegel: {
    body(c, o, x, y, t) {
      // en bordsspegel: ram i förgyllt trä på en fot med två vridtappar
      rect(c, x + 18, y + 84, 60, 6, P.ink0); rect(c, x + 19, y + 85, 58, 4, P.wood2); rect(c, x + 19, y + 85, 58, 1, P.wood1);
      for (const sx of [16, 76]) { rect(c, x + sx, y + 40, 4, 46, P.ink0); rect(c, x + sx + 1, y + 40, 2, 45, P.wood1); }
      ellipse(c, x + 48, y + 44, 27, 36, P.ink0); ellipse(c, x + 48, y + 44, 26, 35, P.brass2); ellipse(c, x + 48, y + 44, 23, 32, P.brass1);
      ellipse(c, x + 48, y + 44, 20, 29, P.ink1); ellipse(c, x + 48, y + 44, 19, 28, o.fixed ? P.sky0 : P.grey1);
      if (o.fixed) { line(c, x + 38, y + 26, x + 46, y + 18, P.white, 2); line(c, x + 40, y + 34, x + 52, y + 22, P.white); ellipse(c, x + 52, y + 56, 8, 10, '#c4e8ee'); }
      else for (let i = 0; i < 5; i++) disc(c, x + 38 + (i * 13) % 22, y + 28 + (i * 17) % 34, 3, P.grey2);
      for (const sx of [18, 78]) { ball(c, x + sx, y + 44, 3, P.brass2); }
      rect(c, x + 46, y + 8, 4, 3, P.brass0);
    },
    fixedFx(c, o, x, y, t) { const k = (t * 0.5) % 1; c.save(); c.globalAlpha = 0.6 * Math.sin(k * Math.PI); line(c, x + 32 + k * 30, y + 64 - k * 40, x + 38 + k * 30, y + 58 - k * 40, P.white, 2); c.restore(); },
    steps: [
      { t: 'skruv', pts: [[18, 44], [78, 44]] },
      { t: 'olja', pts: [[18, 44], [78, 44]] },
      { t: 'putsa', area: [30, 16, 36, 56], n: 5 },
    ],
  },
  cykelklocka: {
    body(c, o, x, y, t) {
      // klämman runt styret, sedan klockans kupa och tummen
      rect(c, x + 6, y + 70, 84, 10, P.ink0); rect(c, x + 7, y + 71, 82, 8, P.grey2); rect(c, x + 7, y + 71, 82, 2, P.grey0);
      rect(c, x + 40, y + 62, 16, 20, P.ink0); rect(c, x + 41, y + 63, 14, 18, P.grey1);
      const shake = o.fixed && Math.sin(t * 30) > 0.6 ? 1 : 0;
      ball(c, x + 48 + shake, y + 40, 28, o.fixed ? P.grey0 : P.grey1);
      ellipse(c, x + 48 + shake, y + 62, 30, 6, P.ink0); ellipse(c, x + 48 + shake, y + 61, 28, 4, o.fixed ? P.grey1 : P.grey2);
      disc(c, x + 38 + shake, y + 26, 6, P.white); rect(c, x + 34 + shake, y + 22, 3, 2, P.white);
      if (!o.fixed) for (let i = 0; i < 5; i++) rect(c, x + 28 + (i * 11) % 38, y + 32 + (i * 7) % 20, 3, 2, '#a0583a');
      rect(c, x + 74, y + 54, 14, 8, P.ink0); rect(c, x + 75, y + 55, 12, 6, P.red1); rect(c, x + 75, y + 55, 12, 1, P.red0);
      rect(c, x + 46, y + 10, 4, 4, P.ink0); rect(c, x + 47, y + 11, 2, 2, P.grey0);
    },
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 6) > 0.3) for (const [dx, dy] of [[-30, -6], [30, -10], [-26, 8], [28, 6]]) rect(c, x + 48 + dx, y + 40 + dy, 3, 1, P.lamp1); },
    steps: [
      { t: 'knacka', pts: [[30, 40], [66, 46]] },
      { t: 'skruv', pts: [[48, 12]] },
      { t: 'olja', pts: [[80, 58]] },
      { t: 'stam', kind: 'ton' },
    ],
  },
  kaffekvarn: {
    body(c, o, x, y, t) {
      // lådan i bok med en liten låda, skålen i mässing och veven
      rect(c, x + 18, y + 40, 60, 48, P.ink0); rect(c, x + 19, y + 41, 58, 46, P.wood1); rect(c, x + 19, y + 41, 58, 2, P.wood0); rect(c, x + 19, y + 84, 58, 3, P.wood2);
      rect(c, x + 26, y + 66, 44, 14, P.ink0); rect(c, x + 27, y + 67, 42, 12, P.wood2); rect(c, x + 44, y + 71, 8, 3, P.brass1);
      ellipse(c, x + 48, y + 40, 26, 6, P.ink0); ellipse(c, x + 48, y + 39, 24, 5, P.brass2);
      const a = o.fixed ? t * 5 : 0.6;
      rect(c, x + 46, y + 18, 4, 20, P.ink0); rect(c, x + 47, y + 18, 2, 20, P.grey1);
      line(c, x + 48, y + 18, x + 48 + Math.cos(a) * 20, y + 18 + Math.sin(a) * 5, P.ink0, 3); line(c, x + 48, y + 18, x + 48 + Math.cos(a) * 20, y + 18 + Math.sin(a) * 5, P.grey1);
      ball(c, x + 48 + Math.cos(a) * 20, y + 14 + Math.sin(a) * 5, 4, P.wood2);
      ball(c, x + 48, y + 18, 3, P.brass1);
    },
    inner(c, o, x, y, t) { rect(c, x + 24, y + 46, 48, 16, P.wood3); gear(c, x + 40, y + 54, 7, P.grey1, 10, -1, o.fixed ? t * 3 : 0); gear(c, x + 58, y + 54, 5, P.brass2, 8, -1, o.fixed ? -t * 4 : 0); for (let i = 0; i < 6; i++) px(c, x + 30 + i * 6, y + 60, P.wood4); },
    cover(c, o, x, y) { rect(c, x + 24, y + 46, 48, 16, P.ink0); rect(c, x + 25, y + 47, 46, 14, P.wood2); rect(c, x + 25, y + 47, 46, 2, P.wood1); },
    grab: [24, 46, 48, 16],
    fixedFx(c, o, x, y, t) { steam(c, x + 70, y + 64, t); },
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
      // ett litet hus i två våningar med tak, fönster som tänds och en dörr
      for (let i = 0; i < 12; i++) rect(c, x + 48 - 4 - i * 3.6, y + 8 + i * 2, 8 + i * 7.2, 2, P.ink0);
      for (let i = 0; i < 11; i++) rect(c, x + 48 - 3 - i * 3.5, y + 9 + i * 2, 6 + i * 7, 2, i % 3 === 0 ? P.red2 : P.red1);
      rect(c, x + 10, y + 32, 76, 56, P.ink0); rect(c, x + 11, y + 33, 74, 54, P.rose1); rect(c, x + 11, y + 33, 74, 2, P.rose0); rect(c, x + 11, y + 58, 74, 2, P.rose2);
      for (const [wx, wy] of [[20, 38], [58, 38], [20, 64]]) {
        rect(c, x + wx, y + wy, 16, 14, P.ink0); rect(c, x + wx + 1, y + wy + 1, 14, 12, o.fixed ? P.lamp1 : P.rain2);
        rect(c, x + wx + 7, y + wy + 1, 1, 12, P.ink0); rect(c, x + wx + 1, y + wy + 6, 14, 1, P.ink0);
        if (o.fixed) rect(c, x + wx + 2, y + wy + 2, 4, 3, P.lamp0);
      }
      rect(c, x + 58, y + 64, 16, 23, P.ink0); rect(c, x + 59, y + 65, 14, 22, P.wood2); px(c, x + 70, y + 76, P.brass1);
      if (!o.fixed) { rect(c, x + 12, y + 46, 6, 2, P.wood3); line(c, x + 84, y + 40, x + 80, y + 50, P.ink2); }
    },
    fixedFx(c, o, x, y, t) { for (const [wx, wy] of [[28, 45], [66, 45], [28, 71]]) glow(c, x + wx, y + wy, 12 + Math.sin(t * 3 + wx) * 1.5, P.lamp0, 0.9); },
    steps: [
      { t: 'knacka', pts: [[16, 46], [82, 44]] },
      { t: 'skruv', pts: [[14, 36], [82, 36]] },
      { t: 'loda', wires: [{ from: [22, 82], to: [34, 72] }] },
      { t: 'putsa', area: [10, 8, 76, 80], n: 4 },
    ],
  },
  snurra: {
    body(c, o, x, y, t) {
      // en snurra i trä med färgade band; den snurrar och lutar lite när den är lagad
      const sp = o.fixed ? t * 12 : 0, tilt = o.fixed ? Math.sin(t * 2) * 2 : 4;
      rect(c, x + 46 + tilt * 0.5, y + 8, 4, 16, P.ink0); rect(c, x + 47 + tilt * 0.5, y + 9, 2, 15, P.wood1);
      ellipse(c, x + 48 + tilt * 0.3, y + 26, 18, 5, P.ink0); ellipse(c, x + 48 + tilt * 0.3, y + 25, 17, 4, P.wood0);
      for (let i = 0; i < 9; i++) {
        const w = 34 - i * 3.4, yy = y + 28 + i * 6, cx = x + 48 + tilt * (0.2 + i * 0.1);
        rect(c, cx - w - 1, yy, w * 2 + 2, 7, P.ink0);
        const cols = [P.red1, P.lamp1, P.teal1, P.plum1], k = (Math.floor(sp) + i) % 4;
        rect(c, cx - w, yy, w * 2, 6, cols[k]); rect(c, cx - w, yy, w * 0.5, 6, 'rgba(255,248,236,0.35)');
      }
      rect(c, x + 46 + tilt, y + 82, 4, 6, P.ink0); rect(c, x + 47 + tilt, y + 82, 2, 5, P.grey1);
      if (!o.fixed) { line(c, x + 30, y + 34, x + 38, y + 48, P.ink0); line(c, x + 60, y + 40, x + 66, y + 34, P.ink0); }
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; px(c, x + 48 + Math.cos(a) * 40, y + 50 + Math.sin(a) * 8, P.lamp0); } },
    steps: [
      { t: 'knacka', pts: [[34, 42], [62, 38]] },
      { t: 'olja', pts: [[48, 86]] },
      { t: 'putsa', area: [12, 24, 72, 60], n: 4 },
    ],
  },
  // ---------- Stationen (1.3, expansionen E1): svårare saker med fler handgrepp ----------
  stationsur: {
    body(c, o, x, y, t) {
      // ett stort runt stationsur som hänger i en smidd konsol, med ram i grönt järn
      rect(c, x + 8, y + 6, 80, 5, P.ink0); rect(c, x + 9, y + 7, 78, 3, o.fixed ? P.grn2 : P.grey3);
      for (let i = 0; i < 4; i++) { rect(c, x + 18 + i * 20, y + 10, 2, 8, P.ink0); }
      rect(c, x + 46, y + 10, 4, 12, P.ink0); rect(c, x + 47, y + 11, 2, 10, o.fixed ? P.grn1 : P.grey2);
      const fr = o.fixed ? P.grn2 : '#6a7060', fr2 = o.fixed ? P.grn1 : '#8a9080';
      ball(c, x + 48, y + 56, 34, fr); disc(c, x + 48, y + 56, 31, fr2); disc(c, x + 48, y + 56, 29, fr);
      if (!o.fixed) { rect(c, x + 20, y + 40, 4, 3, P.lamp3); rect(c, x + 72, y + 70, 3, 4, P.lamp3); rect(c, x + 26, y + 78, 3, 2, P.lamp4); }
      rect(c, x + 24, y + 34, 8, 2, o.fixed ? P.grn0 : P.grey1);
    },
    inner(c, o, x, y, t) { disc(c, x + 48, y + 56, 27, P.ink1); gear(c, x + 38, y + 50, 9, P.brass1, 10, -1, o.fixed ? t : 0); gear(c, x + 60, y + 60, 7, P.brass2, 9, -1, o.fixed ? -t * 1.2 : 0); gear(c, x + 44, y + 70, 4, P.brass3, 7); },
    cover(c, o, x, y, t) { ball(c, x + 48, y + 56, 28, P.grey0); face(c, x + 48, y + 56, 26, [4.8, 1.2], t, o.fixed); rect(c, x + 34, y + 38, 8, 2, 'rgba(255,255,255,0.6)'); if (!o.fixed) { rect(c, x + 30, y + 60, 10, 6, 'rgba(140,130,120,0.5)'); rect(c, x + 56, y + 44, 8, 5, 'rgba(140,130,120,0.5)'); } },
    grab: [22, 30, 52, 52],
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 2) > 0.92) { glow(c, x + 48, y + 56, 30, P.lamp0, 0.8); } },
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
      // ett modellånglok i grönt och mässing på en räls; det puffar när det är lagat
      rect(c, x + 4, y + 82, 88, 3, P.ink0); rect(c, x + 4, y + 82, 88, 1, P.grey1);
      for (let i = 0; i < 8; i++) rect(c, x + 6 + i * 11, y + 85, 6, 3, P.wood3);
      rect(c, x + 58, y + 30, 28, 36, P.ink0); rect(c, x + 59, y + 31, 26, 34, P.grn2); rect(c, x + 59, y + 31, 26, 2, P.grn1);
      rect(c, x + 64, y + 36, 14, 10, P.ink0); rect(c, x + 65, y + 37, 12, 8, o.fixed ? P.lamp1 : P.rain2);
      rect(c, x + 54, y + 26, 36, 5, P.ink0); rect(c, x + 55, y + 27, 34, 3, P.ink1);
      rect(c, x + 14, y + 42, 46, 24, P.ink0); rect(c, x + 15, y + 43, 44, 22, P.grn2); rect(c, x + 15, y + 43, 44, 3, P.grn1);
      for (let i = 0; i < 3; i++) rect(c, x + 20 + i * 14, y + 43, 2, 22, P.brass2);
      rect(c, x + 20, y + 26, 8, 17, P.ink0); rect(c, x + 21, y + 27, 6, 16, P.ink1); rect(c, x + 18, y + 22, 12, 5, P.ink0); rect(c, x + 19, y + 23, 10, 3, P.grey3);
      ball(c, x + 40, y + 40, 5, P.brass1); rect(c, x + 6, y + 58, 10, 8, P.ink0); rect(c, x + 7, y + 59, 8, 6, P.red2);
      const sp = o.fixed ? t * 6 : 0;
      for (const [wx, r] of [[26, 8], [46, 8], [72, 7]]) { if (!o.fixed && wx === 46) continue; ball(c, x + wx, y + 74, r, P.ink0); disc(c, x + wx, y + 74, r - 2, P.red2); line(c, x + wx, y + 74, x + wx + Math.cos(sp) * (r - 2), y + 74 + Math.sin(sp) * (r - 2), P.brass1); disc(c, x + wx, y + 74, 2, P.brass1); }
      line(c, x + 26 + Math.cos(sp) * 4, y + 74 + Math.sin(sp) * 4, x + 46 + Math.cos(sp) * 4, y + 74 + Math.sin(sp) * 4, P.grey0, 2);
    },
    inner(c, o, x, y, t) { rect(c, x + 60, y + 48, 24, 16, P.ink1); rect(c, x + 62, y + 50, 10, 8, P.grey2); rect(c, x + 74, y + 52, 8, 4, P.brass2); },
    cover(c, o, x, y) { rect(c, x + 59, y + 47, 26, 18, P.ink0); rect(c, x + 60, y + 48, 24, 16, P.grn2); rect(c, x + 60, y + 48, 24, 2, P.grn1); px(c, x + 62, y + 50, P.brass1); px(c, x + 82, y + 50, P.brass1); },
    grab: [59, 47, 26, 18],
    fixedFx(c, o, x, y, t) { steam(c, x + 24, y + 20, t); steam(c, x + 26, y + 16, t + 0.4); },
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
      // gubben i lådan: en målad låda med vev, och en clown som skjuts upp på en fjäder när den är lagad
      const up = o.fixed ? 10 + Math.abs(Math.sin(t * 3)) * 6 : 0;
      if (o.fixed) {
        for (let i = 0; i < 5; i++) line(c, x + 42, y + 50 - i * up / 5, x + 54, y + 48 - i * up / 5, P.grey1, 2);
        rect(c, x + 36, y + 30 - up, 24, 18, P.ink0); rect(c, x + 37, y + 31 - up, 22, 16, P.red1); rect(c, x + 37, y + 31 - up, 22, 3, P.red0);
        ball(c, x + 48, y + 22 - up, 9, '#ffe8d8'); disc(c, x + 48, y + 24 - up, 2.5, P.red1); px(c, x + 45, y + 20 - up, P.ink0); px(c, x + 51, y + 20 - up, P.ink0);
        for (let i = 0; i < 3; i++) ball(c, x + 40 + i * 8, y + 12 - up, 3, [P.lamp1, P.teal1, P.plum1][i]);
      }
      rect(c, x + 22, y + 46, 52, 44, P.ink0); rect(c, x + 23, y + 47, 50, 42, P.lamp1); rect(c, x + 23, y + 47, 50, 3, P.lamp0); rect(c, x + 23, y + 86, 50, 3, P.lamp3);
      for (let i = 0; i < 3; i++) { rect(c, x + 28 + i * 16, y + 56, 10, 10, P.ink0); rect(c, x + 29 + i * 16, y + 57, 8, 8, [P.red1, P.teal1, P.plum1][i]); }
      text(c, 'A', x + 31, y + 70, { color: P.paper }); text(c, 'B', x + 47, y + 70, { color: P.paper }); text(c, 'C', x + 63, y + 70, { color: P.paper });
      if (!o.fixed) { rect(c, x + 20, y + 40, 56, 7, P.ink0); rect(c, x + 21, y + 41, 54, 5, P.lamp2); rect(c, x + 38, y + 38, 20, 3, '#ff9a84'); line(c, x + 40, y + 39, x + 46, y + 44, P.ink0); }
      rect(c, x + 74, y + 64, 10, 3, P.ink0); rect(c, x + 82, y + 60 + (o.fixed ? Math.round(Math.sin(t * 6) * 3) : 0), 3, 8, P.ink0); ball(c, x + 84, y + 60, 2, P.red2);
    },
    inner(c, o, x, y, t) { rect(c, x + 26, y + 50, 44, 36, P.ink1); for (let i = 0; i < 5; i++) line(c, x + 40, y + 56 + i * 5, x + 56, y + 58 + i * 5, P.grey2, 2); },
    cover(c, o, x, y) { rect(c, x + 23, y + 47, 50, 42, P.lamp1); rect(c, x + 23, y + 47, 50, 3, P.lamp0); for (let i = 0; i < 3; i++) { rect(c, x + 28 + i * 16, y + 56, 10, 10, P.ink0); rect(c, x + 29 + i * 16, y + 57, 8, 8, [P.red1, P.teal1, P.plum1][i]); } },
    grab: [24, 48, 48, 40],
    fixedFx(c, o, x, y, t) { if (Math.sin(t * 3) > 0.8) for (let i = 0; i < 4; i++) rect(c, x + 30 + i * 12, y + 6 + (i % 2) * 6, 2, 2, [P.lamp0, P.rose0][i % 2]); },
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
      // en filmprojektor med två rullar, objektiv och en ljusstråle när den går
      const sp = o.fixed ? t * 4 : 0;
      for (const [rx, ry] of [[30, 20], [62, 20]]) { ball(c, x + rx, y + ry, 14, P.ink0); disc(c, x + rx, y + ry, 12, P.grey2); for (let a = 0; a < 3; a++) { const ang = sp + a * 2.09; disc(c, x + rx + Math.cos(ang) * 7, y + ry + Math.sin(ang) * 7, 3, P.ink1); } disc(c, x + rx, y + ry, 2, P.brass1); }
      line(c, x + 30, y + 34, x + 40, y + 44, P.ink0, 2); line(c, x + 62, y + 34, x + 56, y + 44, P.ink0, 2);
      rect(c, x + 14, y + 42, 62, 34, P.ink0); rect(c, x + 15, y + 43, 60, 32, P.grey3); rect(c, x + 15, y + 43, 60, 3, P.grey2);
      rect(c, x + 76, y + 52, 14, 14, P.ink0); rect(c, x + 77, y + 53, 12, 12, P.brass2); disc(c, x + 88, y + 59, 4, o.fixed ? P.lamp0 : P.rain2);
      rect(c, x + 20, y + 76, 8, 12, P.ink0); rect(c, x + 62, y + 76, 8, 12, P.ink0); rect(c, x + 14, y + 86, 62, 4, P.ink0);
      if (!o.fixed) rect(c, x + 56, y + 8, 6, 2, P.red1);
    },
    inner(c, o, x, y, t) { rect(c, x + 20, y + 48, 50, 24, P.ink1); rect(c, x + 26, y + 52, 10, 12, P.grey1); },
    cover(c, o, x, y) { rect(c, x + 19, y + 47, 52, 26, P.ink0); rect(c, x + 20, y + 48, 50, 24, P.grey3); rect(c, x + 20, y + 48, 50, 2, P.grey2); for (let i = 0; i < 6; i++) rect(c, x + 40 + i * 5, y + 54, 2, 12, P.ink1); },
    grab: [19, 47, 52, 26],
    fixedFx(c, o, x, y, t) { c.save(); c.globalAlpha = 0.25 + Math.sin(t * 20) * 0.05; rect(c, x + 90, y + 50, 6, 18, P.lamp0); c.restore(); glow(c, x + 88, y + 59, 10, P.lamp0, 1.2); },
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
      // ett mässingsteleskop på ett trebent stativ, riktat snett upp mot stjärnorna
      line(c, x + 48, y + 52, x + 22, y + 92, P.ink0, 4); line(c, x + 48, y + 52, x + 74, y + 92, P.ink0, 4); line(c, x + 48, y + 52, x + 50, y + 92, P.ink0, 4);
      line(c, x + 48, y + 52, x + 22, y + 92, P.wood2, 2); line(c, x + 48, y + 52, x + 74, y + 92, P.wood2, 2); line(c, x + 48, y + 52, x + 50, y + 92, P.wood1, 2);
      const tube = (x1, y1, x2, y2, w, col) => { line(c, x + x1, y + y1, x + x2, y + y2, P.ink0, w + 2); line(c, x + x1, y + y1, x + x2, y + y2, col, w); };
      tube(18, 66, 46, 50, 8, P.brass2); tube(46, 50, 76, 32, 12, P.brass1); tube(76, 32, 86, 26, 14, P.brass2);
      if (!o.fixed) { rect(c, x + 56, y + 40, 4, 4, P.brass4); rect(c, x + 62, y + 34, 3, 3, P.brass4); }
      ball(c, x + 48, y + 52, 4, P.ink1); disc(c, x + 86, y + 26, 6, P.ink0);
      rect(c, x + 14, y + 64, 6, 6, P.ink0); rect(c, x + 15, y + 65, 4, 4, P.grey1);
    },
    fixedFx(c, o, x, y, t) { for (let i = 0; i < 4; i++) { if (Math.sin(t * 2 + i * 1.7) > 0.4) { const sx = x + 60 + i * 9, sy = y + 4 + (i % 2) * 8; rect(c, sx, sy - 1, 1, 3, P.lamp0); rect(c, sx - 1, sy, 3, 1, P.lamp0); } } },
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
