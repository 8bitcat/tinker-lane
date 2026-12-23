// Marken på gatan (omritad 2026-12-23): en rad per butik, ritad en gång och sedan bara utlagd (fond).
// Tre delar: byn (kvällsgräs, träd, häckar och kullersten), hamnen (hav och brygga) och Stationen (perrong och räls).
import { PAL, rect, disc, ellipse, glow, sprite, fond, snowing, rnd } from './gfx.js';
import { kula, lada, cyl, poly, ring, ramp5, tecken } from './rita.js';
import { V } from './gfx.js';

const K = PAL.ink0, GRAS = '#4a7858', HAV = '#2e5a7c', VIT = '#fff4e0';
const sno = () => snowing();

// ---------- saker som står på marken ----------
function trad(g, x, y, r = 11, i = 0) {
  ellipse(g, x, y, r * 0.9, 2.6, 'rgba(20,24,40,0.32)'); cyl(g, x - 2, y - 11, 5, 12, '#7c4a2a');
  const f = ['#4c8a4c', '#3e7a50', '#6a9440'][i % 3], R = ramp5(f);
  kula(g, x - r * 0.45, y - 13, r * 0.7, r * 0.62, f, { matt: 1 }); kula(g, x + r * 0.45, y - 14, r * 0.7, r * 0.62, f, { matt: 1 }); kula(g, x, y - 20, r * 0.85, r * 0.72, f, { matt: 1 });
  for (const [a, b] of [[-5, -22], [-1, -25], [-8, -15], [3, -20], [5, -13], [-2, -14]]) { rect(g, x + a, y + b, 2, 1, R[1]); rect(g, x + a + 1, y + b + 1, 2, 1, R[3]); }
  if (sno()) { kula(g, x - 1, y - 24, r * 0.6, r * 0.3, '#fffaf4', { kant: false }); rect(g, x - r * 0.9, y - 17, 5, 2, '#fffaf4'); }
}
function gran(g, x, y) {
  ellipse(g, x, y, 9, 2.4, 'rgba(20,24,40,0.32)'); rect(g, x - 2, y - 5, 4, 5, K); rect(g, x - 1, y - 5, 2, 5, '#7c4a2a');
  const R = ramp5('#3a7452'); for (let n = 2; n >= 0; n--) for (let j = 0; j < 11; j++) { const m = Math.round((j + 1) * (0.55 + n * 0.17)), yy = y - 30 + n * 8 + j; rect(g, x - m - 1, yy, m * 2 + 2, 1, K); rect(g, x - m, yy, m * 2, 1, R[2]); rect(g, x - m, yy, Math.ceil(m * 0.7), 1, R[1]); rect(g, x + Math.ceil(m * 0.4), yy, m - Math.ceil(m * 0.4), 1, R[3]); if (sno() && j > 7) rect(g, x - m, yy, Math.ceil(m), 1, '#fffaf4'); }
}
function buske(g, x, y, bl) { kula(g, x - 4, y - 3, 5, 4, '#44804a', { matt: 1 }); kula(g, x + 4, y - 4, 6, 5, '#4c8a4c', { matt: 1 }); for (const [a, b] of [[-5, -5], [2, -7], [6, -4], [-1, -3]]) rect(g, x + a, y + b, 2, 2, sno() ? '#fffaf4' : bl); }
function lykta(g, x, y) {
  ellipse(g, x + 1, y, 5, 1.6, 'rgba(20,24,40,0.32)'); lada(g, x - 2, y - 4, 6, 5, '#54606c'); rect(g, x - 1, y - 30, 4, 27, K); rect(g, x, y - 30, 2, 27, '#54606c'); rect(g, x, y - 30, 1, 27, '#8494a0');
  lada(g, x - 3, y - 40, 8, 10, '#ffe070'); rect(g, x - 2, y - 39, 2, 7, '#fff8d0'); rect(g, x + 1, y - 40, 1, 10, '#54606c'); lada(g, x - 4, y - 42, 10, 3, '#54606c'); rect(g, x, y - 44, 2, 2, K);
}
function bank(g, x, y) { for (const s of [2, 17]) { rect(g, x + s, y - 9, 3, 10, K); rect(g, x + s + 1, y - 9, 1, 9, '#54606c'); } lada(g, x, y - 12, 22, 4, '#a46a3a'); lada(g, x, y - 6, 22, 4, '#b87840'); if (sno()) rect(g, x + 1, y - 13, 20, 2, '#fffaf4'); }
function fat(g, x, y) { cyl(g, x, y - 12, 10, 13, '#a0643a'); rect(g, x + 1, y - 10, 8, 1, K); rect(g, x + 1, y - 3, 8, 1, K); }
function lar(g, x, y, col = '#c08a50') { lada(g, x, y - 10, 13, 11, col); rect(g, x + 1, y - 6, 11, 1, ramp5(col)[3]); rect(g, x + 3, y - 9, 1, 9, ramp5(col)[3]); rect(g, x + 9, y - 9, 1, 9, ramp5(col)[3]); }
function pollare(g, x, y) { cyl(g, x, y - 9, 6, 10, '#54606c'); lada(g, x - 1, y - 11, 8, 4, '#6a7884'); rect(g, x, y - 5, 6, 2, '#d8b070'); }
function vaska(g, x, y, col) { lada(g, x, y - 9, 13, 10, col, { rund: 1 }); rect(g, x + 4, y - 12, 5, 1, K); rect(g, x + 4, y - 11, 1, 2, K); rect(g, x + 8, y - 11, 1, 2, K); rect(g, x + 3, y - 8, 1, 8, ramp5(col)[3]); rect(g, x + 9, y - 8, 1, 8, ramp5(col)[3]); }

