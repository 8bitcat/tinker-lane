// Lagningen: handgreppen på arbetsbänken. startRepair(kund) lägger saken på bänken; drawRepair(c, box, dt) ritar
// saken, tar emot fingret och flyttar fram genom stegen. Allt sker med pekskärmen: rita cirklar (skruva), dra (lock,
// delar, porslinsbitar, trådar), håll (olja), gnugga (putsa), följ en linje (sy, guldfog), knacka och skjut (stämma).
import { PAL, V, rect, px, disc, ball, line, glow, dither, ellipse, rnd, selout, sprite } from './gfx.js';
import { text, wrap, textW, LINE } from './font.js';
import { pointer as P0 } from './ui.js';
// fingret i bänkens egna (uppförstorade) koordinater medan lagningen ritas
let P = P0;
import { L } from './i18n.js';
import { play } from './sound.js';
import { ITEMS, PARTS, shardImages, dirtSpots } from './items.js';

const SAY = {
  skruv: ['Unscrew: draw circles around each screw', 'Skruva loss: rita cirklar runt varje skruv'],
  lossa: ['Lift off the cover: drag it aside', 'Lyft av locket: dra det åt sidan'],
  ta_ur: ['Pull out the broken part: drag it into the box', 'Ta ur den trasiga delen: dra den till lådan'],
  satt_i: ['Fit the new part: drag it from the tray', 'Sätt i den nya delen: dra den från brickan'],
  olja: ['Oil it: hold your finger on each drop', 'Olja: håll fingret på varje droppe'],
  putsa: ['Polish: rub away the dust', 'Putsa: gnugga bort dammet'],
  borste: ['Brush: rub the fur clean', 'Borsta: gnugga pälsen ren'],
  sy: ['Sew: trace the stitches with your finger', 'Sy: följ stygnen med fingret'],
  guld: ['Gold seam: trace the crack', 'Guldfog: följ sprickan med fingret'],
  pussla: ['Fit the pieces back: drag each into place', 'Pussla ihop: dra bitarna på plats'],
  loda: ['Solder: drag each wire to its contact', 'Löd: dra varje tråd till sin kontakt'],
  knacka: ['Tap out the dents', 'Knacka ut bucklorna'],
  stam: ['Tune it: slide until it sounds right', 'Stäm: skjut tills det låter rätt'],
};
// vilket verktyg handgreppet använder (visas i verktygsraden och vid fingret)
export const STEP_TOOL = { skruv: 'mejsel', lossa: 'tang', ta_ur: 'tang', satt_i: 'tang', olja: 'olja', putsa: 'duk', sy: 'symaskin', guld: 'guldlim', pussla: 'guldlim', loda: 'lodkolv', knacka: 'hammare', stam: 'stamgaffel' };
const INNER = new Set(['ta_ur', 'satt_i', 'olja', 'loda']);

let R = null;
export const repair = () => R;
// verktyget för ett steg: nallens arm sätts på med tången, porslinet med guldlim
export const stepTool = (s) => (s && s.t === 'pussla' && R && !R.it?.porcelain ? 'tang' : STEP_TOOL[s?.t]);
export function clearRepair() { R = null; }
// för proven: hoppa över steget som pågår
// för proven: fingerdraget som klarar nästa bit av steget, i bänkens koordinater ({ pts, hold } eller { taps })
export function _plan() {
  const s = stepNow(); if (!s || !R.view) return null;
  const ox = Math.round((R.view.w - 96) / 2), oy = 6, A = (x, y) => [ox + x, oy + y];
  const circle = (x, y, r, turns) => { const p = []; for (let a = 0; a <= Math.PI * 2 * turns; a += 0.3) p.push(A(x + Math.cos(a) * r, y + Math.sin(a) * r)); return p; };
  switch (s.t) {
    case 'skruv': { const q = s.screws.find((z) => !z.out); return q && { pts: circle(q.x, q.y, 7, 2.2) }; }
    case 'lossa': { const [gx, gy, gw, gh] = R.it.grab || [20, 20, 56, 56]; const c = A(gx + gw / 2, gy + gh / 2); return { pts: [c, [c[0] + 20, c[1]], [c[0] + 45, c[1] + 5]] }; }
    case 'ta_ur': return { pts: [A(...s.at), [R.bin.x + 20, R.bin.y + 15]] };
    case 'satt_i': return { pts: [[R.tray.x + 20, R.tray.y + 15], A(...s.at)] };
    case 'olja': { const d = s.drops.find((z) => !z.done); return d && { pts: [A(d.x, d.y)], hold: 900 }; }
    case 'putsa': { const d = s.spots.find((z) => z.hp > 0); if (!d) return null; const p = []; for (let i = 0; i < 16; i++) p.push(A(d.x + (i % 2 ? d.r : -d.r), d.y + ((i >> 1) % 2 ? 2 : -2))); return { pts: p }; }
    case 'sy': case 'guld': return { pts: s.dots.slice(s.k).map((d) => A(d.x, d.y)) };
    case 'pussla': { const p = s.pieces.find((z) => !z.placed); if (!p) return null; return { pts: [A(...pieceCenter(p)), A(...pieceCenter({ ...p, x: 0, y: 0 }))] }; }
    case 'loda': { const w = s.wires.find((z) => !z.done); return w ? { pts: [A(w.ex, w.ey), A(...w.to)] } : { pts: [], hold: 600 }; }
    case 'knacka': { const d = s.dents.find((z) => z.taps < 3); return d && { taps: [A(d.x, d.y)] }; }
    case 'stam': { const tw = R.view.w - 48, x0 = 24 + s.v * tw; return { pts: [[x0, oy + 102], [24 + s.tz * tw, oy + 102]], hold: 1100 }; }
  }
  return null;
}
// Stjärnor per lagning (rapportens s4): snabbt och utan långa tvekanden ger tre. Tiden räknas mot stegen:
// 4 s per handgrepp och 3 s extra. Första lagningen (med handen som visar) ger alltid tre.
export function starsOf(r) {
  if (r.first) return 3;
  const par = 3 + 4 * r.steps.length, slow = r.slow | 0;
  if (r.t <= par && slow === 0) return 3;
  if (r.t <= par * 2 && slow <= 1) return 2;
  return 1;
}
export function _skip() {
  const s = stepNow(); if (!s) return;
  if (s.t === 'lossa') R.st.open = true;
  if (s.t === 'ta_ur') R.st.parts[s.at.join(',')].state = 'out';
  if (s.t === 'satt_i') R.st.parts[s.at.join(',')] = { name: s.part, state: 'in' };
  for (const q of s.screws || []) q.out = true;
  for (const q of s.drops || []) q.done = true;
  for (const q of s.spots || []) q.hp = 0;
  for (const q of s.pieces || []) { q.x = 0; q.y = 0; q.placed = true; }
  for (const q of s.wires || []) { q.ex = q.to[0]; q.ey = q.to[1]; q.done = true; }
  for (const q of s.dents || []) q.taps = 3;
  if (s.dots) s.k = s.dots.length;
  next();
}

