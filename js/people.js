// Byborna: runda figurer med stora ögon, ritade med pixlar i koden. person(c, id, x, y, o) där (x, y) är fötterna.
// o: { s: huvudets radie (11 stor, 6 liten), mood: 'glad'|'hm'|'ledsen', t: tid för gungningen, flip, look: egen look }
import { PAL, rect, px, disc, ellipse, ball, sprite, SHADOW } from './gfx.js';
import { PEOPLE } from './data.js';

// lagaren (spelaren): skyddsglasögon i pannan och förkläde
export const ME = { body: '#a46a3a', dark: '#7c4a2a', skin: '#f4c098', hair: '#96643c', acc: 'goggles', hat: 'none', apron: '#f2e0b8' };

// Figuren ritas på en egen genomskinlig duk och får sel-out-kontur och ljuskant (Drömgården-stilen), sedan läggs den ut.
export function person(c, id, x, y, o = {}) {
  if (c.__z) { drawPerson(c, id, x, y, o); return; }
  const s = o.s || 11, W2 = Math.ceil(s * 2 + 14), H = Math.ceil(s * 4 + 12);
  const sx = Math.round(x), sy = Math.round(y), fx = x - sx, fy = y - sy;
  // gungningen räknas på den riktiga platsen, så att figurerna inte gungar i takt
  sprite(c, sx, sy, W2 * 2, H, W2, H - 4, (g, ax, ay) => drawPerson(g, id, ax + fx, ay + fy, { ...o, _px: sx }));
  // skuggan ritas utanför duken (den ska inte få kontur)
}
function drawPerson(c, id, x, y, o = {}) {
  const L = o.look || (id === 'me' ? ME : PEOPLE[id]?.look) || ME;
  const s = o.s || 11, t = o.t || 0, mood = o.mood || 'hm';
  const bob = o.still ? 0 : Math.round(Math.sin(t * 3 + ((o._px ?? x) % 7)) * (s > 8 ? 1 : 0.6));
  x = Math.round(x); y = Math.round(y);
  const bw = Math.round(s * 1.25), bh = Math.round(s * 1.0);
  const by = y - bh, hy = by - Math.round(s * 0.55) + bob;
  // skugga och fötter
  ellipse(c, x, y, bw + 1, Math.max(1, Math.round(s / 5)), SHADOW);
  rect(c, x - Math.round(s * 0.6), y - 2, Math.round(s * 0.45), 2, PAL.ink0); rect(c, x + Math.round(s * 0.15), y - 2, Math.round(s * 0.45), 2, PAL.ink0);
  // kroppen (rund)
  ellipse(c, x, by + Math.round(bh / 2), bw + 1, bh / 2 + 1 + 0.5, PAL.ink0);
  ellipse(c, x, by + Math.round(bh / 2), bw, bh / 2 + 0.5, L.body);
  rect(c, x - bw + 2, by + bh - 3, bw * 2 - 4, 2, L.dark);
  if (L.acc === 'apron' || id === 'me') { rect(c, x - Math.round(s * 0.55), by + 2, Math.round(s * 1.1), bh - 3, L.apron || PAL.paper); rect(c, x - 1, by + 4, 2, 2, PAL.brass2); }
  if (L.acc === 'scarf') { rect(c, x - Math.round(s * 0.8), by, Math.round(s * 1.6), 3, PAL.lamp2); rect(c, x + 2, by + 2, 3, Math.round(s * 0.6), PAL.lamp2); }
  if (L.acc === 'bag') { line2(c, x - bw + 2, by + 1, x + bw - 3, by + bh - 4, PAL.wood2); rect(c, x + bw - 6, by + bh - 6, 6, 5, PAL.wood1); }
  if (L.acc === 'medal') { rect(c, x - 3, by + 3, 6, 1, PAL.brass1); ball(c, x, by + 6, Math.max(1, s / 6), PAL.brass1); }
  // armar (små stumpar)
  const arm = o.hold ? -Math.round(s * 0.4) : 0;
  ellipse(c, x - bw, by + Math.round(bh / 2) + arm, Math.max(2, s / 4), Math.max(2, s / 3), PAL.ink0); ellipse(c, x - bw, by + Math.round(bh / 2) + arm, Math.max(1, s / 4 - 1), Math.max(1, s / 3 - 1), L.body);
  ellipse(c, x + bw, by + Math.round(bh / 2) + arm, Math.max(2, s / 4), Math.max(2, s / 3), PAL.ink0); ellipse(c, x + bw, by + Math.round(bh / 2) + arm, Math.max(1, s / 4 - 1), Math.max(1, s / 3 - 1), L.body);
  // huvudet
  hair(c, L, x, hy, s, 'back');
  disc(c, x, hy, s + 1, PAL.ink0); disc(c, x, hy, s, L.skin);
  // kinder
  rect(c, x - Math.round(s * 0.75), hy + Math.round(s * 0.25), Math.max(1, Math.round(s / 4)), Math.max(1, Math.round(s / 6)), PAL.rose1);
  rect(c, x + Math.round(s * 0.75) - Math.max(1, Math.round(s / 4)), hy + Math.round(s * 0.25), Math.max(1, Math.round(s / 4)), Math.max(1, Math.round(s / 6)), PAL.rose1);
  // stora ögon (blinkar ibland)
  const blink = !o.still && ((t * 0.7 + ((o._px ?? x) % 5) * 0.37) % 4) < 0.12;
  const ew = Math.max(2, Math.round(s * 0.36)), eh = Math.max(2, Math.round(s * 0.5)), ex = Math.round(s * 0.42), ey = hy - Math.round(s * 0.2);
  for (const dx of [-ex, ex]) {
    const cx = x + dx - Math.floor(ew / 2);
    if (blink) { rect(c, cx, ey + Math.floor(eh / 2), ew, 1, PAL.ink0); continue; }
    if (mood === 'glad') { rect(c, cx, ey + 1, ew, 1, PAL.ink0); rect(c, cx - 1, ey + 2, 1, 1, PAL.ink0); rect(c, cx + ew, ey + 2, 1, 1, PAL.ink0); continue; }
    rect(c, cx - 1, ey - 1, ew + 2, eh + 2, PAL.ink0); rect(c, cx, ey, ew, eh, PAL.white);
    const pw = Math.max(1, Math.round(ew * 0.6)), ph = Math.max(1, Math.round(eh * 0.6));
    rect(c, cx + ew - pw, ey + eh - ph, pw, ph, PAL.ink1);
    if (s > 7) px(c, cx + ew - pw, ey + eh - ph, PAL.white);
    if (mood === 'ledsen') rect(c, cx - 1, ey - 2, ew + 2, 1, PAL.ink0);
  }
  // munnen
  const my = hy + Math.round(s * 0.45);
  if (mood === 'glad') { rect(c, x - 2, my, 5, 1, PAL.ink0); rect(c, x - 1, my + 1, 3, 1, PAL.red1); }
  else if (mood === 'ledsen') { rect(c, x - 1, my, 3, 1, PAL.ink0); px(c, x - 2, my + 1, PAL.ink0); px(c, x + 2, my + 1, PAL.ink0); }
  else rect(c, x - 1, my, 2, 1, PAL.ink0);
  // detaljer i ansiktet
  if (L.acc === 'glasses') { rect(c, x - ex - ew / 2 - 2, ey - 2, ew + 4, 1, PAL.ink0); rect(c, x + ex - ew / 2 - 2, ey - 2, ew + 4, 1, PAL.ink0); rect(c, x - 1, ey, 2, 1, PAL.ink0); }
  if (L.acc === 'freckles') { px(c, x - ex - 1, my - 2, PAL.lamp3); px(c, x - ex + 1, my - 1, PAL.lamp3); px(c, x + ex, my - 2, PAL.lamp3); px(c, x + ex + 2, my - 1, PAL.lamp3); }
  if (L.acc === 'moustache') { rect(c, x - 4, my - 1, 8, 2, L.hair); }
  if (L.acc === 'beard') { ellipse(c, x, hy + Math.round(s * 0.75), Math.round(s * 0.7), Math.round(s * 0.45), PAL.ink0); ellipse(c, x, hy + Math.round(s * 0.75), Math.round(s * 0.65), Math.round(s * 0.4), L.hair); rect(c, x - 1, my - 1, 3, 1, PAL.ink0); }
  if (L.acc === 'flower') { const fx = x + Math.round(s * 0.7), fy = hy - Math.round(s * 0.7); disc(c, fx, fy, Math.max(1, s / 4), PAL.rose1); px(c, fx, fy, PAL.lamp1); }
  if (L.acc === 'goggles') { rect(c, x - s + 1, hy - Math.round(s * 0.75), s * 2 - 2, 2, PAL.wood3); ball(c, x - Math.round(s * 0.4), hy - Math.round(s * 0.7), Math.max(1, s / 4), PAL.sky0); ball(c, x + Math.round(s * 0.4), hy - Math.round(s * 0.7), Math.max(1, s / 4), PAL.sky0); }
  hair(c, L, x, hy, s, 'front');
}
function line2(c, x0, y0, x1, y1, col) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) rect(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 2, 1, col); }

