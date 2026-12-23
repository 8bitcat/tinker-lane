// Byborna, omritade 2026-12-23: byster med riktiga kläder, hår och hattar, en egen garderob per person.
// person(c, id, x, y, o) där (x, y) är fötterna. Två storlekar i samma bildpunkter: den stora (28 bred, vid disken)
// och den lilla (12 bred, i kön och på gatan). o: { s: 7–11 stor, under 7 liten, mood: 'glad'|'hm'|'ledsen', t, hold, still }
import { PAL, rect, px, disc, ellipse, sprite, SHADOW } from './gfx.js';
import { stampel, kula, poly, ror, lada, ramp5, bland } from './rita.js';
import { PEOPLE } from './data.js';

// lagaren (spelaren): skyddsglasögon i pannan och förkläde
export const ME = { body: '#4e8a94', dark: '#386470', skin: '#f4c098', hair: '#96643c' };
const K = PAL.ink0, VIT = '#fff4e0', GULD = '#e2b450', MASSG = '#c8a062';

export function person(c, id, x, y, o = {}) {
  const stor = (o.s || 11) >= 7, t = o.t || 0, L = id === 'me' ? ME : PEOPLE[id]?.look || ME, G = GARDEROB[id] || GARDEROB.me;
  const fas = (id.length * 1.7 + id.charCodeAt(0)) % 7;
  const bob = o.still ? 0 : Math.sin(t * 2.4 + fas) > 0.25 ? 1 : 0, blink = !o.still && (t * 0.7 + fas) % 4 < 0.1 ? 1 : 0, mood = o.mood || 'hm';
  const key = `p:${id}${stor ? 'S' : 's'}${mood}${bob}${blink}${o.hold ? 'h' : ''}`;
  if (stor) sprite(c, x, y, 56, 62, 28, 58, (g, ax, ay) => stort(g, ax, ay, L, G, { bob, blink, mood, hold: o.hold }), key);
  else { ellipse(c, x, y, 6, 1.5, SHADOW); sprite(c, x, y, 26, 36, 13, 33, (g, ax, ay) => litet(g, ax, ay, L, G, { bob, blink, mood }), key); }
}