// ---------- marken ----------
function grasmark(g, W, H, i) {
  const col = sno() ? '#c4d4e4' : GRAS, R = ramp5(col); rect(g, 0, 0, W, H, col);
  // stora plana skiftningar och små tuvor, inget brus
  for (let n = 0; n < 7; n++) ellipse(g, rnd(i * 31 + n) * W, 8 + rnd(i * 17 + n * 5) * 60, 16 + rnd(n + i) * 14, 4 + rnd(n * 3 + i) * 3, sno() ? '#d6e2ee' : '#527f5c');
  for (let n = 0; n < 34; n++) { const x = Math.floor(rnd(i * 53 + n * 7) * W), y = Math.floor(4 + rnd(i * 29 + n * 11) * 62); rect(g, x, y, 1, 2, R[n % 2 ? 1 : 3]); rect(g, x + 2, y + 1, 1, 1, R[n % 2 ? 1 : 3]); if (n % 6 === 0 && !sno()) { rect(g, x + 4, y, 2, 2, ['#f6d050', '#fffaf0', '#ec8c8c'][(n / 6 + i) % 3 | 0]); } }
}
function kullersten(g, y, h, W, i) {
  const S = sno() ? '#a4b0c0' : '#6c7c90', R = ramp5(S); rect(g, 0, y, W, h, ramp5(S)[4]);
  for (let j = 0, r = 0; j < h - 1; j += 5, r++) for (let x = (r % 2) * 5 - 6; x < W; x += 10) { const v = Math.floor(rnd(x * 3 + r * 7 + i) * 4), f = v === 0 ? '#7c8a9a' : v === 1 ? '#64748a' : S, Q = ramp5(sno() ? '#b4c0ce' : f); rect(g, x + 1, y + j, 8, 4, Q[2]); rect(g, x, y + j + 1, 10, 2, Q[2]); rect(g, x + 1, y + j, 7, 1, Q[1]); rect(g, x + 1, y + j + 3, 8, 1, Q[3]); }
  // kantstenen
  for (let x = -((i * 5) % 14); x < W; x += 14) { rect(g, x, y - 3, 14, 4, K); rect(g, x, y - 2, 13, 3, '#b0a898'); rect(g, x, y - 2, 13, 1, sno() ? '#fffaf4' : '#ccc4b4'); }
  // en vattenpöl som speglar lyktorna
  if (!sno()) { const px = 30 + rnd(i * 7 + 3) * (W - 60); ellipse(g, px, y + 7, 13, 2.6, '#42607c'); rect(g, px - 7, y + 6, 6, 1, '#8cb0c0'); rect(g, px + 1, y + 8, 4, 1, '#e8c060'); }
}
function byn(g, W, H, i, vanster) {
  grasmark(g, W, H, i); const yt = 66;
  // staketet bakom husen
  for (let x = 2; x < W; x += 9) { lada(g, x, 24, 5, 15, sno() ? '#e8ecf0' : '#d8c8a4'); rect(g, x + 1, 23, 3, 1, K); } rect(g, 0, 28, W, 3, K); rect(g, 0, 28, W, 2, '#c4b08c');
  const kant = vanster ? 3 : W - 4; if (i % 3 === 0) gran(g, kant, 50); else trad(g, kant, 52, 11, i);
  const mitt = vanster ? 107 : W - 107; if (i % 2) trad(g, mitt, 48, 10, i + 1); else buske(g, mitt, 62, ['#f08ca4', '#f6d050', '#c878d8'][i % 3]);
  kullersten(g, yt + 5, H - yt - 5, W, i);
  buske(g, vanster ? W - 6 : 6, 70, '#fffaf0'); lykta(g, vanster ? 107 : W - 108, 80);
}
function hav(g, W, y, h, i) {
  const R = ramp5(HAV); rect(g, 0, y, W, h, HAV); for (let j = 3, r = 0; j < h; j += 7, r++) for (let n = 0; n < 6; n++) { const x = Math.floor(rnd(i * 13 + r * 7 + n) * W), l = 5 + Math.floor(rnd(n + r) * 9); rect(g, x, y + j, l, 1, r % 2 ? R[3] : R[1]); rect(g, x + 2, y + j + 1, Math.max(2, l - 5), 1, r % 2 ? R[3] : '#3c6c8e'); }
}
function hamnen(g, W, H, i, vanster) {
  hav(g, W, 0, H, i);
  // en segelbåt eller en eka förtöjd bredvid huset
  const bx = vanster ? 107 : W - 107; if (i % 2) { rect(g, bx, 14, 2, 36, K); rect(g, bx, 14, 1, 36, '#c98e52'); poly(g, [[bx + 3, 16], [bx + 13, 44], [bx + 3, 44]], VIT, K); poly(g, [[bx - 14, 50], [bx + 15, 50], [bx + 9, 58], [bx - 9, 58]], '#d8584a', K); rect(g, bx - 13, 50, 27, 2, VIT); } else { disc(g, bx, 46, 4, K); ring(g, bx, 46, 4, 1, '#e8604c'); rect(g, bx, 34, 1, 9, K); rect(g, bx + 1, 34, 5, 3, '#f6d050'); }
  // bryggan på pålar
  for (let x = 6; x < W; x += 26) { rect(g, x, 70, 6, 16, K); rect(g, x + 1, 70, 4, 15, '#7c4a2a'); rect(g, x + 1, 70, 1, 15, '#a46a3a'); rect(g, x - 2, 84, 10, 1, '#8cb0c0'); }
  rect(g, 0, 62, W, 17, K); for (let x = -((i * 3) % 7), n = 0; x < W; x += 7, n++) { const f = ['#b07c48', '#a87242', '#b88450'][Math.floor(rnd(n + i * 9) * 3)], R = ramp5(f); rect(g, x, 63, 6, 12, R[2]); rect(g, x, 63, 1, 12, R[1]); rect(g, x + 5, 63, 1, 12, R[3]); rect(g, x, 75, 6, 3, R[4]); if (n % 3 === 0) { rect(g, x + 2, 65, 1, 1, K); rect(g, x + 2, 72, 1, 1, K); } } if (sno()) rect(g, 0, 62, W, 3, '#fffaf4');
  lykta(g, vanster ? 107 : W - 108, 75); pollare(g, vanster ? W - 9 : 3, 76); if (i % 3 === 0) lar(g, vanster ? W - 28 : 14, 77); if (i % 3 === 1) fat(g, vanster ? W - 25 : 14, 77); if (i % 3 === 2) { ring(g, vanster ? W - 20 : 20, 74, 5, 2, '#d8b070'); }
}
function rals(g, y, W) {
  rect(g, 0, y, W, 11, '#5c5660'); for (let x = 1; x < W; x += 5) rect(g, x + (x % 3), y + (x % 4) * 2 + 1, 2, 1, '#7c7684'); for (let x = 2; x < W; x += 9) { rect(g, x, y + 1, 5, 9, K); rect(g, x + 1, y + 1, 3, 8, '#8a5a38'); rect(g, x + 1, y + 1, 3, 1, '#a87848'); }
  for (const j of [2, 7]) { rect(g, 0, y + j, W, 3, K); rect(g, 0, y + j, W, 2, '#8e9aa4'); rect(g, 0, y + j, W, 1, '#d4dce0'); } if (sno()) rect(g, 0, y + 5, W, 1, '#fffaf4');
}
function stationen(g, W, H, i, vanster) {
  // muren bakom perrongen och perrongens plattor
  const M = '#8c5a50', R = ramp5(M); rect(g, 0, 0, W, 40, M); for (let j = 0, r = 0; j < 40; j += 5, r++) { rect(g, 0, j + 4, W, 1, R[3]); for (let x = (r % 2) * 6; x < W; x += 12) { rect(g, x, j, 1, 4, R[3]); if (rnd(x + r * 31 + i) < 0.18) rect(g, x + 1, j, 11, 4, '#9c675a'); } } lada(g, -2, 0, W + 4, 5, '#c4b090'); if (sno()) rect(g, 0, 0, W, 3, '#fffaf4');
  const P = '#a89c90', Q = ramp5(P); rect(g, 0, 40, W, 31, P); for (let j = 0, r = 0; j < 31; j += 8, r++) { rect(g, 0, 40 + j, W, 1, Q[1]); rect(g, 0, 47 + j, W, 1, Q[3]); for (let x = (r % 2) * 10; x < W; x += 20) rect(g, x, 40 + j, 1, 8, Q[3]); } rect(g, 0, 40, W, 1, K);
  rect(g, 0, 66, W, 3, '#f0c84c'); rect(g, 0, 66, W, 1, '#ffe48c'); rect(g, 0, 69, W, 5, K); rect(g, 0, 70, W, 3, Q[3]); for (let x = 5; x < W; x += 16) rect(g, x, 70, 1, 3, Q[4]);
  rals(g, 74, W); rect(g, 0, 85, W, 1, K);
  lykta(g, vanster ? 107 : W - 108, 65); if (i % 2) bank(g, vanster ? W - 24 : 2, 62); vaska(g, vanster ? 101 : W - 115, 64, ['#4a7ca0', '#c8503e', '#8a5430'][i % 3]);
}
// mellanrummen med skylten: stranden mellan byn och hamnen, och kajmuren mellan hamnen och stationen
function strand(g, W, H, i) { hav(g, W, 0, 10, i); for (let x = 0; x < W; x += 1) { const y = 8 + Math.round(Math.sin(x * 0.13) * 2 + Math.sin(x * 0.05) * 2); rect(g, x, y, 1, 2, '#e4f0f0'); rect(g, x, y + 2, 1, H, sno() ? '#e8eef4' : '#d8bc88'); rect(g, x, y + 3, 1, 1, '#b89868'); } for (let n = 0; n < 16; n++) { const x = rnd(n * 7) * W, y = 16 + rnd(n * 5) * 12; rect(g, x, y, 2, 1, n % 3 ? '#b89868' : VIT); } }
function kaj(g, W, H, i) { const M = '#8a8490', R = ramp5(M); hav(g, W, H - 8, 8, i); rect(g, 0, 0, W, H - 7, M); for (let j = 0, r = 0; j < H - 8; j += 7, r++) { rect(g, 0, j + 6, W, 1, R[3]); rect(g, 0, j, W, 1, R[1]); for (let x = (r % 2) * 9; x < W; x += 18) rect(g, x, j, 1, 6, R[3]); } rect(g, 0, H - 8, W, 1, K); }