// hår och hattar, bakom och framför huvudet
function hair(c, L, x, hy, s, layer) {
  const h = L.hat, top = hy - s;
  if (layer === 'back') {
    if (h === 'braids') { rect(c, x - s - 2, hy - 2, 3, Math.round(s * 1.3), PAL.ink0); rect(c, x + s - 1, hy - 2, 3, Math.round(s * 1.3), PAL.ink0); rect(c, x - s - 1, hy - 1, 1, Math.round(s * 1.2), L.hair); rect(c, x + s, hy - 1, 1, Math.round(s * 1.2), L.hair); }
    if (h === 'bun') { disc(c, x, top - 1, Math.max(2, s * 0.4) + 1, PAL.ink0); disc(c, x, top - 1, Math.max(2, s * 0.4), L.hair); }
    return;
  }
  // luggen
  if (h !== 'chef' && h !== 'captain' && h !== 'beanie' && h !== 'postcap') { rect(c, x - Math.round(s * 0.8), top + 1, Math.round(s * 1.6), Math.max(1, Math.round(s * 0.35)), L.hair); rect(c, x - Math.round(s * 0.5), top, Math.round(s * 1.0), 1, L.hair); }
  const w = Math.round(s * 1.7), hw = Math.round(w / 2);
  if (h === 'cap') { rect(c, x - hw, top - 1, w, Math.round(s * 0.5), PAL.ink0); rect(c, x - hw + 1, top, w - 2, Math.round(s * 0.5) - 2, PAL.red1); rect(c, x, top + Math.round(s * 0.35), hw + 3, 2, PAL.red2); }
  if (h === 'hat') { rect(c, x - hw - 2, top + 1, w + 4, 2, PAL.ink0); rect(c, x - hw + 2, top - Math.round(s * 0.45), w - 4, Math.round(s * 0.5), PAL.ink0); rect(c, x - hw + 3, top - Math.round(s * 0.45) + 1, w - 6, Math.round(s * 0.5) - 1, PAL.plum1); rect(c, x - hw + 3, top - 1, w - 6, 1, PAL.rose1); }
  if (h === 'chef') { disc(c, x, top - Math.round(s * 0.2), Math.round(s * 0.7) + 1, PAL.ink0); disc(c, x, top - Math.round(s * 0.2), Math.round(s * 0.7), PAL.white); rect(c, x - hw + 1, top, w - 2, Math.round(s * 0.35), PAL.white); rect(c, x - hw + 1, top + Math.round(s * 0.35), w - 2, 1, PAL.ink0); }
  if (h === 'beret') { ellipse(c, x - 1, top + 1, hw + 1, Math.max(2, s * 0.32) + 1, PAL.ink0); ellipse(c, x - 1, top + 1, hw, Math.max(2, s * 0.32), PAL.plum2); px(c, x, top - Math.round(s * 0.35), PAL.ink0); }
  if (h === 'beanie') { disc(c, x, top + Math.round(s * 0.3), Math.round(s * 0.85) + 1, PAL.ink0); disc(c, x, top + Math.round(s * 0.3), Math.round(s * 0.85), PAL.red1); rect(c, x - Math.round(s * 0.9), top + Math.round(s * 0.45), Math.round(s * 1.8), Math.max(2, Math.round(s * 0.3)), PAL.red2); disc(c, x, top - Math.round(s * 0.5), Math.max(1, s / 5), PAL.paper); }
  if (h === 'postcap' || h === 'captain') {
    const col = h === 'captain' ? PAL.ink1 : PAL.rain3;
    rect(c, x - hw, top - 2, w, Math.round(s * 0.55) + 1, PAL.ink0); rect(c, x - hw + 1, top - 1, w - 2, Math.round(s * 0.55) - 1, col);
    rect(c, x - hw, top + Math.round(s * 0.45), w + 2, 2, PAL.ink0);
    if (h === 'captain') { rect(c, x - 1, top, 3, 2, PAL.brass1); rect(c, x - hw + 1, top - 2, w - 2, 1, PAL.paper); } else rect(c, x - 2, top, 4, 2, PAL.brass1);
  }
}

// en liten silhuett med en ledtråd om saken (morgondagens kö)
export function silhouette(c, x, y, s = 7) {
  ellipse(c, x, y - s, Math.round(s * 1.2), s, PAL.rain0); disc(c, x, y - s * 2.2, s * 0.9, PAL.rain0);
}