// ---------- former ----------
// en mjuk form (superellips). n: hur kantig, haka: hur mycket den smalnar nedåt, klipp(u, v) → false skär bort
function klump(c, key, cx, cy, rx, ry, col, o = {}) {
  const n = o.n || 2.4, h = o.haka || 0, R = ramp5(col), S = o.hud ? bland(col, '#a84a38', 0.26) : R[3], LJ = o.hud ? bland(col, '#fff6e0', 0.35) : R[1];
  const inne = (x, y) => { const v = y / ry; let u = x / rx; if (v > 0) u /= 1 - h * v * v; return Math.abs(u) ** n + Math.abs(v) ** n <= 1 && (!o.klipp || o.klipp(x / rx, v, x, y)); };
  stampel(c, `kl${key}${col}`, cx - rx - 1, cy - ry - 1, rx * 2 + 2, ry * 2 + 2, (i, j) => {
    const x = i - rx - 1, y = j - ry - 1;
    if (!inne(x, y)) return inne(x - 1, y) || inne(x + 1, y) || inne(x, y - 1) || inne(x, y + 1) ? K : null;
    const u = x / rx, v = y / ry, d = u * -0.6 + v * -0.62, f = o.farg?.(u, v, x, y); if (f) return f;
    return d > 0.62 ? LJ : d < -0.5 ? S : col;
  });
}
// håret över huvudet: allt ovanför hårfästet linje(u) (v-värde), med slingor
const harMask = (c, namn, x, hy, col, linje, vid = 1, topp = 2) => {
  const R = ramp5(col);
  klump(c, 'h' + namn, x, hy, 9 + vid, 9 + topp, col, { n: 2.3, klipp: (u, v) => v < linje(u), farg: (u, v, a) => (v > linje(u) - 0.1 ? R[3] : v > -0.8 && v < -0.58 && u > -0.65 && u < 0.35 && Math.floor(a) % 4 !== 0 ? R[1] : Math.abs(u - 0.3 - v * 0.3) < 0.05 || Math.abs(u + 0.45 + v * 0.2) < 0.05 ? R[3] : u > 0.62 ? R[3] : col) });
};
const knappar = (c, x, y, n, d, col = GULD) => { for (let i = 0; i < n; i++) { rect(c, x, y + i * d, 2, 2, ramp5(col)[4]); px(c, x, y + i * d, col); } };
const slag = (c, x, y, col, inre) => {   // kavajslag med skjorta i v-ringningen
  poly(c, [[x - 5, y - 17], [x + 5, y - 17], [x, y - 7]], inre); const R = ramp5(col);
  for (let i = 0; i < 9; i++) { rect(c, x - 7 + Math.round(i * 0.7), y - 17 + i, 3, 1, R[1]); rect(c, x + 4 - Math.round(i * 0.7), y - 17 + i, 3, 1, R[3]); }
};
const krage = (c, x, y, col) => { poly(c, [[x - 7, y - 18], [x, y - 17], [x - 3, y - 12]], col, K); poly(c, [[x + 7, y - 18], [x, y - 17], [x + 3, y - 12]], col, K); };
const forklade = (c, x, y, col) => { const R = ramp5(col), s = bland(col, '#a08060', 0.4); rect(c, x - 7, y - 12, 14, 12, K); rect(c, x - 6, y - 11, 12, 11, col); rect(c, x - 6, y - 11, 12, 1, R[0]); rect(c, x + 4, y - 10, 2, 10, s); rect(c, x - 7, y - 17, 2, 6, col); rect(c, x + 5, y - 17, 2, 6, s); rect(c, x - 3, y - 5, 6, 1, s); rect(c, x - 3, y - 5, 1, 4, s); rect(c, x + 2, y - 5, 1, 4, s); };
const halsduk = (c, x, y, col) => { const R = ramp5(col); lada(c, x - 8, y - 19, 16, 5, col, { rund: 1 }); for (let i = 0; i < 4; i++) rect(c, x - 6 + i * 4, y - 18, 1, 3, R[3]); lada(c, x + 2, y - 15, 5, 10, col); for (let i = 0; i < 3; i++) rect(c, x + 3, y - 13 + i * 3, 3, 1, R[1]); };
const rander = (c, x, y, col) => { for (let i = 0; i < 5; i++) rect(c, x - 9, y - 15 + i * 3, 18, 1, col); };
const hangslen = (c, x, y, col, spann = GULD) => { const R = ramp5(col); rect(c, x - 7, y - 10, 14, 10, K); rect(c, x - 6, y - 9, 12, 9, col); rect(c, x - 6, y - 9, 12, 1, R[1]); for (const s of [-7, 4]) { rect(c, x + s, y - 17, 3, 9, col); rect(c, x + s, y - 9, 3, 2, spann); } rect(c, x - 2, y - 6, 4, 3, R[3]); };
const slips = (c, x, y, col) => { rect(c, x - 1, y - 16, 2, 2, K); rect(c, x - 1, y - 14, 2, 7, col); px(c, x - 1, y - 14, ramp5(col)[1]); };
const skjorta = (c, x, y, col) => klump(c, 'sk', x, y - 8, 12, 9, col, { n: 4 });
const glas = (c, x, ey, col = '#5a3a34') => { for (const s of [-7, 2]) { rect(c, x + s + 1, ey - 2, 3, 1, col); rect(c, x + s + 1, ey + 3, 3, 1, col); rect(c, x + s, ey - 1, 1, 4, col); rect(c, x + s + 4, ey - 1, 1, 4, col); } rect(c, x - 2, ey, 4, 1, col); };
const mustasch = (c, x, my, col, b = 5) => { const R = ramp5(col); rect(c, x - b, my - 2, b * 2, 2, col); rect(c, x - b, my - 2, b * 2, 1, R[1]); rect(c, x - b - 1, my - 1, 2, 2, col); rect(c, x + b - 1, my - 1, 2, 2, R[3]); rect(c, x - 1, my - 1, 2, 1, R[3]); };
const skagg = (c, x, hy, col, ner = 7) => { const R = ramp5(col); klump(c, 'sk' + ner, x, hy + 4, 9, ner, col, { n: 2.2, haka: 0.25, klipp: (u, v) => v > 0.62 - Math.abs(u) * 1.5 || v > 0.05, farg: (u, v, a, b) => ((Math.floor(a) + Math.floor(b / 2) * 3 + 40) % 5 === 0 ? R[3] : u < -0.3 && v < 0.5 ? R[1] : null) }); };
const kaptenhatt = (c, x, top, kulle, band = '#33323e') => { klump(c, 'kh', x, top + 1, 11, 5, kulle, { n: 2.8 }); lada(c, x - 10, top + 3, 20, 5, band); rect(c, x - 9, top + 7, 18, 2, K); rect(c, x - 7, top + 8, 14, 1, '#54525e'); kula(c, x, top + 4, 2, 2.4, GULD); };
const basker = (c, x, top, col) => { klump(c, 'ba', x - 1, top + 2, 12, 5, col, { n: 2.1 }); rect(c, x - 9, top + 6, 18, 1, ramp5(col)[4]); rect(c, x - 2, top - 5, 2, 3, K); };
const mossa = (c, x, top, col, kant, tofs) => { const R = ramp5(col); klump(c, 'mo', x, top + 5, 10, 8, col, { n: 2.2, klipp: (u, v) => v < 0.1, farg: (u, v, a) => (Math.floor(a) % 3 === 0 && v > -0.75 ? R[3] : null) }); lada(c, x - 11, top + 4, 22, 5, kant, { rund: 1 }); for (let i = 0; i < 6; i++) rect(c, x - 8 + i * 3, top + 5, 1, 3, ramp5(kant)[3]); if (tofs) kula(c, x, top - 3, 3, 3, tofs, { matt: 1 }); };
const blomma = (c, x, y, col, mitt = '#f6d050') => { rect(c, x - 2, y - 3, 5, 7, K); rect(c, x - 3, y - 2, 7, 5, K); rect(c, x - 1, y - 2, 3, 5, col); rect(c, x - 2, y - 1, 5, 3, col); px(c, x, y, mitt); };
const flata = (c, x, y, col, rosett) => { for (let i = 0; i < 4; i++) kula(c, x, y + i * 4, 2.5, 2.5, col); kula(c, x, y + 15, 2, 1.6, rosett); };