export function startRepair(cust, opts = {}) {
  const it = ITEMS[cust.item];
  // allra första lagningen är kortare: en skruv, en oljedroppe och två dammfläckar, så att första betalningen kommer snabbt
  const kort = (s) => (!opts.first ? s : s.pts ? { ...s, pts: s.pts.slice(0, 1) } : s.t === 'putsa' ? { ...s, n: 2 } : s);
  const seed = (cust.p || 'x').length * 13 + (cust.v | 0) * 7 + (cust.item.length);
  const steps = it.steps.map(kort).map((s, i) => {
    const r = { ...s, i, prog: 0 };
    if (s.t === 'skruv') r.screws = s.pts.map(([x, y]) => ({ x, y, ang: 0, acc: 0, out: false, fly: 0 }));
    if (s.t === 'olja') r.drops = s.pts.map(([x, y]) => ({ x, y, hold: 0, done: false }));
    if (s.t === 'putsa') r.spots = dirtSpots(s.area, s.n || 4, seed + i);
    if (s.t === 'sy' || s.t === 'guld') r.dots = resample(s.path, 5), r.k = 0;
    if (s.t === 'pussla') r.pieces = it.shards.map((sh) => ({ ...sh, x: sh.from[0], y: sh.from[1], placed: false }));
    if (s.t === 'loda') r.wires = s.wires.map((w) => ({ ...w, ex: w.from[0], ey: w.from[1], done: false, t: 0 }));
    if (s.t === 'knacka') r.dents = s.pts.map(([x, y]) => ({ x, y, taps: 0 }));
    if (s.t === 'stam') { r.v = 0.08 + rnd(seed) * 0.15; r.tz = 0.55 + rnd(seed + 3) * 0.3; r.inz = 0; }
    return r;
  });
  const lossa = steps.findIndex((s) => s.t === 'lossa');
  let closeAfter = -1;
  if (lossa >= 0) for (let k = lossa + 1; k < steps.length; k++) if (INNER.has(steps[k].t)) closeAfter = k;
  R = { cust, it, id: cust.item, steps, i: 0, st: { fixed: false, open: false, parts: {} }, cover: { dx: 0, dy: 0, drag: false, fly: 0 }, drag: null, idle: 0, t: 0, done: false, doneT: 0, lossa, closeAfter, auto: !!opts.autoPolish, first: !!opts.first, pressN: P.pressN, fx: [] };
  for (const s of steps) if (s.t === 'ta_ur') R.st.parts[s.at.join(',')] = { name: s.part, state: 'in' };
  return R;
}
function resample(path, step) {
  const out = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, y0] = path[i], [x1, y1] = path[i + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / step));
    for (let k = 0; k < n; k++) out.push({ x: x0 + (x1 - x0) * k / n, y: y0 + (y1 - y0) * k / n });
  }
  const [lx, ly] = path[path.length - 1]; out.push({ x: lx, y: ly });
  return out;
}

export function progress() {
  if (!R) return 0;
  if (R.done) return 1;
  const s = R.steps[R.i];
  return Math.min(1, (R.i + (s ? stepFrac(s) : 0)) / R.steps.length);
}
function stepFrac(s) {
  switch (s.t) {
    case 'skruv': return s.screws.filter((q) => q.out).length / s.screws.length;
    case 'olja': return s.drops.filter((q) => q.done).length / s.drops.length;
    case 'putsa': return 1 - s.spots.reduce((a, q) => a + Math.max(0, q.hp), 0) / s.spots.length;
    case 'sy': case 'guld': return s.k / s.dots.length;
    case 'pussla': return s.pieces.filter((q) => q.placed).length / s.pieces.length;
    case 'loda': return s.wires.filter((q) => q.done).length / s.wires.length;
    case 'knacka': return s.dents.reduce((a, q) => a + Math.min(3, q.taps), 0) / (3 * s.dents.length);
    case 'stam': return Math.min(1, s.inz / 0.8);
    default: return 0;
  }
}
export const stepNow = () => (R && !R.done ? R.steps[R.i] : null);
export const stepLabel = () => { const s = stepNow(); return s ? L(s.t === 'putsa' && s.borste ? SAY.borste : SAY[s.t]) : ''; };

