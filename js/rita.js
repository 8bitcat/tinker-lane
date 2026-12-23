// Ritverktyget för omritningen (2026-12-23): former med volym i hela bildpunkter. Ljuset kommer uppifrån vänster, varje
// färg får en ramp med fem toner (ljust drar åt gult, skugga åt rödlila) och ytorna är platta fält utan brus.
// Allt förstår c.__z (bänkens förstoring): koordinaterna är sakens, men varje bildpunkt är lika stor som i resten av spelet.
import { PAL, rect } from './gfx.js';

const K = PAL.ink0;
const tal = (h) => parseInt(h.slice(1), 16);
const hex = (r, g, b) => '#' + ((1 << 24) | (Math.max(0, Math.min(255, Math.round(r))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(b)))).toString(16).slice(1);
export const bland = (a, b, f) => { const p = tal(a), q = tal(b), m = (s) => ((p >> s) & 255) + (((q >> s) & 255) - ((p >> s) & 255)) * f; return hex(m(16), m(8), m(0)); };
const ramper = new Map();
// [glans, ljus, bas, skugga, mörk]
export function ramp5(col) {
  let r = ramper.get(col);
  if (!r) { r = [bland(col, '#fffbe0', 0.62), bland(col, '#fff0b8', 0.3), col, bland(col, '#4a1e34', 0.3), bland(col, '#2e1428', 0.55)]; ramper.set(col, r); }
  return r;
}
const RGBA = new Map();
const rgba = (h) => { let v = RGBA.get(h); if (v == null) { const n = tal(h); v = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; RGBA.set(h, v); } return v; };

// ---------- stämpeln: en form räknas ut en gång per storlek och färg och läggs sedan ut ----------
let cache = new Map();
export function stampel(c, key, x, y, w, h, fn) {
  const z = c.__z || 1, X = Math.round(x * z), Y = Math.round(y * z), W = Math.max(1, Math.round(w * z)), H = Math.max(1, Math.round(h * z));
  const id = key + '|' + W + ',' + H;
  let k = cache.get(id);
  if (!k) {
    if (cache.size > 900) cache = new Map();
    k = document.createElement('canvas'); k.width = W; k.height = H;
    const g = k.getContext('2d'), im = g.createImageData(W, H), d = new Uint32Array(im.data.buffer);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = fn(i + 0.5, j + 0.5, W, H, z); if (v) d[j * W + i] = rgba(v); }
    g.putImageData(im, 0, 0); cache.set(id, k);
  }
  c.drawImage(k, X, Y);
}
const LX = -0.52, LY = -0.62, LZ = 0.59;
const ton = (d) => (d > 0.93 ? 0 : d > 0.7 ? 1 : d > 0.32 ? 2 : d > 0.02 ? 3 : 4);
// matta material har ingen glans, metall har en hård glans och ett mörkt band
const tonM = (d) => (d > 0.8 ? 1 : d > 0.36 ? 2 : d > 0 ? 3 : 4);