// ---------- garderoben: kl kläder, bak hår bakom, har hår, hatt, ans ansiktet. (x, hy) är huvudets mitt, top hjässan ----------
const GARDEROB = {
  me: {
    kl: (c, x, y) => { krage(c, x, y, '#6ca8b0'); forklade(c, x, y, '#d8a468'); rect(c, x + 2, y - 9, 1, 4, '#d8483e'); rect(c, x - 2, y - 8, 1, 3, PAL.grey0); },
    har: (c, x, hy, L) => { poly(c, [[x - 2, hy - 9], [x + 1, hy - 14], [x + 3, hy - 9]], L.hair, K); harMask(c, 'me', x, hy, L.hair, (u) => -0.42 + Math.abs(u) ** 3 * 0.8 + Math.sin(u * 9) * 0.09); },
    hatt: (c, x, top) => { rect(c, x - 10, top + 4, 20, 2, '#5a3a28'); for (const s of [-4.5, 4.5]) { kula(c, x + s, top + 4, 3.6, 3, MASSG); ellipse(c, x + s, top + 4, 2.2, 1.7, '#8cd4e8'); px(c, x + s - 2, top + 3, VIT); } }, liten: ['goggles', '#8cd4e8'],
  },
  elsa: {
    bak: (c, x, hy, L) => kula(c, x, hy - 12, 5, 4.4, L.hair),
    kl: (c, x, y) => { rect(c, x - 1, y - 14, 2, 14, '#7a4ca8'); knappar(c, x - 1, y - 11, 3, 4, VIT); krage(c, x, y, VIT); kula(c, x, y - 15, 2, 2, '#e8687c'); },
    har: (c, x, hy, L) => harMask(c, 'elsa', x, hy, L.hair, (u) => -0.5 + Math.abs(u) ** 1.6 * 0.95, 1, 1),
    ans: (c, x, ey) => { glas(c, x, ey, '#a8603c'); }, liten: ['knut'],
  },
  otto: {
    barn: 1, kl: (c, x, y) => { rander(c, x, y, '#a8e4d8'); rect(c, x - 5, y - 18, 10, 2, '#a8e4d8'); },
    har: (c, x, hy, L) => harMask(c, 'otto', x, hy, L.hair, (u) => -0.3 + Math.abs(u) ** 4 * 0.45),
    hatt: (c, x, top) => { klump(c, 'keps', x, top + 5, 10, 7, '#d8483e', { n: 2.2, klipp: (u, v) => v < 0.05, farg: (u) => (Math.abs(u - 0.02) < 0.05 ? '#a03a32' : null) }); lada(c, x - 1, top + 3, 15, 4, '#c23e3a', { rund: 1 }); kula(c, x - 4, top + 1, 2, 2, '#f6d050'); },
    ans: (c, x, ey) => { for (const [a, b] of [[-7, 4], [-5, 5], [4, 5], [6, 4]]) px(c, x + a, ey + b, '#c87c4c'); }, liten: ['keps', '#d8483e'],
  },
  holm: {
    kl: (c, x, y) => { knappar(c, x - 1, y - 8, 2, 4); halsduk(c, x, y, '#e8a83c'); }, bak: (c, x, hy, L) => klump(c, 'bob', x, hy + 2, 11, 10, L.hair, { n: 2.6 }),
    har: (c, x, hy, L) => harMask(c, 'holm', x, hy, L.hair, (u) => -0.35 + Math.abs(u) ** 2 * 0.7 + u * 0.2),
    hatt: (c, x, top) => { klump(c, 'dam', x, top, 8, 5, '#8c5cb8', { n: 3 }); lada(c, x - 13, top + 3, 26, 4, '#8c5cb8', { rund: 1 }); rect(c, x - 7, top + 1, 14, 2, '#f4a8bc'); blomma(c, x + 6, top + 1, '#fff0f0'); },
    ans: (c, x, ey) => { rect(c, x - 10, ey + 5, 1, 2, GULD); rect(c, x + 9, ey + 5, 1, 2, GULD); }, liten: ['hatt', '#8c5cb8', '#f4a8bc'],
  },
  berg: {
    kl: (c, x, y) => { rect(c, x, y - 15, 1, 15, '#c8b08c'); for (const s of [-5, 3]) knappar(c, x + s, y - 10, 3, 4, '#d8b070'); halsduk(c, x, y, '#d8483e'); },
    har: (c, x, hy, L) => harMask(c, 'berg', x, hy, L.hair, (u) => -0.2 + Math.abs(u) ** 6 * 0.35),
    hatt: (c, x, top) => { klump(c, 'kock', x, top - 3, 11, 7, '#fffaf0', { n: 2, farg: (u, v, a) => (v > 0 && (Math.floor(a) + 40) % 5 === 0 ? '#dccdb4' : null) }); lada(c, x - 9, top + 1, 18, 6, '#fffaf0'); },
    ans: (c, x, ey, my, L) => mustasch(c, x, my, L.hair, 6), liten: ['kock', '#fffaf0'],
  },
  lina: {
    barn: 1, bak: (c, x, hy, L) => { flata(c, x - 11, hy + 2, L.hair, '#e8604c'); flata(c, x + 11, hy + 2, L.hair, '#e8604c'); },
    kl: (c, x, y) => { skjorta(c, x, y, VIT); hangslen(c, x, y, '#5a90dc'); }, har: (c, x, hy, L) => harMask(c, 'lina', x, hy, L.hair, (u) => -0.5 + Math.abs(u) * 0.75), ans: (c, x, ey) => glas(c, x, ey, '#c23e3a'), liten: ['flator'],
  },
  maja: {
    bak: (c, x, hy, L) => klump(c, 'langt', x, hy + 5, 12, 14, L.hair, { n: 2.8 }), kl: (c, x, y) => { forklade(c, x, y, '#fff0d0'); blomma(c, x, y - 7, '#e8604c'); },
    har: (c, x, hy, L) => harMask(c, 'maja', x, hy, L.hair, (u) => -0.4 + Math.abs(u) ** 2 * 0.6 - u * 0.35), hatt: (c, x, top) => { blomma(c, x + 8, top + 5, '#f08ca4'); blomma(c, x + 3, top + 1, '#fff4e0'); }, liten: ['blom', '#f08ca4'],
  },
  felix: {
    kl: (c, x, y) => { lada(c, x - 6, y - 20, 12, 4, '#8c5cb8', { rund: 1 }); forklade(c, x, y, '#f2e0b8'); rect(c, x - 2, y - 9, 4, 3, '#8a5426'); },
    har: (c, x, hy, L) => harMask(c, 'felix', x, hy, L.hair, (u) => -0.35 + Math.abs(u) ** 3 * 0.75 + Math.sin(u * 14) * 0.08), hatt: (c, x, top) => basker(c, x, top, '#c23e4a'),
    ans: (c, x, ey, my, L) => { rect(c, x - 1, my + 2, 2, 2, L.hair); rect(c, x - 4, my - 2, 8, 1, L.hair); }, liten: ['basker', '#c23e4a'],
  },
  ivar: {
    kl: (c, x, y) => { for (const s of [-7, 5]) rect(c, x + s, y - 16, 2, 16, '#8a5426'); }, har: () => {}, hatt: (c, x, top) => mossa(c, x, top, '#b8483c', '#d8685a', VIT),
    ans: (c, x, ey, my, L, hy) => { skagg(c, x, hy, L.hair, 10); mustasch(c, x, my, L.hair, 5); }, skagg: 1, liten: ['mossa', '#b8483c'],
  },
  nils: {
    kl: (c, x, y) => { krage(c, x, y, '#4e6e96'); slips(c, x, y, '#33323e'); for (let i = 0; i < 15; i++) rect(c, x - 10 + i, y - 16 + i, 3, 1, '#8a5426'); lada(c, x + 2, y - 7, 9, 7, '#b07040'); rect(c, x + 4, y - 5, 5, 3, VIT); },
    har: (c, x, hy, L) => harMask(c, 'nils', x, hy, L.hair, (u) => -0.25 + Math.abs(u) ** 4 * 0.5), hatt: (c, x, top) => kaptenhatt(c, x, top, '#4a74a4', '#34547c'), liten: ['skarm', '#4a74a4'],
  },
  svea: {
    bak: (c, x, hy, L) => klump(c, 'bob', x, hy + 2, 11, 9, L.hair, { n: 2.6 }),
    kl: (c, x, y) => { slag(c, x, y, '#364e78', VIT); for (const s of [-4, 3]) knappar(c, x + s, y - 6, 2, 3); for (const s of [-12, 7]) { rect(c, x + s, y - 14, 5, 2, GULD); rect(c, x + s, y - 12, 5, 1, '#a07c30'); } kula(c, x - 6, y - 8, 1.6, 1.6, '#e8604c'); },
    har: (c, x, hy, L) => harMask(c, 'svea', x, hy, L.hair, (u) => -0.25 + Math.abs(u) ** 2 * 0.6), hatt: (c, x, top) => kaptenhatt(c, x, top, '#fffaf0'), liten: ['skarm', '#fffaf0'],
  },
  greta: {
    bak: (c, x, hy, L) => klump(c, 'bob', x, hy + 3, 11, 9, L.hair, { n: 2.6 }), kl: (c, x, y) => { rect(c, x, y - 16, 1, 16, '#b88420'); for (const s of [-4, 2]) lada(c, x + s, y - 6, 3, 2, '#a46a3a'); halsduk(c, x, y, '#3a8c94'); },
    har: (c, x, hy, L) => harMask(c, 'greta', x, hy, L.hair, (u) => -0.3 + Math.abs(u) ** 2 * 0.7),
    hatt: (c, x, top) => { klump(c, 'syd', x, top + 4, 10, 8, '#f0c038', { n: 2.2, klipp: (u, v) => v < 0.1, farg: (u) => (Math.abs(u) < 0.05 || Math.abs(Math.abs(u) - 0.55) < 0.05 ? '#c89424' : null) }); lada(c, x - 13, top + 3, 26, 4, '#f0c038', { rund: 1 }); }, liten: ['hatt', '#f0c038', '#c89424'],
  },
  bo: {
    kl: (c, x, y) => { skjorta(c, x, y, VIT); rander(c, x, y, '#3a5a90'); poly(c, [[x - 11, y - 17], [x, y - 17], [x - 2, y - 8]], '#364e78', K); poly(c, [[x + 11, y - 17], [x, y - 17], [x + 2, y - 8]], '#364e78', K); rect(c, x - 2, y - 9, 4, 3, '#d8483e'); },
    har: (c, x, hy, L) => harMask(c, 'bo', x, hy, L.hair, (u) => -0.2 + Math.abs(u) ** 4 * 0.5), hatt: (c, x, top) => { klump(c, 'mat', x, top + 1, 8, 4, '#fffaf0', { n: 2.4, klipp: (u, v) => v < 0.2 }); lada(c, x - 9, top + 1, 18, 6, '#fffaf0', { rund: 1 }); rect(c, x - 8, top + 4, 16, 1, '#364e78'); },
    ans: (c, x, ey, my, L, hy) => skagg(c, x, hy, L.hair, 7), skagg: 1, liten: ['matros', '#fffaf0'],
  },
  ruth: {
    bak: (c, x, hy, L) => kula(c, x + 10, hy + 5, 4, 4, L.hair), kl: (c, x, y) => { slag(c, x, y, '#7a4ca8', VIT); slips(c, x, y, '#33323e'); knappar(c, x - 1, y - 5, 2, 3); lada(c, x - 9, y - 9, 5, 5, GULD); px(c, x - 7, y - 7, VIT); },
    har: (c, x, hy, L) => harMask(c, 'ruth', x, hy, L.hair, (u) => -0.25 + Math.abs(u) ** 2 * 0.6 + u * 0.2), hatt: (c, x, top) => kaptenhatt(c, x, top, '#6a4494', '#4a3070'), ans: (c, x, ey) => glas(c, x, ey, '#3e2c2c'), liten: ['skarm', '#6a4494'],
  },
  arvid: {
    kl: (c, x, y) => { skjorta(c, x, y, '#e8d4b0'); for (const s of [-10, 4]) lada(c, x + s, y - 17, 6, 17, '#9c6234'); knappar(c, x - 1, y - 11, 3, 4, '#a08060'); lada(c, x + 5, y - 10, 4, 4, '#7c4a2a'); rect(c, x + 6, y - 12, 1, 3, '#f6d050'); },
    har: (c, x, hy, L) => harMask(c, 'arvid', x, hy, L.hair, (u) => -0.15 + Math.abs(u) ** 5 * 0.4),
    hatt: (c, x, top) => { klump(c, 'platt', x, top + 3, 11, 5, '#8a7a5c', { n: 2.2, farg: (u, v, a, b) => ((Math.floor(a) + 30) % 4 === 0 || (Math.floor(b) + 30) % 4 === 0 ? '#76684e' : null) }); lada(c, x - 12, top + 5, 17, 4, '#6c5e46', { rund: 1 }); rect(c, x + 7, top + 8, 5, 1, '#f6d050'); }, ans: (c, x, ey, my, L) => mustasch(c, x, my, L.hair, 5), liten: ['basker', '#8a7a5c'],
  },
  edvin: {
    kl: (c, x, y) => { slag(c, x, y, '#364e78', VIT); slips(c, x, y, '#c23e3a'); for (const s of [-5, 4]) knappar(c, x + s, y - 6, 2, 3); for (let i = 0; i < 6; i++) px(c, x - 9 + i, y - 14 + i, GULD); },
    har: (c, x, hy, L) => harMask(c, 'edvin', x, hy, L.hair, (u) => -0.2 + Math.abs(u) ** 4 * 0.5), hatt: (c, x, top) => kaptenhatt(c, x, top, '#3c5684', '#c23e3a'), ans: (c, x, ey, my, L) => mustasch(c, x, my, L.hair, 6), liten: ['skarm', '#3c5684'],
  },
  alma: {
    kl: (c, x, y) => { skjorta(c, x, y, '#a8dcd4'); hangslen(c, x, y, '#e0584a', '#fff0c8'); for (const [a, b, f] of [[-4, -7, '#f6d050'], [3, -4, '#5cb4a8'], [-3, -2, '#a874d0']]) rect(c, x + a, y + b, 2, 1, f); },
    bak: (c, x, hy, L) => { for (const s of [-1, 1]) { kula(c, x + s * 12, hy - 4, 4, 4, L.hair); rect(c, x + s * 9 - 1, hy - 3, 2, 3, '#e8604c'); } }, har: (c, x, hy, L) => harMask(c, 'alma', x, hy, L.hair, (u) => -0.35 + Math.abs(u) ** 2 * 0.6 + Math.sin(u * 12) * 0.05), liten: ['tofsar'],
  },
  sixten: {
    kl: (c, x, y) => { skjorta(c, x, y, VIT); for (const s of [-10, 4]) lada(c, x + s, y - 17, 6, 17, '#6a4494'); knappar(c, x - 1, y - 9, 2, 4, '#a08060'); poly(c, [[x - 6, y - 18], [x, y - 15], [x - 6, y - 12]], '#d8483e', K); poly(c, [[x + 6, y - 18], [x, y - 15], [x + 6, y - 12]], '#d8483e', K); rect(c, x - 1, y - 16, 2, 2, '#a03a32'); },
    har: (c, x, hy, L) => harMask(c, 'sixten', x, hy, L.hair, (u) => -0.5 + Math.abs(u) ** 3 * 0.9 - u * 0.2, 1, 3), ans: (c, x, ey, my, L) => { glas(c, x, ey, '#2c2c38'); rect(c, x - 3, my - 2, 6, 1, L.hair); }, liten: ['har'],
  },
  iris: {
    bak: (c, x, hy, L) => { for (const [a, b, r] of [[-9, -3, 6], [9, -3, 6], [-6, -9, 6], [6, -9, 6], [0, -11, 6], [-10, 3, 5], [10, 3, 5]]) kula(c, x + a, hy + b, r, r, L.hair, { matt: 1 }); },
    kl: (c, x, y) => { halsduk(c, x, y, '#5a4a9c'); for (const [a, b] of [[-8, -9], [-3, -5], [-9, -3], [8, -8]]) { px(c, x + a, y + b, '#f6d050'); px(c, x + a + 1, y + b, '#fff0a0'); } },
    har: (c, x, hy, L) => harMask(c, 'iris', x, hy, L.hair, (u) => -0.45 + Math.abs(u) ** 2 * 0.6 + Math.sin(u * 13) * 0.08, 1, 3), ans: (c, x, ey) => { rect(c, x - 10, ey + 5, 1, 3, '#f6d050'); rect(c, x + 9, ey + 5, 1, 3, '#f6d050'); }, liten: ['burr'],
  },
};

