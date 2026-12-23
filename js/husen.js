// Husen på gatan, omritade 2026-12-23: varje butik har en egen siluett, eget material och egna varor i fönstret.
// facade(c, butik, x, y, 96, 70, läge, t, frac): marken är y + 70, taket når högst y − 14. Stängda hus är grå och
// igenbrädade; frac tänder fönstren ett i taget. Fasaden ritas en gång per läge, rök och ljus ritas ovanpå.
import { PAL, SHADOW, rect, line, disc, ellipse, glow, sprite, snowing } from './gfx.js';
import { kula, lada, cyl, svarv, poly, ror, ring, tecken, ramp5, bland, kugge, bage } from './rita.js';
import { text, textW } from './font.js';
import { L } from './i18n.js';

const K = PAL.ink0, VIT = '#fff4e0', GULD = '#e2b04c', STEN = '#b0a898';
let T = (c) => c, OPEN = true, LIT = 0, NR = 0, LJUS = [];   // läget för huset som ritas

// ---------- väggar ----------
function vagg(g, x, y, w, h, col, typ = 'puts') {
  col = T(col); const R = ramp5(col); rect(g, x, y, w, h, K); x++; w -= 2; rect(g, x, y, w, h, col);
  if (typ === 'puts') for (let j = 5, r = 0; j < h - 3; j += 7, r++) for (let i = 4 + (r % 2) * 9; i < w - 6; i += 19) rect(g, x + i, y + j, 4, 1, R[3 - (r % 2) * 2]);
  if (typ === 'liggande') for (let j = 3; j < h; j += 4) { rect(g, x, y + j, w, 1, R[3]); rect(g, x, y + j + 1, w, 1, R[1]); }
  if (typ === 'staende') for (let i = 3; i < w; i += 5) { rect(g, x + i, y, 1, h, R[3]); rect(g, x + i + 1, y, 1, h, R[1]); }
  if (typ === 'tegel') for (let j = 0, r = 0; j < h; j += 4, r++) { rect(g, x, y + j + 3, w, 1, R[3]); for (let i = (r % 2) * 4; i < w; i += 8) { rect(g, x + i, y + j, 1, 3, R[3]); if ((i * 7 + r * 5) % 5 === 0) rect(g, x + i + 1, y + j, Math.min(6, w - i - 1), 2, R[1]); } }
  if (typ === 'sten') for (let j = 0, r = 0; j < h; j += 6, r++) { rect(g, x, y + j + 5, w, 1, R[3]); rect(g, x, y + j, w, 1, R[1]); for (let i = (r % 2) * 6 + 4; i < w; i += 12) rect(g, x + i, y + j, 1, 5, R[3]); }
  rect(g, x, y, 1, h, R[1]); rect(g, x + w - 2, y, 2, h, R[3]); rect(g, x, y, w, 2, bland(col, '#3a1a28', 0.32));
}
function sockel(g, x, y, w, col = STEN) { vagg(g, x, y, w, 7, col, 'sten'); rect(g, x + 1, y, w - 2, 1, ramp5(T(col))[0]); rect(g, x, y + 7, w, 1, K); }
// ---------- tak ----------
const snoRad = (g, x, y, w, h = 3) => { if (!snowing()) return; rect(g, x, y, w, h, '#fffaf4'); rect(g, x + 1, y + h, w - 2, 1, '#d4e0ec'); for (let i = 3; i < w - 4; i += 9) rect(g, x + i, y + h, 4, 2, '#fffaf4'); };
// sadeltak sett från långsidan: rader av tegel, smalare upptill
function tak(g, x, y, w, h, inn, col) {
  col = T(col); const R = ramp5(col);
  for (let j = 0; j < h; j++) {
    const d = Math.round(inn * (1 - j / h)), a = x + d, b = w - d * 2; rect(g, a - 1, y + j, b + 2, 1, K); rect(g, a, y + j, b, 1, j % 4 === 0 ? R[1] : j % 4 === 3 ? R[3] : col);
    if (j % 4 && j % 4 < 3) for (let i = (Math.floor(j / 4) % 2) * 3; i < b; i += 6) rect(g, a + i, y + j, 1, 1, R[3]); if (j % 4 === 3) for (let i = (Math.floor(j / 4) % 2) * 3 + 3; i < b - 2; i += 6) rect(g, a + i - 1, y + j, 3, 1, R[4]);
  }
  rect(g, x + inn - 1, y - 1, w - inn * 2 + 2, 1, K); rect(g, x + inn, y, w - inn * 2, 1, R[0]); lada(g, x - 2, y + h - 1, w + 4, 4, col); snoRad(g, x + inn - 1, y - 2, w - inn * 2 + 2);
}
// gavel mot gatan: trekantig vägg med två takfall som sticker ut
function gavel(g, cx, y, b, h, vcol, tcol, typ = 'puts') {
  const V = T(vcol), Q = ramp5(V), R = ramp5(T(tcol));
  for (let j = 0; j < h; j++) { const m = Math.round(b * (j + 1) / h); rect(g, cx - m, y + j, m * 2, 1, V); if (typ === 'staende') for (let i = -Math.floor(m / 5) * 5; i < m; i += 5) rect(g, cx + i, y + j, 1, 1, Q[3]); if (typ === 'liggande' && j % 4 === 3) rect(g, cx - m, y + j, m * 2, 1, Q[3]); if (typ === 'tegel' && j % 4 === 3) rect(g, cx - m, y + j, m * 2, 1, Q[3]); }
  for (let j = -3; j < h + 2; j++) { const m = Math.round(b * (j + 1) / h); for (const s of [-1, 1]) { const a = s < 0 ? cx - m - 4 : cx + m - 1; rect(g, a - 1, y + j, 7, 1, K); rect(g, a, y + j, 5, 1, s < 0 ? (j % 3 ? R[1] : R[0]) : j % 3 ? R[2] : R[3]); if (snowing()) rect(g, a + (s < 0 ? 0 : 3), y + j - 1, 2, 2, '#fffaf4'); } }
  kula(g, cx, y - 4, 3, 2.6, T(tcol));
}
function kupa(g, x, y, col) { const R = T(col); for (let j = 0; j < 7; j++) rect(g, x + 7 - j, y + j, 2 + j * 2, 1, ramp5(R)[j % 3 ? 2 : 1]); poly(g, [[x + 8, y - 1], [x + 16, y + 7], [x, y + 7]], ramp5(R)[2], K); lada(g, x + 2, y + 6, 12, 10, T(VIT)); fon(g, x + 4, y + 7, 8, 8); snoRad(g, x + 4, y - 1, 8, 2); }
function skorsten(g, x, y, h) { vagg(g, x, y, 9, h, '#b85a44', 'tegel'); lada(g, x - 1, y - 2, 11, 4, T('#8a4a3a')); snoRad(g, x - 1, y - 3, 11, 2); }
function platt(g, x, y, w, col) { const c = T(col); lada(g, x - 2, y, w + 4, 6, c, { hog: 1 }); for (let i = 2; i < w; i += 6) { rect(g, x + i, y + 6, 3, 2, K); rect(g, x + i, y + 6, 2, 1, c); } snoRad(g, x - 2, y - 2, w + 4); }