function next() {
  const s = R.steps[R.i];
  s.prog = 1;
  R.i++; R.idle = 0;
  if (R.lossa >= 0 && R.i - 1 === R.closeAfter) { R.st.open = false; R.cover = { dx: 0, dy: 0, drag: false, fly: 0, back: 1 }; play('snapp'); }
  if (R.i >= R.steps.length) { R.done = true; R.doneT = R.t; R.stars = starsOf(R); R.st.fixed = true; R.st.open = false; play('pling'); setTimeout(() => play('lagad'), 350); return; }
  play('snapp', 0.5);
}

// ---------- ritningen och fingret ----------
// Bänken ritas på en egen genomskinlig duk i full upplösning: koordinaterna är bänkens (saken i en 96-ruta), men duken
// har __z = z, så gfx-funktionerna räknar om dem och varje bildpunkt blir lika stor som i resten av spelet
// (Drömgården-regel 1). Sedan får allt på duken sel-out-kontur (selout) och läggs på bänken.
let off = null;
// förhandsvisning medan kunden berättar: saken ligger trasig på bänken, utan lådor, hand eller finger
let PV = null;
export function previewRepair(c, box, cust, alpha = 1, first = false) {
  const keep = R;
  if (!PV || PV.cust !== cust) PV = startRepair(cust, { first });
  R = PV; R.preview = true;
  try { c.save(); c.globalAlpha = alpha; drawRepair(c, box, 0, true); c.restore(); } finally { R = keep; }
}
export function drawRepair(c, box, dt, still = false) {
  if (!R) return;
  const z = Math.max(1, Math.min(2.4, Math.min(box.w / 140, box.h / 144)));
  const w = box.w / z, h = box.h / z;
  if (!off) off = document.createElement('canvas');
  if (off.width !== box.w || off.height !== box.h) { off.width = box.w; off.height = box.h; }
  const o = off.getContext('2d'); o.clearRect(0, 0, box.w, box.h); o.imageSmoothingEnabled = false;
  P = still ? { x: -999, y: -999, down: false, pressN: R.pressN } : { x: (P0.x - box.x) / z, y: (P0.y - box.y) / z, down: P0.down, pressN: P0.pressN };
  R.view = { x: box.x, y: box.y, z, w, h };
  o.__z = z;
  try { drawBench(o, { x: 0, y: 0, w, h }, dt); } finally { P = P0; o.__z = 0; }
  selout(off);
  c.drawImage(off, box.x, box.y);
}
function drawBench(c, box, dt) {
  R.t += dt; R.idle += dt;
  const ox = Math.round(box.x + (box.w - 96) / 2), oy = Math.round(box.y + 6);
  const it = R.it, st = R.st, s = stepNow();
  const lx = P.x - ox, ly = P.y - oy;
  const pressed = P.pressN !== R.pressN; R.pressN = P.pressN;
  const bin = { x: box.x + 4, y: box.y + box.h - 34, w: 40, h: 30 }, tray = { x: box.x + box.w - 44, y: box.y + box.h - 34, w: 40, h: 30 };
  R.bin = bin; R.tray = tray;
  // lådan för gamla delar och brickan för nya
  const needsBin = s && s.t === 'ta_ur', needsTray = s && s.t === 'satt_i';
  if (!R.preview && !R.done && R.steps.some((q) => q.t === 'ta_ur' && !q.prog)) drawBox(c, bin, L(['old', 'gammalt']), needsBin);
  if (!R.preview && !R.done && R.steps.some((q) => q.t === 'satt_i' && !q.prog)) drawBox(c, tray, L(['new', 'nytt']), needsTray);
  if (!R.preview && needsTray && R.drag?.kind !== 'new') { const f = PARTS[s.part]; f(c, tray.x + tray.w / 2, tray.y + tray.h / 2 - 1, true); }

  // saken
  const porcelain = it.porcelain && s && R.steps.slice(0, R.i + 1).some((q) => q.t === 'pussla') && R.steps.find((q) => q.t === 'pussla')?.pieces.some((q) => !q.placed);
  const pz = R.steps.find((q) => q.t === 'pussla');
  if (it.porcelain && pz && pz.pieces.some((q) => !q.placed)) {
    const im = shardImages(R.id, c.__z || 1);
    c.drawImage(im.base, Math.round(ox * (c.__z || 1)), Math.round(oy * (c.__z || 1)));
  } else it.body(c, st, ox, oy, R.t);
  void porcelain;
  // nallens lösa arm och andra bitar som ritas med egen funktion
  if (pz) for (const p of pz.pieces) {
    if (p.poly) { if (!p.placed) { const zz = c.__z || 1; c.drawImage(shardImages(R.id, zz).pieces[pz.pieces.indexOf(p)], Math.round((ox + p.x) * zz), Math.round((oy + p.y) * zz)); } }
    else p.draw(c, ox + p.at[0] + (p.placed ? 0 : p.x), oy + p.at[1] + (p.placed ? 0 : p.y));
  }
  // det inre (när locket är av) och delarna
  const hasCover = !!it.cover;
  if (hasCover && (st.open || R.cover.drag || R.cover.fly > 0)) it.inner?.(c, st, ox, oy, R.t);
  if (!hasCover || st.open) drawParts(c, ox, oy);
  if (hasCover && !st.open) { const cv = R.cover; it.cover(c, st, ox + cv.dx, oy + cv.dy, R.t); }
  else if (hasCover && R.cover.fly > 0) { R.cover.fly += dt; const k = Math.min(1, R.cover.fly * 3); c.save(); c.globalAlpha = 1 - k; it.cover(c, st, ox + R.cover.dx * (1 + k * 2), oy + R.cover.dy * (1 + k * 2), R.t); c.restore(); if (k >= 1) R.cover.fly = 0; }
  if (it.needle) { const stm = R.steps.find((q) => q.t === 'stam'); const ang = -Math.PI / 2 + (R.done || !stm || stm.prog ? 0 : stm === s ? (stm.v - stm.tz) * 5 + Math.sin(R.t * 14) * (Math.abs(stm.v - stm.tz) > 0.06 ? 0.15 : 0) : 2.3 + Math.sin(R.t * 5) * 0.8); it.needle(c, st, ox, oy, ang); }
  // skruvar som sitter kvar (även från senare skruvsteg)
  for (const q of R.steps) if (q.t === 'skruv') for (const sc of q.screws) drawScrew(c, ox + sc.x, oy + sc.y, sc, dt);
  // smuts, bucklor, sömmar, guldfogar, trådar
  for (const q of R.steps) {
    if (q.t === 'putsa') for (const d of q.spots) if (d.hp > 0) { const m = Math.ceil(d.hp * 6); for (let j = 0; j < m; j++) { const a = j * 2.4 + d.x, rr = d.r * (0.25 + (j % 3) * 0.22); ellipse(c, ox + d.x + Math.cos(a) * rr, oy + d.y + Math.sin(a) * rr * 0.7, 1.6 + (j % 2), 1.2 + (j % 2) * 0.6, j % 3 ? 'rgba(124,74,42,0.9)' : 'rgba(86,50,30,0.9)'); } }
    if (q.t === 'knacka') for (const d of q.dents) if (d.taps < 3) { const r = 7 - d.taps * 2; ellipse(c, ox + d.x, oy + d.y, r, r * 0.6, 'rgba(42,28,30,0.4)'); rect(c, ox + d.x - r + 1, oy + d.y - 1, r, 1, 'rgba(255,248,236,0.45)'); }
    if (q.t === 'sy' || q.t === 'guld') drawSeam(c, ox, oy, q, q === s);
    if (q.t === 'loda' && (!hasCover || st.open)) drawWires(c, ox, oy, q, q === s);   // trådarna sitter inuti: syns inte genom locket
  }
  if (it.fixedFx && R.done) it.fixedFx(c, st, ox, oy, R.t);
  // gnistor och droppar
  R.fx = R.fx.filter((f) => (f.t += dt) < f.life);
  for (const f of R.fx) { const k = f.t / f.life; if (f.kind === 'note') { const nx = f.x + Math.sin(k * 6 + f.vx * 3) * 4, ny = f.y - k * 34; c.save(); c.globalAlpha = 1 - k * k; rect(c, nx, ny + 3, 3, 2, PAL.ink0); rect(c, nx + 2, ny - 2, 1, 5, PAL.ink0); rect(c, nx + 3, ny - 2, 2, 1, PAL.ink0); rect(c, nx, ny + 3, 2, 1, f.col); c.restore(); } else if (f.kind === 'drop') { disc(c, f.x, f.y + k * 10, 2, PAL.lamp2); } else { c.save(); c.globalAlpha = 1 - k; rect(c, f.x + f.vx * k * 14, f.y + f.vy * k * 14, 2, 2, f.col || PAL.brass0); c.restore(); } }
  if (R.preview) return;
  if (R.done) { const k = Math.min(1, (R.t - R.doneT) * 2); glow(c, ox + 48, oy + 48, 30 + k * 30, PAL.lamp0, 1.2 * (1 - k * 0.5)); return; }

  // ---------- fingret ----------
  const inBox = P.x >= box.x && P.x < box.x + box.w && P.y >= box.y && P.y < box.y + box.h;
  if (P.down && inBox) R.idle = 0;
  switch (s.t) {
    case 'skruv': {
      if (P.down && inBox) {
        if (!s.cur || s.cur.out) s.cur = s.screws.find((q) => !q.out && Math.hypot(lx - q.x, ly - q.y) < 16) || null, s.lastA = null;
        const q = s.cur;
        if (q && Math.hypot(lx - q.x, ly - q.y) < 30) {
          const a = Math.atan2(ly - q.y, lx - q.x);
          if (s.lastA != null && Math.hypot(lx - q.x, ly - q.y) > 3) { let d = a - s.lastA; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; q.acc += Math.abs(d); q.ang += d; if (Math.floor((q.acc - Math.abs(d)) / 1.6) !== Math.floor(q.acc / 1.6)) play('skruv', 0.7); }
          s.lastA = a;
          if (q.acc >= Math.PI * 3) { q.out = true; q.fly = 0.001; play('skruv_ut'); burst(ox + q.x, oy + q.y); s.cur = null; }
        }
      } else { s.cur = null; s.lastA = null; }
      if (s.screws.every((q) => q.out)) next();
      break;
    }
    case 'lossa': {
      const [gx, gy, gw, gh] = it.grab || [20, 20, 56, 56];
      if (P.down && inBox) {
        if (!R.cover.drag && pressed && lx > gx - 6 && lx < gx + gw + 6 && ly > gy - 6 && ly < gy + gh + 6) { R.cover.drag = true; R.cover.sx = lx - R.cover.dx; R.cover.sy = ly - R.cover.dy; play('oppna', 0.6); }
        if (R.cover.drag) { R.cover.dx = lx - R.cover.sx; R.cover.dy = ly - R.cover.sy; }
      } else if (R.cover.drag) {
        R.cover.drag = false;
        if (Math.hypot(R.cover.dx, R.cover.dy) > 28) { st.open = true; R.cover.fly = 0.001; play('snapp'); next(); }
        else { R.cover.dx = 0; R.cover.dy = 0; }
      }
      break;
    }
    case 'ta_ur': {
      const key = s.at.join(','), part = st.parts[key];
      if (P.down && inBox) {
        if (!R.drag && pressed && Math.hypot(lx - s.at[0], ly - s.at[1]) < 16) { R.drag = { kind: 'old' }; play('oppna', 0.5); }
      } else if (R.drag?.kind === 'old') {
        const inBin = P.x >= bin.x - 6 && P.x < bin.x + bin.w + 6 && P.y >= bin.y - 6 && P.y < bin.y + bin.h + 6;
        const far = Math.hypot(lx - s.at[0], ly - s.at[1]) > 42;
        R.drag = null;
        if (inBin || far) { part.state = 'out'; play('stang'); next(); }
      }
      if (R.drag?.kind === 'old') PARTS[part.name](c, P.x, P.y);
      break;
    }
    case 'satt_i': {
      if (P.down) {
        if (!R.drag && pressed && P.x >= tray.x - 6 && P.x < tray.x + tray.w + 6 && P.y >= tray.y - 8 && P.y < tray.y + tray.h + 6) { R.drag = { kind: 'new' }; play('oppna', 0.5); }
      } else if (R.drag?.kind === 'new') {
        R.drag = null;
        if (Math.hypot(lx - s.at[0], ly - s.at[1]) < 18) { st.parts[s.at.join(',')] = { name: s.part, state: 'in' }; play('snapp'); burst(ox + s.at[0], oy + s.at[1]); next(); }
      }
      if (R.drag?.kind === 'new') { ball(c, ox + s.at[0], oy + s.at[1], 10, 'rgba(242,160,61,0.25)', PAL.lamp2); PARTS[s.part](c, P.x, P.y, false); }
      break;
    }
    case 'olja': {
      for (const d of s.drops) {
        if (d.done) continue;
        const on = P.down && Math.hypot(lx - d.x, ly - d.y) < 12;
        d.hold = on ? d.hold + dt : Math.max(0, d.hold - dt * 2);
        if (on && Math.floor((d.hold - dt) * 4) !== Math.floor(d.hold * 4)) R.fx.push({ kind: 'drop', x: ox + d.x, y: oy + d.y - 12, t: 0, life: 0.35 });
        if (d.hold >= 0.7) { d.done = true; play('olja'); burst(ox + d.x, oy + d.y, PAL.lamp1); }
        // en oljedroppe som visar var
        const pulse = 1 + Math.round(Math.sin(R.t * 6));
        disc(c, ox + d.x, oy + d.y, 5 + pulse, 'rgba(242,160,61,0.35)'); ball(c, ox + d.x, oy + d.y, 2, PAL.lamp2);
        if (d.hold > 0) arc(c, ox + d.x, oy + d.y, 8, d.hold / 0.7, PAL.lamp0);
      }
      if (s.drops.every((d) => d.done)) next();
      break;
    }
    case 'putsa': {
      if (R.auto) { s.autoT = (s.autoT || 0) + dt; for (const d of s.spots) d.hp = Math.max(0, d.hp - dt * 1.4); if (Math.floor(s.autoT * 4) !== Math.floor((s.autoT - dt) * 4)) play('putsa', 0.4); }
      else if (P.down && inBox) {
        const mv = s.lx != null ? Math.hypot(lx - s.lx, ly - s.ly) : 0;
        for (const d of s.spots) if (d.hp > 0 && Math.hypot(lx - d.x, ly - d.y) < d.r + 6) { d.hp -= mv / 70; if (d.hp <= 0) { burst(ox + d.x, oy + d.y, PAL.white); } }
        s.rub = (s.rub || 0) + mv;
        if (s.rub > 40) { s.rub = 0; play(s.borste ? 'borste' : 'putsa', 0.6); }
        s.lx = lx; s.ly = ly;
      } else { s.lx = null; }
      if (s.spots.every((d) => d.hp <= 0)) next();
      break;
    }
    case 'sy': case 'guld': {
      if (P.down && inBox) {
        for (let n = 0; n < 3 && s.k < s.dots.length; n++) {
          const d = s.dots[s.k];
          if (Math.hypot(lx - d.x, ly - d.y) < 11) { s.k++; if (s.k % 2 === 0) play(s.t === 'sy' ? (R.it.tools?.includes?.('symaskin') ? 'symaskin' : 'sy') : 'lim', 0.5); } else break;
        }
      }
      if (s.k >= s.dots.length) { burst(ox + s.dots[s.k - 1].x, oy + s.dots[s.k - 1].y, s.t === 'guld' ? PAL.brass0 : PAL.white); next(); }
      break;
    }
    case 'pussla': {
      if (P.down && inBox) {
        if (!R.drag && pressed) {
          const hitP = s.pieces.filter((p) => !p.placed).find((p) => { const [cx, cy] = pieceCenter(p); return Math.hypot(lx - cx, ly - cy) < 20; });
          if (hitP) { const [cx, cy] = pieceCenter(hitP); R.drag = { kind: 'piece', p: hitP, ox: lx - cx, oy: ly - cy }; play('porslin', 0.5); }
        }
        if (R.drag?.kind === 'piece') { const p = R.drag.p, [cx0, cy0] = pieceCenter({ ...p, x: 0, y: 0 }); p.x = lx - R.drag.ox - cx0; p.y = ly - R.drag.oy - cy0; }
      } else if (R.drag?.kind === 'piece') {
        const p = R.drag.p; R.drag = null;
        if (Math.hypot(p.x, p.y) < 12) { p.x = 0; p.y = 0; p.placed = true; play('porslin'); const [cx, cy] = pieceCenter(p); burst(ox + cx, oy + cy, PAL.white); }
      }
      if (s.pieces.every((p) => p.placed)) next();
      break;
    }
    case 'loda': {
      for (const w of s.wires) {
        if (w.done) { if (w.t < 0.5) { w.t += dt; if (Math.random() < 0.5) R.fx.push({ x: ox + w.to[0], y: oy + w.to[1], vx: Math.random() - 0.5, vy: -1, t: 0, life: 0.5, col: PAL.grey0 }); } continue; }
      }
      if (P.down && inBox) {
        if (!R.drag && pressed) { const w = s.wires.find((q) => !q.done && Math.hypot(lx - q.ex, ly - q.ey) < 14); if (w) R.drag = { kind: 'wire', w }; }
        if (R.drag?.kind === 'wire') { R.drag.w.ex = lx; R.drag.w.ey = ly; }
      } else if (R.drag?.kind === 'wire') {
        const w = R.drag.w; R.drag = null;
        if (Math.hypot(w.ex - w.to[0], w.ey - w.to[1]) < 12) { w.ex = w.to[0]; w.ey = w.to[1]; w.done = true; play('loda'); burst(ox + w.to[0], oy + w.to[1], PAL.lamp0); }
        else { w.ex = w.from[0]; w.ey = w.from[1]; }
      }
      if (s.wires.every((w) => w.done && w.t >= 0.5)) next();
      break;
    }
    case 'knacka': {
      if (pressed) for (const d of s.dents) if (d.taps < 3 && Math.hypot(lx - d.x, ly - d.y) < 14) { d.taps++; play('knack'); burst(ox + d.x, oy + d.y, PAL.brass0); R.hammer = 0.15; break; }
      if (R.hammer > 0) R.hammer -= dt;
      if (s.dents.every((d) => d.taps >= 3)) next();
      break;
    }
    case 'stam': {
      const tx = box.x + 24, tw = box.w - 48, ty = oy + 102;
      if (P.down && inBox) { if (s.dx == null) s.dx = P.x; s.v = Math.max(0, Math.min(1, s.v + (P.x - s.dx) / tw)); s.dx = P.x; } else s.dx = null;
      const inZone = Math.abs(s.v - s.tz) < 0.06;
      s.inz = inZone ? s.inz + dt : Math.max(0, s.inz - dt * 2);
      s.noise = (s.noise || 0) - dt;
      if (s.noise <= 0 && !inZone) { s.noise = 0.9; if (s.kind === 'radio') play('radio_brus', Math.min(0.7, Math.abs(s.v - s.tz) * 2)); else if (s.kind === 'ton') playTone(s.v, s.tz); }
      // toner svävar upp från saken när det låter rätt
      if (inZone) { s.noteT = (s.noteT || 0) - dt; if (s.noteT <= 0) { s.noteT = 0.18; R.fx.push({ kind: 'note', x: ox + 40 + Math.random() * 16, y: oy + 34, vx: Math.random() * 2 - 1, t: 0, life: 1.1, col: [PAL.lamp0, PAL.brass0, PAL.paper][R.fx.length % 3] }); } }
      drawDial(c, tx, ty, tw, s, inZone);
      if (s.inz >= 0.8) { play('pling'); next(); }
      break;
    }
  }
  // tipset: en hand som visar handgreppet efter ett par sekunder utan att något händer
  // första lagningen: handen visar direkt (Tinker Lane-rapporten m4)
  if (s && R.idle > (R.first ? 0.6 : 2.2) && !R.auto) drawHint(c, s, ox, oy, box);
  // stjärnorna (rapportens s4): ett långt tvekande (över 5 s utan att något händer) räknas som ett tips man behövde
  if (s && R.idle > 5 && !R.slowOn) { R.slowOn = 1; R.slow = (R.slow | 0) + 1; } else if (R.idle < 1) R.slowOn = 0;
  // verktyget vid fingret
  if (P.down && inBox && s) toolAt(c, stepTool(s), P.x + 6, P.y - 18, s.t === 'knacka' && R.hammer > 0);
}