// ---------- den stora ----------
function stort(c, x, y, L, G, o) {
  const barn = G.barn ? 1 : 0, hy = y - 26 + o.bob + barn, top = hy - 11, ey = hy - 1, my = hy + 5;
  const mork = bland(L.skin, '#a84a38', 0.26), R = ramp5(L.body);
  G.bak?.(c, x, hy, L);
  // bålen med sluttande axlar
  stampel(c, 'bal' + L.body, x - 15, y - 19, 30, 20, (i, j) => {
    const w = (jj) => (jj < 1 ? -1 : jj < 7 ? 5 + Math.sqrt((jj - 1) / 6) * 7.6 : 12.6 + (jj - 7) * 0.04), a = Math.abs(i - 15), h = w(j);
    if (a > h) return (a <= h + 1.1 && j > 1) || a <= w(j + 1) ? K : null; const s = (i - 15) / h; return s < -0.62 || (j < 4 && s < 0.2) ? R[1] : s > 0.55 ? R[3] : L.body;
  });
  rect(c, x - 4, y - 20, 8, 4, K); rect(c, x - 3, y - 20, 6, 4, mork);   // halsen
  G.kl(c, x, y, L);
  // armarna, med runda axlar
  ror(c, x + 12, y - 12, o.hold ? x + 16 : x + 13, o.hold ? y - 5 : y - 2, 5, 5, L.body, { matt: 1 }); kula(c, x + 11.5, y - 12.5, 2.5, 2.5, L.body, { matt: 1, kant: false });
  ror(c, x - 12, y - 12, x - 13, y - 2, 5, 5, L.body, { matt: 1 }); kula(c, x - 11.5, y - 12.5, 2.5, 2.5, L.body, { matt: 1, kant: false }); kula(c, x - 13, y - 1, 2.6, 2.4, L.skin, { matt: 1 });
  kula(c, o.hold ? x + 17 : x + 13, o.hold ? y - 5 : y - 1, 2.8, 2.6, L.skin, { matt: 1 });
  // öron och huvud
  for (const s of [-1, 1]) kula(c, x + s * 9, hy + 1, 2, 2.6, L.skin, { matt: 1 });
  klump(c, 'hu', x, hy, 9, 9, L.skin, { n: 2.7, haka: 0.16, hud: 1 });
  const rod = bland(L.skin, '#e8525a', 0.42);
  rect(c, x - 8, hy + 2, 3, 2, rod); rect(c, x + 5, hy + 2, 3, 2, rod);
  rect(c, x - 1, hy + 1, 2, 2, mork); px(c, x - 1, hy + 1, bland(L.skin, '#fff6e0', 0.35));   // näsan
  G.har(c, x, hy, L);
  // ögonen med glimt, och brynen som visar humöret
  const bryn = bland(ramp5(L.hair)[4], '#3a2420', 0.35);
  for (const s of [-5, 3]) {
    if (o.blink) rect(c, x + s, ey + 1, 2, 1, K);
    else if (o.mood === 'glad') { rect(c, x + s, ey, 2, 1, K); px(c, x + s - 1, ey + 1, K); px(c, x + s + 2, ey + 1, K); }
    else { rect(c, x + s, ey - 1, 2, 4, '#2c2028'); px(c, x + s, ey - 1, '#ffffff'); px(c, x + s + 1, ey + 2, '#6a4c50'); }
    const v = s < 0 ? -1 : 0;
    if (o.mood === 'ledsen') { rect(c, x + s, ey - 3, 2, 1, bryn); px(c, s < 0 ? x + s - 1 : x + s + 2, ey - 2, bryn); } else rect(c, x + s + v, ey - 3, 3, 1, bryn);
  }
  G.ans?.(c, x, ey, my, L, hy);
  if (o.mood === 'glad') { rect(c, x - 3, my, 6, 1, '#6a2a2c'); rect(c, x - 2, my + 1, 4, 1, '#d8505a'); } else if (o.mood === 'ledsen') { rect(c, x - 2, my, 4, 1, '#7a3434'); px(c, x - 3, my + 1, '#7a3434'); px(c, x + 2, my + 1, '#7a3434'); } else { rect(c, x - 2, my, 4, 1, '#7a3434'); px(c, x + 2, my - 1, mork); }
  G.hatt?.(c, x, top, L);
}