// en rad: y är husets överkant (rowY), raden är 86 hög
export function rad(c, typ, i, y) {
  const vanster = i % 2 === 0; fond(c, `rad:${typ}${i}${sno() ? 's' : ''}`, 0, y, V.W, 86, (g, W, H) => ({ byn, hamnen, stationen })[typ](g, W, H, i + 1, vanster));
}
export function radLjus(c, typ, i, y, t) {
  const vanster = i % 2 === 0, lx = vanster ? 107 : V.W - 108, ly = typ === 'byn' ? 80 : typ === 'hamnen' ? 75 : 65; glow(c, lx + 1, y + ly - 35, 24, PAL.lamp1, 1);
  if (typ === 'hamnen') for (let n = 0; n < 5; n++) { const x = Math.floor(rnd(i * 7 + n * 3) * V.W), k = Math.sin(t * 1.6 + n * 2 + i); if (k > 0) { rect(c, x, y + 8 + n * 9, 3 + Math.round(k * 5), 1, '#a8d0e0'); rect(c, (x + 90) % V.W, y + 81 + (n % 2) * 3, 3 + Math.round(k * 4), 1, '#a8d0e0'); } }
}
export function mellan(c, typ, y) { fond(c, `mel:${typ}${sno() ? 's' : ''}`, 0, y, V.W, 30, (g, W, H) => (typ === 'hamnen' ? strand : kaj)(g, W, H, 3)); }
// nedanför verkstaden och ovanför sista butiken
export function gavelmark(c, typ, y, h) { if (h > 0) fond(c, `kant:${typ}${sno() ? 's' : ''}`, 0, y, V.W, Math.ceil(h), (g, W, H) => { if (typ === 'himmel') { rect(g, 0, 0, W, H, '#22365a'); for (let n = 0; n < 5; n++) rect(g, 0, H - 12 - n * 13, W, 13, ['#4a5a84', '#3c4e78', '#30426c', '#283a62', '#22365a'][n]); for (let x = 0; x < W;) { const w = 14 + Math.floor(rnd(x + 5) * 14), hh = 7 + Math.floor(rnd(x * 3) * 12); rect(g, x, H - hh, w, hh, '#2a3a5c'); for (let j = 0; j < w / 2; j++) rect(g, x + j, H - hh - 1 - j, w - j * 2, 1, '#2a3a5c'); if (rnd(x) > 0.4) rect(g, x + 4, H - hh + 3, 2, 3, '#f6d050'); x += w; } } else { grasmark(g, W, H, 77); for (let x = 12; x < W; x += 38) buske(g, x, 14 + (x % 3) * 3, ['#f08ca4', '#f6d050', '#fffaf0'][x % 3]); } }); }