function pieceCenter(p) {
  if (p.poly) { const xs = p.poly.map((q) => q[0]), ys = p.poly.map((q) => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2 + p.x, (Math.min(...ys) + Math.max(...ys)) / 2 + p.y]; }
  return [p.at[0] + p.x, p.at[1] + p.y];
}
function drawParts(c, ox, oy) {
  for (const [key, part] of Object.entries(R.st.parts)) {
    if (part.state !== 'in') continue;
    if (R.drag?.kind === 'old' && stepNow()?.at?.join(',') === key) continue;
    const [x, y] = key.split(',').map(Number);
    PARTS[part.name](c, ox + x, oy + y, false);
  }
}
function drawScrew(c, x, y, q, dt) {
  if (q.out) {
    if (q.fly > 0 && q.fly < 0.6) { q.fly += dt; const k = q.fly / 0.6; c.save(); c.globalAlpha = 1 - k; ball(c, x + k * 18, y - Math.sin(k * Math.PI) * 20, 3, PAL.grey0); c.restore(); }
    return;
  }
  disc(c, x, y, 5, 'rgba(10,10,20,0.3)');
  ball(c, x, y, 3, PAL.grey0); px(c, x - 1, y - 2, PAL.white);
  const a = q.ang;
  line(c, x - Math.cos(a) * 2, y - Math.sin(a) * 2, x + Math.cos(a) * 2, y + Math.sin(a) * 2, PAL.ink1);
}
function drawSeam(c, ox, oy, q, active) {
  const gold = q.t === 'guld';
  for (let i = 0; i < q.dots.length; i++) {
    const d = q.dots[i];
    if (i < q.k) {
      if (gold) { const n = q.dots[i + 1]; if (n && i + 1 <= q.k) line(c, ox + d.x, oy + d.y, ox + n.x, oy + n.y, PAL.brass1, 2); px(c, ox + d.x, oy + d.y, PAL.brass0); }
      else { rect(c, ox + d.x - 2, oy + d.y, 5, 1, PAL.ink1); rect(c, ox + d.x, oy + d.y - 2, 1, 5, PAL.ink1); }
    } else if (active || !gold) {
      if (gold) { px(c, ox + d.x, oy + d.y, PAL.ink0); if (i === q.k && active) ball(c, ox + d.x, oy + d.y, 2 + (Math.sin(R.t * 8) > 0 ? 1 : 0), PAL.brass1); }
      else { px(c, ox + d.x, oy + d.y, i === q.k && active ? PAL.red1 : PAL.ink2); if (i === q.k && active) disc(c, ox + d.x, oy + d.y, 2 + (Math.sin(R.t * 8) > 0 ? 1 : 0), PAL.red1); }
    }
  }
}
function drawWires(c, ox, oy, q, active) {
  q.wires.forEach((w, i) => {
    const col = i % 2 ? PAL.sky1 : PAL.red1;
    const ax = ox + w.from[0], ay = oy + w.from[1] + 10;
    line(c, ax, ay, ox + w.ex, oy + w.ey, PAL.ink0, 3); line(c, ax, ay, ox + w.ex, oy + w.ey, col, 1);
    ball(c, ox + w.ex, oy + w.ey, 2, w.done ? PAL.grey0 : PAL.brass1);
    if (active && !w.done) { const p = Math.sin(R.t * 6) > 0 ? 1 : 0; ball(c, ox + w.to[0], oy + w.to[1], 2 + p, PAL.lamp1); }
  });
}
function drawDial(c, x, y, w, s, inZone) {
  rect(c, x - 3, y - 3, w + 6, 14, PAL.ink0); rect(c, x - 2, y - 2, w + 4, 12, PAL.wood3);
  rect(c, x, y + 3, w, 2, PAL.ink1);
  const zx = x + (s.tz - 0.06) * w, zw = 0.12 * w;
  rect(c, zx, y + 1, zw, 6, inZone ? PAL.grn1 : PAL.grn3);
  const kx = Math.round(x + s.v * w);
  rect(c, kx - 3, y - 4, 7, 16, PAL.ink0); rect(c, kx - 2, y - 3, 5, 14, PAL.brass1); rect(c, kx - 2, y - 3, 5, 1, PAL.brass0);
  if (s.kind === 'radio' && !inZone) { const n = Math.min(1, Math.abs(s.v - s.tz) * 3); for (let i = 0; i < 12 * n; i++) rect(c, x + Math.random() * w, y - 12 - Math.random() * 10, 2, 1, PAL.grey0); }
  if (s.inz > 0) arc(c, kx, y - 10, 5, s.inz / 0.8, PAL.grn1);
}
function arc(c, x, y, r, f, col) { const n = Math.ceil(24 * f); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / 24 * Math.PI * 2; rect(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, col); } }
function burst(x, y, col = PAL.brass0) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; R.fx.push({ x, y, vx: Math.cos(a), vy: Math.sin(a), t: 0, life: 0.4, col }); } }
function drawBox(c, b, label, hl) {
  rect(c, b.x, b.y, b.w, b.h, PAL.wood4); rect(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, hl ? PAL.wood1 : PAL.wood2);
  rect(c, b.x + 1, b.y + b.h - 6, b.w - 2, 1, PAL.wood3);
  if (hl && Math.sin(R.t * 6) > 0) { rect(c, b.x - 1, b.y - 1, b.w + 2, 1, PAL.lamp1); rect(c, b.x - 1, b.y + b.h, b.w + 2, 1, PAL.lamp1); rect(c, b.x - 1, b.y, 1, b.h, PAL.lamp1); rect(c, b.x + b.w, b.y, 1, b.h, PAL.lamp1); }
  text(c, label, b.x + b.w / 2, b.y + b.h - 4, { align: 'c', color: PAL.cream3, scale: 1 });
}
// tonen när man stämmer: falsk långt bort, ren nära
let ac2 = null;
function playTone(v, tz) {
  try {
    if (!ac2) ac2 = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac2.createOscillator(), g = ac2.createGain(), t0 = ac2.currentTime;
    o.type = 'triangle'; o.frequency.value = 523 * Math.pow(2, (v - tz) * 1.2);
    g.gain.setValueAtTime(0.06, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5);
    o.connect(g); g.connect(ac2.destination); o.start(t0); o.stop(t0 + 0.55);
  } catch { /* inget ljud */ }
}