// ett klot eller en ellipsoid med kontur. o: { matt, kant: false, metall }
export function kula(c, cx, cy, rx, ry, col, o = {}) {
  const R = ramp5(col), kant = o.kant === false ? 0 : 1, z = c.__z || 1, p = kant / z;
  stampel(c, `k${col}${o.matt ? 'm' : ''}${o.metall ? 'x' : ''}${kant}`, cx - rx - p, cy - ry - p, (rx + p) * 2, (ry + p) * 2, (i, j, W, H) => {
    const ax = W / 2, ay = H / 2, nx = (i - ax) / (ax - kant), ny = (j - ay) / (ay - kant), q = nx * nx + ny * ny;
    if (q > 1) { const ex = (i - ax) / ax, ey = (j - ay) / ay; return kant && ex * ex + ey * ey <= 1 ? K : null; }
    const nz = Math.sqrt(1 - q), d = nx * LX + ny * LY + nz * LZ;
    if (o.metall && d > 0.12 && d < 0.3) return R[4];
    if (d < 0.05 && q > 0.8) return R[3];   // återskenet längs skuggkanten
    return R[o.matt ? tonM(d) : ton(d)];
  });
}
// en ring med rundad profil (urens ramar, däck). r1 yttre, r2 inre radie
export function ring(c, cx, cy, r1, r2, col, o = {}) {
  const R = ramp5(col), z = c.__z || 1, p = 1 / z;
  stampel(c, `r${col}${(r2 / r1).toFixed(3)}${o.platt ? 'p' : ''}`, cx - r1 - p, cy - r1 - p, (r1 + p) * 2, (r1 + p) * 2, (i, j, W) => {
    const a = W / 2, x = i - a, y = j - a, r = Math.hypot(x, y), ut = a - 1, inn = ut * r2 / r1;
    if (r > a || r < inn - 1) return null;
    if (r > ut || r < inn) return K;
    const s = o.platt ? 0.55 : ((r - inn) / Math.max(1, ut - inn)) * 2 - 1, d = (x / r) * s * LX + (y / r) * s * LY + Math.sqrt(Math.max(0, 1 - s * s)) * LZ;
    return R[d > 0.86 ? 0 : d > 0.66 ? 1 : d > 0.36 ? 2 : d > 0.06 ? 3 : 4];
  });
}
// en cylinder: liggande (skuggan över höjden) eller stående (över bredden)
export function cyl(c, x, y, w, h, col, o = {}) {
  const R = ramp5(col), lig = !!o.liggande;
  stampel(c, `c${col}${lig ? 1 : 0}${o.metall ? 'x' : ''}`, x, y, w, h, (i, j, W, H) => {
    if (i < 1 || j < 1 || i > W - 1 || j > H - 1) return (i < 1 || i > W - 1) && (j < 1 || j > H - 1) ? null : K;
    const s = lig ? (j - 1) / (H - 2) : (i - 1) / (W - 2);
    if (o.metall && s > 0.4 && s < 0.5) return R[3];
    return R[s < 0.1 ? 2 : s < 0.22 ? 1 : s < 0.32 ? 0 : s < 0.42 ? 1 : s < 0.66 ? 2 : s < 0.88 ? 3 : 4];
  });
}
// en låda med avfasad kant. o: { tra: ådring, inre: nedsänkt fält (ljuset vänds), hog: tjock kant }
export function lada(c, x, y, w, h, col, o = {}) {
  const R = ramp5(col), sd = o.fro | 0;
  stampel(c, `l${col}${o.tra ? 't' + sd : ''}${o.inre ? 'i' : ''}${o.hog ? 'h' : ''}${o.rund ? 'r' : ''}`, x, y, w, h, (i, j, W, H) => {
    i = Math.floor(i); j = Math.floor(j); const hi = i === 0 || i === W - 1, hj = j === 0 || j === H - 1;
    if (hi && hj) return o.inre ? K : null;
    if (hi || hj) return K;
    const ra = o.rund ? 1 : 0; if (ra && (i === 1 || i === W - 2) && (j === 1 || j === H - 2)) return K;
    const t = o.hog ? 2 : 1;
    if (o.inre) { if (j <= t) return R[4]; if (i <= t) return R[3]; if (j === H - 2) return R[1]; } else {
      if (j <= t) return j === 1 ? R[0] : R[1]; if (i <= t) return R[1];
      if (j >= H - 1 - t - 1) return j === H - 2 ? R[4] : R[3]; if (i >= W - 1 - t) return R[3];
    }
    if (o.tra) { const rad = Math.floor(j / 3), v = Math.sin((rad + sd * 7) * 12.9898) * 43758.5453, f = v - Math.floor(v), l = 6 + Math.floor(f * 14), p = (i + Math.floor(f * 97)) % (l + 9); if (j % 3 === 1 && p < l) return f > 0.62 ? R[1] : R[3]; }
    return R[2];
  });
}
// polygon i platt färg med hårda kanter (tak, trattar, blad). Punkterna i sakens koordinater
export function poly(c, pts, col, kant = null) {
  const z = c.__z || 1, P = pts.map(([x, y]) => [x * z, y * z]);
  const y0 = Math.floor(Math.min(...P.map((q) => q[1]))), y1 = Math.ceil(Math.max(...P.map((q) => q[1])));
  const rader = [];
  for (let y = y0; y < y1; y++) {
    const xs = []; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], m = y + 0.5; if ((ay <= m && by > m) || (by <= m && ay > m)) xs.push(ax + (m - ay) / (by - ay) * (bx - ax)); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) rader.push([a, y, b - a]); }
  }
  if (kant) { c.fillStyle = kant; for (const [a, y, w] of rader) c.fillRect(a - 1, y - 1, w + 2, 3); }
  c.fillStyle = col; for (const [a, y, w] of rader) c.fillRect(a, y, w, 1);
}
// ett rör mellan två punkter, bredd w0 → w1, med rundad skuggning tvärs över
export function ror(c, x0, y0, x1, y1, w0, w1, col, o = {}) {
  const R = ramp5(col), z = c.__z || 1, m = Math.max(w0, w1) / 2 + 2 / z, bx = Math.min(x0, x1) - m, by = Math.min(y0, y1) - m, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  // tvärriktningen räknas så att den ljusa sidan alltid är den övre vänstra
  const sx = -dy / L, sy = dx / L, vand = sx * LX + sy * LY > 0 ? 1 : -1;
  stampel(c, `t${col}${dx.toFixed(1)},${dy.toFixed(1)},${w0},${w1}${o.matt ? 'm' : ''}`, bx, by, Math.abs(dx) + m * 2, Math.abs(dy) + m * 2, (i, j) => {
    const px = i / z + bx - x0, py = j / z + by - y0, s = (px * dx + py * dy) / L, t = (px * sx + py * sy) * vand, half = (w0 + (w1 - w0) * Math.max(0, Math.min(1, s / L))) / 2;
    if (s < -1 / z || s > L + 1 / z || Math.abs(t) > half + 1 / z) return null;
    if (s < 0 || s > L || Math.abs(t) > half) return K;
    const q = (1 - t / half) / 2;
    return R[q < 0.12 ? 1 : q < 0.3 ? (o.matt ? 1 : 0) : q < 0.42 ? 1 : q < 0.66 ? 2 : q < 0.87 ? 3 : 4];
  });
}
// ett kugghjul med rundad skiva, ekrar och nav. saknad = kuggen som är borta
export function kugge(c, x, y, r, col, n = 10, rot = 0, saknad = -1) {
  const R = ramp5(col), z = c.__z || 1, u = r + 3, st = Math.round((((rot % (Math.PI * 2 / n)) + Math.PI * 2 / n) % (Math.PI * 2 / n)) * 24) / 24;
  stampel(c, `g${col}${r},${n},${st},${saknad}`, x - u, y - u, u * 2, u * 2, (i, j) => {
    const px = i / z - u, py = j / z - u, q = Math.hypot(px, py), a = Math.atan2(py, px) - st, steg = Math.PI * 2 / n, nr = ((Math.round(a / steg) % n) + n) % n, d = Math.abs(a - Math.round(a / steg) * steg) * q;
    const tand = nr !== saknad && d < r * 0.22 + 0.5, ut = r + (tand ? 2 : 0), e = 1 / z;
    if (q > ut + e || (q > r + e && d > r * 0.22 + 0.5 + e)) return null;
    if (q > ut || (q > r && !tand)) return K;
    if (q < r * 0.2) return K; if (q < r * 0.36) return R[px + py < 0 ? 0 : 3];
    if (r > 4.5 && q > r * 0.45 && q < r * 0.72) { const b = Math.abs(Math.sin((Math.atan2(py, px) - st) * 2)); if (b > 0.42) return R[4]; }
    const l = (px * LX + py * LY) / (q || 1);
    return q > r * 0.82 ? R[l > 0.45 ? 0 : l > -0.2 ? 2 : 3] : R[l > 0.3 ? 1 : 2];
  });
}
// spiralfjäder: varv med ljus framsida och mörk baksida
export function spiral(c, x, y, w, h, n, col, bojd = 0) {
  const R = ramp5(col), z = c.__z || 1, u = w / 2 + 3;
  stampel(c, `s${col}${w},${h},${n},${bojd}`, x - u - 3, y - h / 2 - 2, u * 2 + 6, h + 4, (i, j, W, H) => {
    const py = j / z - 2, px = i / z - u - 3 - bojd * Math.sin(py / h * 3.1), e = 1 / z;
    for (let k = 0; k < n; k++) { const m = (k + 0.5) * h / n, lut = px / w * (h / n) * 0.55, d = Math.abs(py - m - lut); if (Math.abs(px) <= w / 2 && d < h / n * 0.3) return R[px < -w * 0.2 ? 0 : px < w * 0.2 ? 1 : 3]; if (Math.abs(px) <= w / 2 + e && d < h / n * 0.3 + e) return K; }
    if (Math.abs(px) < w * 0.32 && py > h / n * 0.4 && py < h - h / n * 0.4) return R[4];
    return null;
  });
}
// en rad tecken → bildpunkter (ikoner). P: tecken → färg
export function tecken(c, x, y, rader, P) {
  for (let j = 0; j < rader.length; j++) { const r = rader[j]; let i = 0; while (i < r.length) { const ch = r[i]; let n = 1; while (i + n < r.length && r[i + n] === ch) n++; if (P[ch]) rect(c, x + i, y + j, n, 1, P[ch]); i += n; } }
}
// en svarvad form (vas, kopp, klocka, snurra): halva bredden är en funktion av höjden v 0..1.
// o: { matt, band: (v, s) → färg eller null, vrid: del av cachenyckeln när bandet rör sig }
export function svarv(c, namn, cx, y, h, half, col, o = {}) {
  let m = 0; for (let i = 0; i <= 24; i++) m = Math.max(m, half(i / 24)); m += 2;
  stampel(c, `v${namn}${col}${o.vrid ?? ''}`, cx - m, y - 1, m * 2, h + 2, (i, j, W, H, z) => {
    const px = i / z - m, v = (j / z - 1) / h, e = 1 / z, hw = v >= 0 && v <= 1 ? half(v) : -1;
    if (Math.abs(px) > hw) { const g = Math.max(v >= 0 && v <= 1 ? hw + e : -1, v + e / h >= 0 && v < 0 ? half(0) : -1, v - e / h <= 1 && v > 1 ? half(1) : -1, half(Math.max(0, Math.min(1, v - e / h))), half(Math.max(0, Math.min(1, v + e / h)))); return Math.abs(px) <= g && v > -2 * e / h && v < 1 + 2 * e / h ? K : null; }
    const s = px / hw, k = (half(Math.min(1, v + 0.04)) - half(Math.max(0, v - 0.04))) / (h * 0.08), nz = Math.sqrt(Math.max(0, 1 - s * s));
    const d = s * LX * 0.95 + nz * 0.66 + k * -0.14 + 0.02;
    const R = ramp5(o.band?.(v, s) || col);
    return R[o.matt ? tonM(d) : d > 0.86 ? 0 : d > 0.66 ? 1 : d > 0.3 ? 2 : d > 0.02 ? 3 : 4];
  });
}
// en rund fördjupning: mörk uppe till vänster där kanten skuggar
export function grop(c, cx, cy, rx, ry, col) {
  const R = ramp5(col);
  stampel(c, `q${col}`, cx - rx, cy - ry, rx * 2, ry * 2, (i, j, W, H) => { const x = (i - W / 2) / (W / 2), y = (j - H / 2) / (H / 2), q = Math.hypot(x, y); if (q > 1) return null; const d = Math.hypot(x - 0.14, y - 0.17); return d > 0.9 ? R[4] : d > 0.78 ? R[3] : R[2]; });
}
// en cirkelbåge med tjocklek b mellan vinklarna a0 och a1
export function bage(c, cx, cy, r, b, a0, a1, col) {
  const R = ramp5(col), u = r + b / 2 + 2;
  stampel(c, `b${col}${r},${b},${a0.toFixed(2)},${a1.toFixed(2)}`, cx - u, cy - u, u * 2, u * 2, (i, j, W, H, z) => {
    const x = i / z - u, y = j / z - u, q = Math.hypot(x, y), e = 1 / z, d = Math.abs(q - r); let a = Math.atan2(y, x); while (a < a0 - 0.2) a += Math.PI * 2;
    if (d > b / 2 + e || a > a1 + e / r || a < a0 - e / r) return null; if (d > b / 2 || a > a1 || a < a0) return K;
    const l = ((q - r) / (b / 2)) * ((x * LX + y * LY) / q); return R[l > 0.35 ? 0 : l > -0.1 ? 2 : 3];
  });
}