// tåget: tuffar längs rälsen framför Stationshuset (framsidan mot höger)
export function taget(c, x, y, t) {
  sprite(c, x, y, 82, 24, 0, 0, (g, ax, ay) => {
    const b = ay + 20, hjul = (hx, r) => { ring(g, hx, b - r, r, r - 2, '#54606c'); disc(g, hx, b - r, 1, '#d8483e'); };
    for (const [w, col] of [[0, '#c8503e'], [23, '#e0a83c']]) { lada(g, ax + w, b - 15, 21, 12, col); lada(g, ax + w - 1, b - 17, 23, 3, '#54606c'); for (let i = 0; i < 3; i++) { rect(g, ax + w + 2 + i * 6, b - 13, 5, 6, K); rect(g, ax + w + 3 + i * 6, b - 12, 3, 4, '#ffe48c'); } hjul(ax + w + 5, 3); hjul(ax + w + 16, 3); rect(g, ax + w + 21, b - 6, 2, 2, K); }
    lada(g, ax + 46, b - 18, 11, 15, '#3f8a50'); lada(g, ax + 45, b - 20, 13, 3, '#2c5c3c'); rect(g, ax + 48, b - 16, 7, 6, K); rect(g, ax + 49, b - 15, 5, 4, '#ffe48c');
    cyl(g, ax + 57, b - 13, 18, 9, '#3f8a50'); for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) rect(g, ax + 57 + i, b - 12 + j, 1, 1, ramp5(i === 5 || i === 12 ? '#e2b04c' : '#3f8a50')[[1, 0, 1, 2, 2, 3, 4][j]]); lada(g, ax + 68, b - 20, 5, 8, '#54606c'); lada(g, ax + 67, b - 21, 7, 3, '#e2b04c'); kula(g, ax + 62, b - 14, 2.4, 2, '#e2b04c'); rect(g, ax + 75, b - 11, 3, 4, K); rect(g, ax + 75, b - 10, 2, 2, '#fff0a0'); poly(g, [[ax + 75, b - 5], [ax + 81, b], [ax + 72, b]], '#d8483e', K); hjul(ax + 52, 4); hjul(ax + 62, 4); hjul(ax + 70, 3); rect(g, ax + 52, b - 4, 12, 1, '#d8dce0');
  }, 'tuffen');
  glow(c, x + 78, y + 11, 14, PAL.lamp0, 1.2);
  for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; c.save(); c.globalAlpha = 0.7 * (1 - k); disc(c, x + 70 - k * 22, y - 1 - k * 14, 2 + Math.round(k * 4), '#f4ece4'); c.restore(); }
}
export const ANKARE = ['...yyy...', '...y.y...', '...yyy...', '.yyyyyyy.', '....y....', '....y....', 'y...y...y', 'yy..y..yy', '.yyyyyyy.', '...yyy...'];
export const LOKET = ['.gg....kkkk', '.gg....kkkk', 'gggggggkwwk', 'gggggggkwwk', 'gggggggkkkk', 'ggggggggggg', 'kkkkkkkkkkk', '.yy.yy..yy.', '.yy.yy..yy.'];
export const marke = (c, x, y, rader, P) => tecken(c, x, y, rader, P);
// kvällen efter stängning: himmel, hustak i fjärran, gräs och gatan framför nästa butik
export function kvallsvy(g, W, H) {
  rect(g, 0, 0, W, H, '#1e3052'); for (let n = 0; n < 4; n++) rect(g, 0, 22 + n * 14, W, 40, ['#263a60', '#30466e', '#3e527c', '#50608a'][n]); kula(g, W - 26, 26, 6, 6, '#f0e8c8', { kant: false, matt: 1 });
  for (let x = -4; x < W;) { const w = 15 + Math.floor(rnd(x + 9) * 12), h = 16 + Math.floor(rnd(x * 3 + 2) * 12); rect(g, x, 88 - h, w, h, '#2c4064'); for (let j = 0; j < w / 2; j++) rect(g, x + j, 87 - h - j, w - j * 2, 1, '#2c4064'); if (rnd(x) > 0.3) rect(g, x + 5, 92 - h, 3, 4, '#f6d050'); x += w + 1; }
  rect(g, 0, 84, W, 20, sno() ? '#c4d4e4' : GRAS); rect(g, 0, 84, W, 1, sno() ? '#fffaf4' : '#6a9a70'); trad(g, 46, 98, 11, 1); trad(g, W - 46, 98, 11, 0); kullersten(g, 101, 12, W, 2); lykta(g, 22, 106); lykta(g, W - 23, 106);
}
// hos en kompis: två gator med kullersten under husen
export function kompisgata(g, W, H) {
  rect(g, 0, 0, W, 40, '#263a60'); rect(g, 0, 18, W, 22, '#30466e'); rect(g, 0, 40, W, H - 40, sno() ? '#c4d4e4' : GRAS);
  for (const y of [40, 136]) { const col = sno() ? '#d6e2ee' : '#527f5c'; for (let n = 0; n < 5; n++) ellipse(g, 20 + n * 48, y + 20 + (n % 2) * 14, 20, 5, col); trad(g, W / 2, y + 44, 10, y % 3); kullersten(g, y + 64, 14, W, y); }
}