// ---------- den lilla ----------
function litet(c, x, y, L, G, o) {
  const hy = y - 15 + o.bob, R = ramp5(L.body), [h, a, b] = G.liten;
  if (h === 'flator') for (const s of [-6, 5]) { rect(c, x + s - 1, hy, 3, 8, K); rect(c, x + s, hy, 1, 7, L.hair); }
  if (h === 'tofsar') for (const s of [-7, 7]) kula(c, x + s, hy - 3, 2, 2, L.hair);
  if (h === 'burr') for (const [p, q] of [[-5, -2], [5, -2], [-3, -6], [3, -6], [0, -7]]) kula(c, x + p, hy + q, 3, 3, L.hair, { matt: 1 });
  if (h === 'knut') kula(c, x, hy - 7, 3, 2.4, L.hair);
  // benen, bålen och armarna
  rect(c, x - 4, y - 3, 3, 3, K); rect(c, x + 1, y - 3, 3, 3, K); rect(c, x - 3, y - 3, 1, 2, L.dark); rect(c, x + 2, y - 3, 1, 2, L.dark);
  rect(c, x - 7, y - 10, 3, 6, K); rect(c, x + 4, y - 10, 3, 6, K); rect(c, x - 6, y - 9, 1, 3, R[1]); rect(c, x + 5, y - 9, 1, 3, R[3]); px(c, x - 6, y - 6, L.skin); px(c, x + 5, y - 6, L.skin);
  rect(c, x - 5, y - 11, 10, 9, K); rect(c, x - 4, y - 10, 8, 7, L.body); rect(c, x - 4, y - 10, 2, 7, R[1]); rect(c, x + 3, y - 10, 1, 7, R[3]); rect(c, x - 1, y - 10, 2, 7, bland(L.body, VIT, 0.5));
  // huvudet
  klump(c, 'lh', x, hy, 5, 5, L.skin, { n: 2.6, hud: 1 }); px(c, x - 4, hy + 1, bland(L.skin, '#e8525a', 0.45)); px(c, x + 3, hy + 1, bland(L.skin, '#e8525a', 0.45));
  klump(c, 'lhar', x, hy, 6, 6, L.hair, { n: 2.4, klipp: (u, v) => v < -0.35 + Math.abs(u) ** 3 * 0.75 });
  for (const s of [-3, 2]) { if (o.blink || o.mood === 'glad') rect(c, x + s, hy + (o.blink ? 1 : 0), 1, 1, K); else rect(c, x + s, hy - 1, 1, 2, K); }
  rect(c, x - 1, hy + 3, 2, 1, '#8a3c3c');
  if (G.skagg) klump(c, 'lsk', x, hy + 3, 5, 3, L.hair, { n: 2.2, klipp: (u, v) => v > -0.2 });
  const t = hy - 6;
  if (h === 'keps') { klump(c, 'l1', x, t + 2, 6, 4, a, { klipp: (u, v) => v < 0.25 }); rect(c, x, t + 2, 8, 2, K); rect(c, x + 1, t + 2, 6, 1, ramp5(a)[3]); }
  if (h === 'hatt') { lada(c, x - 4, t - 3, 8, 5, a); rect(c, x - 3, t, 6, 1, b); lada(c, x - 7, t + 1, 14, 3, a, { rund: 1 }); }
  if (h === 'kock') { klump(c, 'l2', x, t - 2, 6, 4, a); lada(c, x - 5, t, 10, 4, a); }
  if (h === 'basker') klump(c, 'l3', x - 1, t + 1, 7, 3, a);
  if (h === 'mossa') { klump(c, 'l4', x, t + 2, 6, 5, a, { klipp: (u, v) => v < 0.3 }); rect(c, x - 5, t + 2, 10, 1, ramp5(a)[1]); kula(c, x, t - 3, 1.5, 1.5, VIT); }
  if (h === 'skarm') { klump(c, 'l5', x, t, 6, 3, a, { n: 3 }); rect(c, x - 6, t + 2, 12, 2, K); px(c, x - 1, t + 1, GULD); px(c, x, t + 1, GULD); }
  if (h === 'matros') { lada(c, x - 5, t, 10, 4, a); rect(c, x - 4, t + 2, 8, 1, '#364e78'); }
  if (h === 'goggles') { rect(c, x - 5, t + 3, 10, 1, '#5a3a28'); rect(c, x - 4, t + 2, 3, 2, a); rect(c, x + 1, t + 2, 3, 2, a); }
  if (h === 'blom') { rect(c, x + 2, t + 1, 3, 3, a); px(c, x + 3, t + 2, '#f6d050'); }
}

// en liten silhuett med en ledtråd om saken (morgondagens kö)
export function silhouette(c, x, y, id = 'elsa') {
  const L = PEOPLE[id]?.look || ME, G = GARDEROB[id] || GARDEROB.me; ellipse(c, x, y, 6, 1.5, SHADOW);
  sprite(c, x, y, 26, 36, 13, 33, (g, ax, ay) => { litet(g, ax, ay, L, G, { bob: 0, blink: 1, mood: 'hm' }); g.save(); g.globalCompositeOperation = 'source-atop'; rect(g, 0, 0, 26, 36, '#3e5a7c'); g.restore(); }, 'sil' + id);
}