// ---------- handen som visar ----------
function hand(c, x, y, down) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x - 1, y - 1, 5, 9, PAL.ink0); rect(c, x, y, 3, 7, PAL.white);
  rect(c, x - 1, y + 6, 10, 8, PAL.ink0); rect(c, x, y + 7, 8, 6, PAL.white);
  if (down) { disc(c, x + 1, y - 2, 4, 'rgba(242,160,61,0.5)'); }
}
function drawHint(c, s, ox, oy, box) {
  const k = (R.t * 0.8) % 1;
  let hx = 0, hy = 0, down = true;
  switch (s.t) {
    case 'skruv': { const q = s.screws.find((z) => !z.out) || s.screws[0]; const a = R.t * 5; hx = ox + q.x + Math.cos(a) * 9; hy = oy + q.y + Math.sin(a) * 9; break; }
    case 'lossa': { const [gx, gy, gw, gh] = R.it.grab; hx = ox + gx + gw / 2 + k * 40; hy = oy + gy + gh / 2; break; }
    case 'ta_ur': { hx = ox + s.at[0] + (R.bin.x + 20 - ox - s.at[0]) * k; hy = oy + s.at[1] + (R.bin.y + 10 - oy - s.at[1]) * k; break; }
    case 'satt_i': { hx = R.tray.x + 20 + (ox + s.at[0] - R.tray.x - 20) * k; hy = R.tray.y + 10 + (oy + s.at[1] - R.tray.y - 10) * k; break; }
    case 'olja': { const d = s.drops.find((z) => !z.done); hx = ox + d.x; hy = oy + d.y; down = Math.sin(R.t * 4) > -0.6; break; }
    case 'putsa': { const d = s.spots.find((z) => z.hp > 0) || s.spots[0]; hx = ox + d.x + Math.sin(R.t * 12) * 8; hy = oy + d.y; break; }
    case 'sy': case 'guld': { const d = s.dots[Math.min(s.dots.length - 1, s.k + Math.floor(k * 6))]; hx = ox + d.x; hy = oy + d.y; break; }
    case 'pussla': { const p = s.pieces.find((z) => !z.placed); const [cx, cy] = pieceCenter(p); const [tx, ty] = pieceCenter({ ...p, x: 0, y: 0 }); hx = ox + cx + (tx - cx) * k; hy = oy + cy + (ty - cy) * k; break; }
    case 'loda': { const w = s.wires.find((z) => !z.done); hx = ox + w.from[0] + (w.to[0] - w.from[0]) * k; hy = oy + w.from[1] + (w.to[1] - w.from[1]) * k; break; }
    case 'knacka': { const d = s.dents.find((z) => z.taps < 3); hx = ox + d.x; hy = oy + d.y - (k < 0.5 ? 6 : 0); down = k >= 0.5; break; }
    case 'stam': { hx = box.x + 24 + s.v * (box.w - 48) + Math.sin(R.t * 2) * 20; hy = oy + 104; break; }
  }
  hand(c, hx, hy, down);
}