// ---------- fönster, dörrar, skyltar ----------
const tand = () => NR++ < LIT;
function bradlapp(g, x, y, w, h) { for (const [j, s] of [[0.22, 0], [0.62, 1]]) { const yy = y + Math.round(h * j); rect(g, x - 2, yy - 1, w + 4, 5, K); rect(g, x - 1, yy, w + 2, 3, s ? '#a07850' : '#b48a5c'); rect(g, x - 1, yy, w + 2, 1, '#cca070'); rect(g, x, yy + 1, 1, 1, K); rect(g, x + w - 1, yy + 1, 1, 1, K); } }
function fon(g, x, y, w, h, o = {}) {
  const lit = tand(), F = T(o.ram || VIT); rect(g, x - 2, y - 2, w + 4, h + 4, K); rect(g, x - 1, y - 1, w + 2, h + 2, F);
  if (lit) { rect(g, x, y, w, h, '#f8c850'); rect(g, x, y, w, Math.max(1, Math.round(h * 0.4)), '#ffe58c'); rect(g, x + w - 1, y, 1, h, '#e8a83c'); LJUS.push([x + w / 2, y + h / 2, Math.max(w, h) * 0.8]); } else { rect(g, x, y, w, h, '#4c6480'); rect(g, x, y, w, 2, '#3a4e68'); for (let i = 0; i < Math.min(w, h) - 2; i++) rect(g, x + i, y + h - 2 - i, 2, 1, '#7090a8'); }
  if (!o.hel) { rect(g, x + (w >> 1), y, 1, h, F); if (h > 7) rect(g, x, y + (h >> 1), w, 1, F); }
  if (o.vara && lit) o.vara(g, x, y, w, h);
  if (!OPEN && !lit) bradlapp(g, x, y, w, h);
  if (o.back !== 0) { rect(g, x - 3, y + h + 1, w + 6, 3, K); rect(g, x - 2, y + h + 1, w + 4, 1, F); }
}
function blomlada(g, x, y, w) { if (!OPEN) return; lada(g, x, y, w, 4, '#a0643a'); for (let i = 1; i < w - 1; i += 3) { rect(g, x + i, y - 2, 2, 2, '#5aa048'); rect(g, x + i + ((i * 7) % 2), y - 3 + ((i * 5) % 2), 2, 2, ['#e8604c', '#f6d050', '#f08ca4', '#fffaf0'][(i / 3 | 0) % 4]); } }
function skyltfonster(g, x, y, w, h, vara, ram = '#a0643a') { fon(g, x, y, w, h, { hel: 1, ram, vara: (q, a, b, ww, hh) => { rect(q, a, b + hh - 3, ww, 3, '#b8743c'); rect(q, a, b + hh - 3, ww, 1, '#d89a58'); vara(q, a, b + hh - 3, ww); } }); }
function dorr(g, x, y, w, h, col, o = {}) {
  const c = T(col); lada(g, x - 2, y - 2, w + 4, h + 3, T(o.ram || VIT)); lada(g, x, y, w, h + 1, c, { hog: 1 });
  if (OPEN) { rect(g, x + 2, y + 3, w - 4, 8, K); rect(g, x + 3, y + 4, w - 6, 6, '#f8c850'); rect(g, x + 3, y + 4, w - 6, 2, '#ffe58c'); } else lada(g, x + 2, y + 3, w - 4, 8, ramp5(c)[3], { inre: 1 });
  lada(g, x + 2, y + 13, w - 4, h - 16, ramp5(c)[2], { inre: 1 }); rect(g, x + w - 4, y + 12, 2, 2, T(GULD)); rect(g, x - 3, y + h, w + 6, 2, T(STEN)); rect(g, x - 3, y + h + 1, w + 6, 1, K);
}
function markis(g, x, y, w, a, b = VIT) { a = T(a); b = T(b); for (let j = 0; j < 8; j++) { rect(g, x - Math.floor(j / 3) - 1, y + j, w + Math.floor(j / 3) * 2 + 2, 1, K); for (let i = 0; i < w + Math.floor(j / 3) * 2; i++) { const f = Math.floor((i + 2 - Math.floor(j / 3)) / 5) % 2 ? b : a; rect(g, x - Math.floor(j / 3) + i, y + j, 1, 1, j === 0 ? ramp5(f)[1] : j > 5 ? ramp5(f)[3] : f); } } for (let i = 0; i < w + 4; i += 5) { rect(g, x - 2 + i, y + 8, 5, 2, K); rect(g, x - 1 + i, y + 8, 3, 1, ramp5(Math.floor(i / 5) % 2 ? b : a)[3]); } }
// skyltens text: utan artikel, och på långa språk utan sista leden om den ändå inte får plats
export function kortNamn(s, max) {
  let q = s.replace(/^(the|der|die|das|le|la|les|el|los|las|il|lo|i|gli|de|het|o|a|os|as) |^l['’]/i, ''); q = q[0].toUpperCase() + q.slice(1);
  while (textW(q) > max && / /.test(q)) q = q.replace(/( (de|du|des|da|do|di|del|della|van|von|der|d))? [^ ]+$/i, '');
  return q;
}
// namnskylten. Texten skrivs bara på öppna hus; bredden följer språket
function namn(g, sh, cx, y, max = 88) {
  const s = kortNamn(L(sh.name), max - 4), w = Math.min(max, Math.max(40, textW(s) + 10)), x = Math.round(cx - w / 2), col = T(sh.sign); lada(g, x, y, w, 12, col); rect(g, x + 1, y + 10, w - 2, 1, ramp5(col)[3]);
  if (OPEN) { g.save(); g.beginPath(); g.rect(x + 2, y, w - 4, 12); g.clip(); text(g, s, Math.round(cx), y + 2, { align: 'c', color: sh.sign === '#3e2c2c' || sh.sign === '#4e6e86' ? '#ffe9b0' : PAL.ink1 }); g.restore(); }
}
function flagga(g, x, y, col, d = 1) { rect(g, x, y, 1, 13, K); if (!OPEN) return; const a = d > 0 ? x + 1 : x - 9; rect(g, a - 0, y, 9, 7, K); rect(g, a, y + 1, 8, 5, col); rect(g, a, y + 1, 8, 1, ramp5(col)[1]); rect(g, a, y + 3, 8, 1, VIT); }
function tunna(g, x, y) { cyl(g, x, y - 10, 9, 11, T('#a0643a')); rect(g, x + 1, y - 8, 7, 1, K); rect(g, x + 1, y - 3, 7, 1, K); }
const urtavla = (g, x, y, r, col = GULD) => { ring(g, x, y, r + 3, r, T(col)); ellipse(g, x, y, r, r, T(VIT)); for (let i = 0; i < 4; i++) rect(g, x + Math.round(Math.cos(i * 1.571) * (r - 1.6)) - (i === 2 ? 0 : 0), y + Math.round(Math.sin(i * 1.571) * (r - 1.6)), 1, 1, K); line(g, x, y, x, y - r + 3, K); line(g, x, y, x + r - 4, y + 1, K); };

// ---------- varorna i fönstren (golvet är y) ----------
const V = {
  brod: (g, x, y, w) => { for (let i = 0; i < w - 5; i += 8) { kula(g, x + 4 + i, y - 2, 3.6, 2.4, i % 16 ? '#d89048' : '#b86c30'); rect(g, x + 3 + i, y - 4, 1, 2, '#f0c080'); } rect(g, x, y - 8, w, 1, '#a0643a'); for (let i = 1; i < w - 5; i += 7) kula(g, x + 3 + i, y - 10, 2.6, 1.8, '#e8b060'); },
  bocker: (g, x, y, w) => { for (const b of [0, 9]) { rect(g, x, y - b, w, 1, '#8a5430'); for (let i = 0; i < w - 1; i += 2) rect(g, x + i, y - b - 6 + ((i * 7 + b) % 3), 2, 6 - ((i * 7 + b) % 3), ['#d8483e', '#3a7c78', '#e8a03c', '#5a5a9c', '#f0e0b8', '#7c4a2a'][(i / 2 + b) % 6 | 0]); } },
  blom: (g, x, y, w) => { for (let i = 0; i < w - 4; i += 7) { svarv(g, 'bk', x + 4 + i, y - 4, 4, (v) => 3 - v, '#c86c48'); for (const [a, b] of [[2, -7], [5, -8], [4, -10]]) { rect(g, x + i + a - 1, y + b + 1, 2, 2, '#4c8a36'); rect(g, x + i + a, y + b, 2, 2, ['#e8604c', '#f6d050', '#c878d8', '#fffaf0'][(i / 7 + a) % 4 | 0]); } } },
  kaffe: (g, x, y, w) => { for (let i = 0; i < w - 6; i += 10) { lada(g, x + 1 + i, y - 5, 7, 5, '#fffaf0'); rect(g, x + 8 + i, y - 4, 1, 2, '#fffaf0'); rect(g, x + 3 + i, y - 9, 1, 2, '#fffaf0'); rect(g, x + 5 + i, y - 10, 1, 2, '#fffaf0'); } },
  musik: (g, x, y, w) => { kula(g, x + 5, y - 3, 3.4, 3.4, '#b8642c'); kula(g, x + 5, y - 7, 2.6, 2.6, '#b8642c'); rect(g, x + 5, y - 13, 1, 9, K); if (w > 16) { lada(g, x + 11, y - 9, w - 12, 9, '#33323e'); for (let i = 0; i < w - 15; i += 2) rect(g, x + 13 + i, y - 5, 1, 2, '#fffaf0'); } },
  paket: (g, x, y, w) => { for (let i = 0; i < w - 6; i += 9) { const h = 6 + (i % 2) * 2; lada(g, x + i, y - h, 8, h, i % 18 ? '#c98e52' : '#d8a868'); rect(g, x + i + 3, y - h, 1, h, '#d8483e'); } },
  fisk: (g, x, y, w) => { rect(g, x, y - 3, w, 3, '#d8f0f8'); for (let i = 0; i < w - 6; i += 9) tecken(g, x + i, y - 6, ['..aab..', 'aaaabb.b', 'kaaabbbb', '.abbb..b'], { a: '#c0dce8', b: '#7ca4bc', k: K }); },
  segel: (g, x, y, w) => { for (let i = 0; i < w - 8; i += 12) { rect(g, x + 5 + i, y - 12, 1, 11, '#7c4a2a'); poly(g, [[x + 7 + i, y - 12], [x + 12 + i, y - 3], [x + 7 + i, y - 3]], '#fffaf0'); poly(g, [[x + 4 + i, y - 9], [x + 4 + i, y - 3], [x + 1 + i, y - 3]], '#e8604c'); lada(g, x + 1 + i, y - 3, 11, 3, '#5a90b8'); } },
  leksak: (g, x, y, w) => { kula(g, x + 4, y - 3, 3, 3, '#c88850'); kula(g, x + 4, y - 7, 2.4, 2.4, '#c88850'); if (w > 13) { svarv(g, 'ls', x + 12, y - 7, 7, (v) => 4 * (1 - v) + 0.6, '#e8604c'); } if (w > 22) { lada(g, x + 18, y - 6, 6, 6, '#5a90dc'); lada(g, x + 20, y - 11, 5, 5, '#f6d050'); } },
  hatt: (g, x, y, w) => { for (let i = 0, n = 0; i < w - 8; i += 11, n++) { const f = ['#33323e', '#8c5cb8', '#c8503e'][n % 3]; rect(g, x + 5 + i, y - 4, 1, 4, K); lada(g, x + 2 + i, y - 10, 7, 6, f); rect(g, x + 3 + i, y - 6, 5, 1, '#f6d050'); rect(g, x + i, y - 4, 11, 1, K); } },
  verktyg: (g, x, y, w) => { kula(g, x + 5, y - 5, 4, 4, '#d8483e'); ellipse(g, x + 5, y - 5, 2.6, 2.6, '#fff4e0'); rect(g, x + 5, y - 7, 1, 3, K); if (w > 14) { lada(g, x + 12, y - 7, 9, 7, '#8a5430'); rect(g, x + 14, y - 5, 5, 3, '#e8c878'); } },
  affisch: (g, x, y, w) => { rect(g, x, y - 13, w, 13, '#34305c'); kula(g, x + w / 2, y - 8, 3, 3, '#f6d050'); rect(g, x + 1, y - 3, w - 2, 1, '#e8604c'); },
};

// ---------- butikerna. x = vänsterkanten (96 bred), b = marken ----------
const HUS = {
  verkstad(g, sh, x, b) {
    skorsten(g, x + 72, b - 76, 22); vagg(g, x + 4, b - 46, 88, 42, '#b87840', 'staende'); gavel(g, x + 48, b - 80, 46, 34, '#b87840', '#c8503e', 'staende');
    kugge(g, x + 48, b - 60, 7, T(GULD), 10); disc(g, x + 48, b - 60, 2, K); sockel(g, x + 4, b - 7, 88); namn(g, sh, x + 48, b - 47); skyltfonster(g, x + 11, b - 30, 30, 18, V.verktyg); dorr(g, x + 54, b - 28, 15, 27, '#4c8a7e'); fon(g, x + 77, b - 28, 9, 12); blomlada(g, x + 74, b - 13, 15);
  },
  bageri(g, sh, x, b) {
    skorsten(g, x + 70, b - 78, 24); vagg(g, x + 6, b - 46, 84, 42, sh.col); gavel(g, x + 48, b - 80, 44, 34, sh.col, '#a8485c');
    // kringlan på gaveln
    if (OPEN) { for (const s of [-1, 1]) ring(g, x + 48 + s * 4, b - 63, 5, 3, '#c87830'); bage(g, x + 48, b - 60, 6, 2.4, 0.2, 2.94, '#c87830'); } else ring(g, x + 48, b - 62, 6, 4, T('#c87830'));
    sockel(g, x + 6, b - 7, 84); skyltfonster(g, x + 12, b - 27, 34, 16, V.brod); dorr(g, x + 56, b - 27, 14, 26, '#a0643a'); fon(g, x + 77, b - 26, 8, 13); markis(g, x + 9, b - 35, 41, sh.col === '#ec8c8c' ? '#d8586c' : sh.col); namn(g, sh, x + 48, b - 48);
  },
  bokhandel(g, sh, x, b) {
    vagg(g, x + 4, b - 52, 88, 48, sh.col, 'liggande'); tak(g, x + 2, b - 74, 92, 22, 12, sh.roof); kupa(g, x + 17, b - 74, sh.roof); kupa(g, x + 62, b - 74, sh.roof); skorsten(g, x + 43, b - 80, 12);
    sockel(g, x + 4, b - 7, 88); skyltfonster(g, x + 11, b - 31, 26, 20, V.bocker); skyltfonster(g, x + 60, b - 31, 26, 20, V.bocker); dorr(g, x + 41, b - 29, 14, 28, '#7a3c34'); namn(g, sh, x + 48, b - 49);
  },
  blommor(g, sh, x, b) {
    vagg(g, x + 4, b - 46, 58, 42, '#f0e4b8'); gavel(g, x + 33, b - 78, 31, 32, '#f0e4b8', sh.roof); fon(g, x + 28, b - 64, 10, 11); blomlada(g, x + 25, b - 51, 16);
    // växthuset i glas
    lada(g, x + 62, b - 38, 31, 38, T(VIT)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) fon(g, x + 65 + i * 9, b - 34 + j * 15, 6, 11, { hel: 1, back: 0 }); poly(g, [[x + 61, b - 38], [x + 70, b - 50], [x + 86, b - 50], [x + 95, b - 38]], OPEN ? '#a8dce8' : '#8a9498', K); line(g, x + 72, b - 40, x + 78, b - 48, VIT); if (OPEN) for (const [p, q] of [[66, 6], [74, 9], [84, 7], [79, 5]]) { kula(g, x + p, b - q, 4, 4, '#5aa048', { matt: 1 }); rect(g, x + p, b - q - 2, 2, 2, '#f08ca4'); }
    sockel(g, x + 4, b - 7, 58); skyltfonster(g, x + 10, b - 28, 25, 17, V.blom); dorr(g, x + 42, b - 28, 13, 27, '#4c8a36');
    if (OPEN) { for (const [p, q] of [[5, 40], [6, 34], [5, 28], [8, 44], [12, 47], [6, 20]]) { kula(g, x + p, b - q, 3, 2.6, '#4c8a36', { matt: 1, kant: false }); } for (const [p, q] of [[6, 38], [10, 45], [5, 25]]) rect(g, x + p, b - q, 2, 2, '#f08ca4'); }
    namn(g, sh, x + 45, b - 47, 86);
  },
  kafe(g, sh, x, b) {
    vagg(g, x + 4, b - 66, 88, 62, sh.col, 'puts'); platt(g, x + 4, b - 72, 88, '#8c5cb8'); for (let i = 0; i < 4; i++) { fon(g, x + 12 + i * 21, b - 60, 9, 12); if (i % 2 === 0) blomlada(g, x + 9 + i * 21, b - 45, 15); }
    // kaffekoppen på taket
    lada(g, x + 40, b - 82, 14, 11, T(VIT), { rund: 1 }); ring(g, x + 56, b - 77, 4, 2, T(VIT)); rect(g, x + 42, b - 81, 10, 2, T('#7a4426'));
    sockel(g, x + 4, b - 7, 88); skyltfonster(g, x + 9, b - 25, 28, 14, V.kaffe); dorr(g, x + 42, b - 26, 13, 25, '#7a4ca8'); skyltfonster(g, x + 61, b - 25, 26, 14, V.kaffe); markis(g, x + 5, b - 32, 86, '#7a4ca8'); namn(g, sh, x + 48, b - 42);
    if (OPEN) for (const s of [15, 78]) { rect(g, x + s, b - 6, 1, 6, K); lada(g, x + s - 5, b - 8, 12, 3, '#fffaf0'); rect(g, x + s - 2, b - 11, 3, 3, '#e8604c'); }
  },
  klocktorn(g, sh, x, b) {
    vagg(g, x + 2, b - 34, 92, 30, sh.col, 'sten'); tak(g, x + 1, b - 44, 30, 11, 5, sh.roof); tak(g, x + 65, b - 44, 30, 11, 5, sh.roof); vagg(g, x + 30, b - 66, 36, 62, sh.col, 'sten');
    for (let j = 0; j < 17; j++) { const m = 4 + Math.round(j * 1); rect(g, x + 48 - m - 1, b - 82 + j, m * 2 + 2, 1, K); rect(g, x + 48 - m, b - 82 + j, m * 2, 1, ramp5(T('#3a7c78'))[j % 4 === 3 ? 3 : 2]); rect(g, x + 48 - m, b - 82 + j, Math.ceil(m * 0.6), 1, ramp5(T('#3a7c78'))[1]); } rect(g, x + 47, b - 84, 2, 3, K); snoRad(g, x + 43, b - 83, 10, 2); lada(g, x + 28, b - 66, 40, 4, T('#d8c8a0'));
    urtavla(g, x + 48, b - 52, 8); if (OPEN) LJUS.push([x + 48, b - 52, 14]);
    sockel(g, x + 2, b - 7, 92); for (const s of [9, 20, 71, 82]) fon(g, x + s, b - 25, 6, 12); dorr(g, x + 41, b - 25, 14, 24, '#7c4a2a'); namn(g, sh, x + 48, b - 39);
  },
  musik(g, sh, x, b) {
    vagg(g, x + 4, b - 50, 88, 46, sh.col); for (let i = 0; i < 1; i++) tak(g, x + 2, b - 74, 92, 24, 8, sh.roof);
    // runt fönster med en not
    ring(g, x + 48, b - 63, 11, 8.4, T(VIT)); ellipse(g, x + 48, b - 63, 8.4, 8.4, OPEN || LIT > 0 ? '#f8c850' : '#4c6480'); if (OPEN) { rect(g, x + 47, b - 69, 6, 2, K); rect(g, x + 47, b - 69, 1, 9, K); rect(g, x + 52, b - 69, 1, 8, K); kula(g, x + 46, b - 60, 1.8, 1.4, K, { kant: false }); kula(g, x + 51, b - 61, 1.8, 1.4, K, { kant: false }); LJUS.push([x + 48, b - 63, 11]); }
    for (const s of [14, 74]) { lada(g, x + s - 2, b - 71, 12, 15, T(VIT)); fon(g, x + s, b - 69, 8, 10, { back: 0 }); }
    sockel(g, x + 4, b - 7, 88); skyltfonster(g, x + 10, b - 30, 32, 19, V.musik); dorr(g, x + 48, b - 28, 14, 27, '#b8483c'); skyltfonster(g, x + 69, b - 28, 17, 17, V.musik); namn(g, sh, x + 48, b - 48);
  },
  posten(g, sh, x, b) {
    vagg(g, x + 6, b - 50, 84, 46, '#c85a48', 'tegel');
    for (const [m, y] of [[36, -58], [26, -66], [16, -74], [7, -82]]) { vagg(g, x + 48 - m, b + y, m * 2, 9, '#c85a48', 'tegel'); for (const s of [-1, 1]) lada(g, s < 0 ? x + 48 - m - 1 : x + 48 + m - 10, b + y - 2, 11, 4, T('#f0e0c0')); snoRad(g, x + 48 - m, b + y - 4, m * 2, 2); }
    // posthornet
    if (OPEN) { ring(g, x + 47, b - 65, 6, 3.6, GULD); poly(g, [[x + 50, b - 60], [x + 58, b - 63], [x + 58, b - 55]], GULD, K); } fon(g, x + 22, b - 55, 7, 9, { back: 0 }); fon(g, x + 67, b - 55, 7, 9, { back: 0 });
    sockel(g, x + 6, b - 7, 84); skyltfonster(g, x + 12, b - 28, 25, 17, V.paket); dorr(g, x + 43, b - 28, 14, 27, '#34547c'); skyltfonster(g, x + 64, b - 28, 20, 17, V.paket); namn(g, sh, x + 48, b - 45);
    lada(g, x + 85, b - 16, 9, 12, T('#e8b830'), { rund: 1 }); rect(g, x + 87, b - 13, 5, 1, K); rect(g, x + 89, b - 4, 1, 4, K);
  },
  fyren(g, sh, x, b) {
    // klipporna, fyrvaktarens stuga och tornet
    for (const [p, r, h] of [[18, 16, 9], [48, 26, 12], [78, 15, 8]]) kula(g, x + p, b - 1, r, h, T('#8a8278'), { matt: 1 }); rect(g, x, b + 1, 96, 14, 'rgba(0,0,0,0)');
    vagg(g, x + 62, b - 26, 26, 21, '#fff4dc', 'liggande'); tak(g, x + 60, b - 36, 30, 10, 5, sh.roof); fon(g, x + 67, b - 20, 7, 9); dorr(g, x + 78, b - 19, 7, 15, '#3a7c78');
    const R = ramp5(T('#d8483e')), W = ramp5(T('#fff4e4'));
    for (let j = 0; j < 58; j++) { const m = 9 + j * 0.13, r = Math.floor(j / 10) % 2 ? W : R; for (let i = -Math.round(m) - 1; i <= Math.round(m); i++) { const s = i / m; rect(g, x + 40 + i, b - 60 + j, 1, 1, i < -m || i > m - 1 ? K : r[s < -0.7 ? 2 : s < -0.35 ? 1 : s < 0.35 ? 2 : s < 0.75 ? 3 : 4]); } }
    fon(g, x + 37, b - 42, 5, 7, { hel: 1 }); fon(g, x + 37, b - 24, 5, 7, { hel: 1 }); lada(g, x + 34, b - 13, 11, 14, T('#7c4a2a'), { hog: 1 });
    lada(g, x + 26, b - 64, 28, 5, T('#54505c')); for (let i = 0; i < 7; i++) rect(g, x + 27 + i * 4, b - 69, 1, 5, K); rect(g, x + 26, b - 70, 28, 1, K);
    lada(g, x + 32, b - 76, 16, 12, OPEN ? '#ffe98c' : '#76808a'); rect(g, x + 37, b - 75, 1, 10, K); rect(g, x + 42, b - 75, 1, 10, K); svarv(g, 'fyrkupol', x + 40, b - 85, 9, (v) => 1 + Math.sqrt(v) * 9, T('#c23e3a')); kula(g, x + 40, b - 86, 1.8, 1.8, T(GULD)); snoRad(g, x + 35, b - 84, 10, 2);
  },
  sjobod(g, sh, x, b) {
    vagg(g, x + 10, b - 44, 76, 41, '#b8423a', 'staende'); gavel(g, x + 48, b - 78, 40, 34, '#b8423a', '#4a4048', 'staende'); for (const s of [10, 82]) rect(g, x + s, b - 44, 4, 41, T(VIT));
    // stora portar med kryss, och åror mot väggen
    lada(g, x + 30, b - 32, 36, 32, T(VIT)); for (const s of [32, 48]) { lada(g, x + s, b - 30, 16, 30, T('#a83a34')); line(g, x + s + 2, b - 28, x + s + 13, b - 3, T(VIT), 2); rect(g, x + s + (s < 40 ? 12 : 2), b - 16, 2, 3, K); } fon(g, x + 19, b - 28, 7, 10); fon(g, x + 71, b - 28, 7, 10);
    ring(g, x + 48, b - 60, 8, 4.4, T('#fff4e0')); if (OPEN) for (const a of [0.78, 2.35, 3.92, 5.5]) rect(g, x + 47 + Math.round(Math.cos(a) * 6), b - 61 + Math.round(Math.sin(a) * 6), 3, 3, '#e8604c');
    namn(g, sh, x + 48, b - 47, 72); for (const [p, s] of [[88, -4], [91, 2]]) { line(g, x + p, b - 34, x + p + s, b, K, 3); line(g, x + p, b - 34, x + p + s, b, T('#d8a868')); lada(g, x + p - 2, b - 40, 5, 10, T('#d8a868'), { rund: 1 }); } if (OPEN) { tunna(g, x + 0, b); }
    for (const s of [12, 80]) { rect(g, x + s, b - 3, 4, 8, K); rect(g, x + s + 1, b - 3, 2, 7, '#7c4a2a'); }
  },
  fisk(g, sh, x, b) {
    skorsten(g, x + 14, b - 78, 14); vagg(g, x + 4, b - 50, 88, 46, '#9cd4e4', 'liggande'); tak(g, x + 2, b - 72, 92, 22, 10, '#44608a');
    lada(g, x + 28, b - 80, 40, 17, T('#fff4e0')); tecken(g, x + 34, b - 78, ['......kkkkkk...........', '...kkkaaaaaakkk....kk..', '..kaaaaaaaaaaaakk.kbk..', '.kawkaaaaaaaaaaabkbbk..', 'kaakaaaaaaaaaaabbbbk...', 'kaaaaaaaaaaaabbbkbbk...', '.kbbaaaaaabbbbkk.kbbk..', '..kkbbbbbbbkkk....kkk..', '....kkkkkkk............'], { k: K, a: T('#f08848'), b: T('#c85a34'), w: '#ffffff' });
    sockel(g, x + 4, b - 7, 88); skyltfonster(g, x + 10, b - 28, 36, 16, V.fisk, '#4a7ca0'); dorr(g, x + 53, b - 28, 14, 27, '#34547c'); fon(g, x + 76, b - 27, 9, 13); markis(g, x + 7, b - 37, 42, '#4a7cb0'); namn(g, sh, x + 48, b - 50); if (OPEN) { lada(g, x + 74, b - 8, 16, 8, '#c98e52'); rect(g, x + 75, b - 10, 14, 3, '#e4f4fa'); for (const s of [77, 82, 86]) rect(g, x + s, b - 11, 3, 2, '#7ca4bc'); }
  },
  segel(g, sh, x, b) {
    vagg(g, x + 8, b - 48, 80, 44, '#ecd8ac', 'staende'); gavel(g, x + 48, b - 80, 42, 32, '#ecd8ac', sh.roof, 'staende');
    // bommen med ett stort segel
    lada(g, x + 44, b - 71, 8, 4, T('#7c4a2a')); poly(g, [[x + 50, b - 68], [x + 72, b - 43], [x + 50, b - 43]], T('#fffaf0'), K); poly(g, [[x + 47, b - 66], [x + 47, b - 43], [x + 32, b - 43]], T('#e8604c'), K); if (OPEN) for (let j = 0; j < 3; j++) rect(g, x + 51, b - 60 + j * 6, 5 + j * 5, 1, '#d8c8a8');
    sockel(g, x + 8, b - 7, 80); skyltfonster(g, x + 14, b - 26, 27, 15, V.segel); dorr(g, x + 47, b - 26, 13, 25, '#3a7c78'); skyltfonster(g, x + 67, b - 26, 15, 15, V.segel); namn(g, sh, x + 48, b - 42); if (OPEN) { ring(g, x + 89, b - 4, 5, 2, '#d8b070'); ring(g, x + 89, b - 8, 4, 1.8, '#d8b070'); }
  },
  tull(g, sh, x, b) {
    vagg(g, x + 4, b - 54, 88, 50, '#ecd8a4', 'sten'); for (let j = 0; j < 14; j++) { const m = Math.round(46 * (j + 1) / 14); rect(g, x + 48 - m - 1, b - 72 + j, m * 2 + 2, 1, K); rect(g, x + 48 - m, b - 72 + j, m * 2, 1, T(j < 3 ? '#fff4dc' : '#d8c090')); } poly(g, [[x + 48, b - 68], [x + 80, b - 59], [x + 16, b - 59]], T('#ecd8a4')); lada(g, x + 1, b - 59, 94, 6, T('#fff0cc'), { hog: 1 }); snoRad(g, x + 30, b - 71, 36, 2);
    // kronan på gaveln, flaggan och pelarna
    tecken(g, x + 43, b - 67, ['k..k..k..k', 'yk.yy.yk.y', 'yyyyyyyyyy', '.yyryyryy.', '.OOOOOOOO.'], { k: T(GULD), y: T('#f0c040'), r: T('#d8483e'), O: T('#a87428') }); flagga(g, x + 48, b - 85, '#34547c');
    for (const s of [21, 63]) { fon(g, x + s, b - 34, 11, 20, { ram: '#7c4a2a' }); } dorr(g, x + 41, b - 32, 14, 28, '#7c4a2a'); for (const s of [8, 33, 57, 81]) { cyl(g, x + s, b - 44, 7, 38, T('#fff0d4')); lada(g, x + s - 2, b - 45, 11, 4, T('#fff0d4')); } sockel(g, x + 2, b - 7, 92); lada(g, x + 34, b - 5, 28, 6, T('#d8d0c0')); namn(g, sh, x + 48, b - 55);
  },
  varv(g, sh, x, b) {
    vagg(g, x + 4, b - 54, 88, 52, '#7a98ac', 'staende'); const R = ramp5(T('#54606c')); for (let j = 0; j < 20; j++) { const m = Math.round(Math.sqrt(1 - Math.pow(1 - j / 20, 2)) * 47); rect(g, x + 48 - m - 1, b - 74 + j, m * 2 + 2, 1, K); for (let i = -m; i < m; i++) rect(g, x + 48 + i, b - 74 + j, 1, 1, R[(i + 100) % 5 === 0 ? 3 : (i + 100) % 5 === 1 ? 1 : 2]); } lada(g, x + 1, b - 55, 94, 4, T('#54606c')); snoRad(g, x + 34, b - 75, 28, 2);
    // porten med en båt på slipen
    lada(g, x + 16, b - 40, 64, 40, T('#7c4a2a')); rect(g, x + 18, b - 38, 60, 38, OPEN ? '#3c3448' : '#4a4648'); if (OPEN) { rect(g, x + 18, b - 38, 60, 12, '#524462'); for (const s of [28, 66]) { rect(g, x + s, b - 38, 1, 5, K); kula(g, x + s, b - 32, 2, 2, '#ffe070'); LJUS.push([x + s, b - 31, 10]); } poly(g, [[x + 22, b - 22], [x + 74, b - 22], [x + 62, b - 5], [x + 34, b - 5]], '#d8584a', K); poly(g, [[x + 22, b - 22], [x + 74, b - 22], [x + 72, b - 18], [x + 25, b - 18]], '#fff4e0'); for (let i = 0; i < 3; i++) rect(g, x + 30 + i, b - 15 + i * 4, 36 - i * 4, 1, '#a83c38'); rect(g, x + 46, b - 34, 2, 12, '#a0643a'); for (const s of [32, 58]) rect(g, x + s, b - 5, 5, 5, '#a0643a'); } else { for (const s of [20, 49]) lada(g, x + s, b - 36, 28, 36, T('#8a5a3a'), { tra: 1 }); bradlapp(g, x + 22, b - 32, 52, 24); }
    fon(g, x + 8, b - 28, 5, 10, { hel: 1 }); fon(g, x + 84, b - 28, 5, 10, { hel: 1 }); namn(g, sh, x + 48, b - 53);
  },
  krog(g, sh, x, b) {
    skorsten(g, x + 74, b - 80, 18); vagg(g, x + 4, b - 50, 88, 46, '#f4e6c0'); tak(g, x + 1, b - 74, 94, 24, 14, sh.roof); kupa(g, x + 40, b - 73, sh.roof);
    // korsvirket
    const B = T('#7c4a2a'); for (const s of [4, 24, 70, 89]) rect(g, x + s, b - 48, 3, 44, B); rect(g, x + 4, b - 36, 88, 3, B); for (const [p, q] of [[8, 22], [72, 88]]) { line(g, x + p, b - 47, x + q, b - 38, B, 2); }
    sockel(g, x + 4, b - 7, 88); fon(g, x + 11, b - 28, 10, 13, { ram: '#a0643a' }); fon(g, x + 31, b - 28, 10, 13, { ram: '#a0643a' }); dorr(g, x + 49, b - 28, 15, 27, '#386c2e'); fon(g, x + 77, b - 28, 9, 13, { ram: '#a0643a' }); namn(g, sh, x + 48, b - 49);
    if (OPEN) { rect(g, x + 92, b - 38, 1, 1, K); lada(g, x + 84, b - 34, 13, 15, '#34547c'); tecken(g, x + 87, b - 32, ['..yy...', '..yy...', 'yyyyyy.', '..yy...', 'y.yy.y.', 'yyyyyy.', '.yyyy..'], { y: '#f6d050' }); tunna(g, x + 1, b); tunna(g, x + 10, b); }
  },
  station(g, sh, x, b) {
    vagg(g, x + 2, b - 46, 92, 42, sh.col, 'tegel'); tak(g, x + 0, b - 62, 96, 16, 8, '#4a5464'); vagg(g, x + 31, b - 64, 34, 60, sh.col, 'tegel'); gavel(g, x + 48, b - 80, 18, 16, sh.col, '#4a5464', 'tegel'); urtavla(g, x + 48, b - 60, 7); if (OPEN) LJUS.push([x + 48, b - 60, 12]);
    sockel(g, x + 2, b - 7, 92); for (const s of [8, 20, 70, 82]) fon(g, x + s, b - 24, 7, 13); dorr(g, x + 34, b - 25, 13, 24, '#3a6c4c'); dorr(g, x + 50, b - 25, 13, 24, '#3a6c4c');
    // perrongtaket med gjutjärnsstolpar
    for (const s of [3, 29, 66, 91]) { rect(g, x + s, b - 30, 2, 30, K); rect(g, x + s - 2, b - 29, 6, 1, K); } lada(g, x - 1, b - 35, 98, 5, T('#3f8a50')); for (let i = 0; i < 24; i++) poly(g, [[x + i * 4, b - 30], [x + i * 4 + 4, b - 30], [x + i * 4 + 2, b - 28]], T('#3f8a50')); namn(g, sh, x + 48, b - 47);
  },
  leksak(g, sh, x, b) {
    vagg(g, x + 6, b - 48, 84, 44, '#f8c4c0'); gavel(g, x + 48, b - 80, 44, 32, '#f8c4c0', '#d8483e'); // stjärnan
    poly(g, [[x + 48, b - 72], [x + 51, b - 64], [x + 58, b - 64], [x + 52, b - 60], [x + 55, b - 53], [x + 48, b - 57], [x + 41, b - 53], [x + 44, b - 60], [x + 38, b - 64], [x + 45, b - 64]], T('#f6d050'), K);
    sockel(g, x + 6, b - 7, 84); skyltfonster(g, x + 12, b - 28, 28, 17, V.leksak, '#4a90b8'); dorr(g, x + 46, b - 28, 13, 27, '#4a90b8'); skyltfonster(g, x + 66, b - 28, 18, 17, V.leksak, '#4a90b8'); namn(g, sh, x + 48, b - 48);
    if (OPEN) { for (let i = 0; i < 12; i++) { const f = ['#e8604c', '#f6d050', '#5a90dc', '#86c04a'][i % 4], yy = b - 36 + Math.round(Math.sin(i / 11 * Math.PI) * 3); rect(g, x + 7 + i * 7, yy, 7, 1, K); poly(g, [[x + 8 + i * 7, yy + 1], [x + 13 + i * 7, yy + 1], [x + 10.5 + i * 7, yy + 6]], f); } for (const [p, q, f] of [[4, 40, '#e8604c'], [0, 47, '#5a90dc'], [8, 49, '#f6d050']]) { line(g, x + 5, b - 8, x + p, b - q + 5, K); kula(g, x + p, b - q, 4, 5, f); } }
  },
  hatt(g, sh, x, b) {
    vagg(g, x + 6, b - 50, 84, 46, '#a4dcd0'); tak(g, x + 4, b - 64, 88, 14, 10, sh.roof);
    // den stora höga hatten på taket
    lada(g, x + 35, b - 84, 26, 20, T('#4c4a5c'), { hog: 1 }); lada(g, x + 34, b - 69, 28, 5, T('#d8483e')); lada(g, x + 24, b - 66, 48, 6, T('#4c4a5c'), { rund: 1 }); rect(g, x + 38, b - 81, 2, 10, ramp5(T('#54505e'))[1]); snoRad(g, x + 35, b - 86, 26, 2);
    sockel(g, x + 6, b - 7, 84); skyltfonster(g, x + 12, b - 28, 34, 17, V.hatt, '#fff4dc'); dorr(g, x + 53, b - 28, 13, 27, '#8c5cb8'); fon(g, x + 74, b - 28, 10, 14); blomlada(g, x + 71, b - 12, 16); namn(g, sh, x + 48, b - 49);
  },
  biograf(g, sh, x, b) {
    vagg(g, x + 4, b - 52, 88, 48, '#c84a40'); vagg(g, x + 14, b - 62, 68, 14, '#c84a40'); lada(g, x + 12, b - 64, 72, 4, T('#f0c860')); vagg(g, x + 34, b - 80, 28, 34, '#f0dcb0'); lada(g, x + 32, b - 83, 32, 4, T('#f0c860')); snoRad(g, x + 32, b - 85, 32, 2);
    for (const s of [36, 57]) rect(g, x + s, b - 78, 3, 24, T('#c84a40')); // filmrullen
    ring(g, x + 48, b - 68, 7, 5, T('#a8b4ba')); ellipse(g, x + 48, b - 68, 5, 5, T('#54505e')); for (let i = 0; i < 5; i++) disc(g, x + 48 + Math.cos(i * 1.256) * 3, b - 68 + Math.sin(i * 1.256) * 3, 1, T('#d8dce0'));
    for (const s of [18, 73]) fon(g, x + s, b - 58, 5, 6, { hel: 1, back: 0 });
    // baldakinen med glödlampor och affischer
    lada(g, x + 2, b - 46, 92, 17, T('#f0c860'), { hog: 1 }); if (OPEN) for (let i = 0; i < 18; i++) { rect(g, x + 4 + i * 5, b - 45, 2, 2, i % 2 ? '#fffbe0' : '#ffe070'); rect(g, x + 4 + i * 5, b - 32, 2, 2, i % 2 ? '#ffe070' : '#fffbe0'); } namn(g, sh, x + 48, b - 43, 84);
    sockel(g, x + 4, b - 7, 88); skyltfonster(g, x + 12, b - 25, 14, 14, V.affisch, '#f0c860'); skyltfonster(g, x + 70, b - 25, 14, 14, V.affisch, '#f0c860'); dorr(g, x + 34, b - 25, 13, 24, '#7a2c3e'); dorr(g, x + 50, b - 25, 13, 24, '#7a2c3e'); if (OPEN) rect(g, x + 34, b, 29, 2, '#d8483e');
  },
  observatorium(g, sh, x, b) {
    vagg(g, x + 8, b - 44, 80, 40, sh.col, 'sten'); vagg(g, x + 24, b - 58, 48, 16, sh.col, 'sten'); lada(g, x + 21, b - 59, 54, 4, T('#f0e8d8')); lada(g, x + 5, b - 45, 86, 4, T('#f0e8d8'));
    const R = ramp5(T('#44689c')); for (let j = 0; j < 24; j++) { const m = Math.round(Math.sqrt(1 - Math.pow(1 - (j + 0.5) / 24, 2)) * 24); rect(g, x + 48 - m - 1, b - 83 + j, m * 2 + 2, 1, K); for (let i = -m; i < m; i++) { const s = i / 24, r = j / 24; rect(g, x + 48 + i, b - 83 + j, 1, 1, R[s + (1 - r) * -0.5 < -0.72 ? 1 : s < 0.35 ? 2 : s < 0.75 ? 3 : 4]); } if (j % 6 === 5) rect(g, x + 48 - m, b - 83 + j, m * 2, 1, R[3]); }
    rect(g, x + 50, b - 82, 9, 22, K); rect(g, x + 51, b - 81, 7, 21, OPEN ? '#22305c' : '#4a4e58'); if (OPEN) { rect(g, x + 53, b - 77, 1, 1, '#fff0a0'); rect(g, x + 56, b - 71, 1, 1, '#fffaf0'); } ror(g, x + 53, b - 62, x + 68, b - 78, 6, 7, T(GULD)); kula(g, x + 69, b - 79, 3, 3.6, T('#8cd4e8')); snoRad(g, x + 34, b - 78, 14, 2);
    sockel(g, x + 8, b - 7, 80); for (const s of [15, 28, 62, 75]) fon(g, x + s, b - 27, 7, 14); dorr(g, x + 42, b - 28, 13, 27, '#34547c'); namn(g, sh, x + 48, b - 48);
  },
  hotell(g, sh, x, b) {
    vagg(g, x + 4, b - 64, 88, 60, '#ecd4f4'); tak(g, x + 2, b - 76, 92, 12, 6, sh.roof); for (const s of [2, 76]) { vagg(g, x + s, b - 70, 18, 66, '#f8e8f8'); for (let j = 0; j < 12; j++) { const m = 2 + Math.round(j * 0.75); rect(g, x + s + 9 - m - 1, b - 82 + j, m * 2 + 2, 1, K); rect(g, x + s + 9 - m, b - 82 + j, m * 2, 1, ramp5(T(sh.roof))[j % 4 === 3 ? 3 : 2]); rect(g, x + s + 9 - m, b - 82 + j, m, 1, ramp5(T(sh.roof))[1]); } snoRad(g, x + s + 5, b - 82, 8, 2); } flagga(g, x + 48, b - 85, '#d8483e');
    for (let i = 0; i < 6; i++) fon(g, x + [8, 26, 38, 52, 64, 82][i], b - 61, 6, 9, { back: 0 }); for (const i of [0, 5]) fon(g, x + [8, 0, 0, 0, 0, 82][i], b - 28, 6, 13);
    sockel(g, x + 2, b - 7, 92); fon(g, x + 25, b - 25, 9, 13); fon(g, x + 62, b - 25, 9, 13); dorr(g, x + 41, b - 27, 14, 26, '#7a4ca8'); for (const s of [36, 57]) cyl(g, x + s, b - 32, 4, 32, T('#fffaf0')); lada(g, x + 32, b - 36, 33, 5, T('#f0c860')); namn(g, sh, x + 48, b - 48); if (OPEN) { rect(g, x + 39, b, 18, 3, '#d8483e'); rect(g, x + 39, b, 1, 3, GULD); rect(g, x + 56, b, 1, 3, GULD); }
  },
};
const FONSTER = 9;
const ljusCache = new Map();
export function facade(c, shop, x, y, w, h, state, t, frac = 0) {
  if (c.__z) return;
  const open = state === 'open', n = open ? 99 : Math.round(frac * FONSTER), rita = HUS[shop.id] || HUS.bageri, key = `hus:${shop.id}|${open ? 1 : 0}|${n}|${snowing() ? 1 : 0}|${L(shop.name)}`;
  x = Math.round(x); y = Math.round(y);
  ellipse(c, x + 48, y + h + 1, 50, 3, SHADOW);
  sprite(c, x, y, 124, 116, 14, 28, (g, ax, ay) => {
    T = open ? (q) => q : (q) => bland(q, '#8a8078', 0.62); OPEN = open; LIT = n; NR = 0; LJUS = [];
    rita(g, shop, ax, ay + h);
    ljusCache.set(key, LJUS.map(([a, b, r]) => [a - ax, b - ay, r]));
  }, key);
  // skenet från fönster och lyktor, rök ur skorstenen och fyrens ljuskägla
  for (const [a, b, r] of ljusCache.get(key) || []) glow(c, x + a, y + b, r, PAL.lamp1, 0.75);
  const rok = open && { verkstad: 76, bageri: 74, fisk: 18, krog: 78, bokhandel: 47 }[shop.id];
  if (rok) for (let i = 0; i < 3; i++) { const k = (t * 0.28 + i / 3) % 1; c.save(); c.globalAlpha = 0.6 * (1 - k); disc(c, x + rok + 1 + Math.sin(k * 4 + i) * 3, y - 10 - k * 16, 2 + Math.round(k * 3), '#f0e4d4'); c.restore(); }
  if (open && shop.id === 'fyren') {
    const lx = x + 40, ly = y - 1, q = Math.cos(t * 0.9), b = 6 + Math.abs(q) * 10; glow(c, lx, ly, 34, PAL.lamp0, 1.5);
    c.save(); c.globalAlpha = 0.22; for (const s of [1, -1]) poly(c, [[lx, ly - 3], [lx + s * q * 130, ly - b], [lx + s * q * 130, ly + b], [lx, ly + 3]], PAL.lamp0); c.restore();
  }
  if (open && shop.id === 'biograf') for (let i = 0; i < 18; i++) if ((i + Math.floor(t * 5)) % 3 === 0) { rect(c, x + 4 + i * 5, y + 25, 2, 2, '#ffffff'); rect(c, x + 4 + i * 5, y + 38, 2, 2, '#ffffff'); }
}