// ---------- verktygen, ritade i 16×16 (verktygsraden, butiken och vid fingret) ----------
export function toolIcon(c, id, x, y) {
  if (!c.__z) { sprite(c, Math.round(x), Math.round(y), 20, 20, 2, 2, (g, ax, ay) => drawTool(g, id, ax, ay), 't:' + id); return; }
  drawTool(c, id, x, y);
}
function drawTool(c, id, x, y) {
  x = Math.round(x); y = Math.round(y);
  switch (id) {
    case 'mejsel': line(c, x + 3, y + 13, x + 9, y + 7, PAL.ink0, 4); line(c, x + 3, y + 13, x + 8, y + 8, PAL.red1, 2); line(c, x + 9, y + 7, x + 14, y + 2, PAL.ink0, 2); line(c, x + 10, y + 6, x + 13, y + 3, PAL.grey0); break;
    case 'tang': line(c, x + 3, y + 14, x + 8, y + 7, PAL.ink0, 3); line(c, x + 13, y + 14, x + 8, y + 7, PAL.ink0, 3); line(c, x + 4, y + 13, x + 7, y + 9, PAL.lamp2); line(c, x + 12, y + 13, x + 9, y + 9, PAL.lamp2); rect(c, x + 6, y + 1, 4, 7, PAL.ink0); rect(c, x + 7, y + 2, 2, 5, PAL.grey0); break;
    case 'olja': ball(c, x + 6, y + 10, 4, PAL.brass2); line(c, x + 9, y + 8, x + 14, y + 3, PAL.ink0, 2); rect(c, x + 2, y + 6, 2, 4, PAL.ink0); rect(c, x + 4, y + 4, 4, 2, PAL.ink0); break;
    case 'duk': rect(c, x + 2, y + 4, 12, 9, PAL.ink0); rect(c, x + 3, y + 5, 10, 7, PAL.sky0); rect(c, x + 3, y + 8, 10, 1, PAL.sky1); rect(c, x + 7, y + 5, 1, 7, PAL.sky1); rect(c, x + 3, y + 11, 10, 1, PAL.rain3); break;
    case 'hammare': rect(c, x + 3, y + 2, 10, 5, PAL.ink0); rect(c, x + 4, y + 3, 8, 3, PAL.grey0); rect(c, x + 7, y + 6, 3, 9, PAL.ink0); rect(c, x + 8, y + 7, 1, 7, PAL.wood0); break;
    case 'stamgaffel': rect(c, x + 7, y + 9, 2, 6, PAL.ink0); rect(c, x + 4, y + 2, 2, 9, PAL.ink0); rect(c, x + 10, y + 2, 2, 9, PAL.ink0); rect(c, x + 4, y + 9, 8, 2, PAL.ink0); rect(c, x + 5, y + 3, 1, 7, PAL.grey0); rect(c, x + 11, y + 3, 1, 7, PAL.grey0); break;
    case 'symaskin': rect(c, x + 1, y + 12, 14, 3, PAL.ink0); rect(c, x + 2, y + 3, 4, 10, PAL.ink0); rect(c, x + 2, y + 3, 12, 4, PAL.ink0); rect(c, x + 3, y + 4, 10, 2, PAL.teal1); rect(c, x + 3, y + 6, 2, 6, PAL.teal1); rect(c, x + 11, y + 7, 1, 5, PAL.grey0); rect(c, x + 2, y + 13, 12, 1, PAL.wood0); break;
    case 'lodkolv': line(c, x + 2, y + 14, x + 8, y + 8, PAL.ink0, 4); line(c, x + 2, y + 14, x + 7, y + 9, PAL.grn2, 2); line(c, x + 8, y + 8, x + 14, y + 2, PAL.grey1, 2); rect(c, x + 13, y + 1, 2, 2, PAL.lamp2); break;
    case 'guldlim': rect(c, x + 4, y + 3, 8, 11, PAL.ink0); rect(c, x + 5, y + 4, 6, 9, PAL.brass1); rect(c, x + 5, y + 7, 6, 3, PAL.lamp2); rect(c, x + 6, y + 1, 4, 3, PAL.ink0); break;
    default: rect(c, x + 3, y + 3, 10, 10, PAL.ink3);
  }
}
function toolAt(c, id, x, y, swing) { c.save(); c.globalAlpha = 0.9; toolIcon(c, id, x + (swing ? -2 : 0), y + (swing ? 3 : 0)); c.restore(); }
void textW; void wrap; void LINE;
