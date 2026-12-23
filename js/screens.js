// Skärmarna och rutorna: överraden, flikraden (Verkstad, Gatan, Butik, Mer), gatan, butiken, «Mer» och rutorna
// (dagens belöning, startpaketet, verktyget som fattas, belöningar, dagens slut, notisfrågan, guiden, kompisar,
// fler spel och tack-korten). Allt ritas som mässingsskyltar och etiketter på trälådor.
import { V, PAL, SHADOW, rect, px, disc, ball, ellipse, line, glow, rainfall, dither, panel, icon, label, sprite, snowing } from './gfx.js';
import { text, para, wrap, textW, LINE } from './font.js';
import { button, iconButton, hit, modal, scroll, endScroll, scrollTo, dot } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, LANG_NAMES, nextLang } from './i18n.js';
import { play, setMusic, setSfx, musicOn, soundOn } from './sound.js';
import { person, silhouette } from './people.js';
import { thumb } from './items.js';
import { toolIcon, repair } from './steps.js';
import { TOOLS, ITEM_INFO, PEOPLE, SHOPS, GIFTS, MORE, GLUE_COST, WINTER_GOAL, DECOR, WISH_PRIZE, COLLECTIONS, TROPHIES } from './data.js';
import { buyDecor, S, persist, hasTool, buyTool, buyGlue, nextShop, canRenovate, renovate, streakNow, giftReady, takeGift, freezeLeft, owns, PRODUCTS, ORDER, giftBonus, delar, delKrav, nastaDel, nick, rollNick, today, capacity, wishes, wishDef, wishesDone, gataNu, decorLocked, collProgress, collsDone } from './state.js';
import { buy, restore, priceText, canBuy, available } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { drawWorkshop, W, pstar, trophyIcon } from './workshop.js';
import { GC } from './gamecenter.js';

const openUrl = (u) => { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
export const toolName = (id) => L(TOOLS.find((t) => t.id === id)?.name || ['?', '?']);
export const productName = (k) => L({ verktygslada: ['The Toolbox', 'Verktygslådan'], arbetsbank: ['Extra Workbench', 'Extra arbetsbänk'], startpaket: ['Starter Pack', 'Startpaket'], guldlim5: ['Five tubes of gold glue', 'Fem tuber guldlim'], stationspaket: ['The Station Pack', 'Stationspaketet'], lyxinredning: ['Luxury Decor', 'Lyxinredningen'], allt: ['Everything', 'Allt'] }[k] || ['?', '?']);
const productAbout = (k) => L({
  verktygslada: ['The soldering iron and the sewing machine right away. Radios and teddy bears can be mended days earlier.', 'Lödkolven och symaskinen direkt. Radioapparater och nallar kan lagas flera dagar tidigare.'],
  arbetsbank: ['A second bench: two more customers every day, and it does the final polish for you.', 'En andra bänk: två kunder till varje dag, och den putsar åt dig.'],
  startpaket: ['500 coins, 3 tubes of gold glue and a rare spare part.', '500 mynt, 3 tuber guldlim och en sällsynt reservdel.'],
  guldlim5: ['Five tubes for china and porcelain.', 'Fem tuber till porslin.'],
  stationspaket: ['1,000 coins, 3 rare spare parts and a model railway.', '1 000 mynt, 3 sällsynta reservdelar och en modelljärnväg.'],
  lyxinredning: ['Velvet wallpaper, an aquarium and a globe lamp. Only in this pack.', 'Sammetstapet, akvarium och globlampa. Finns bara i det här paketet.'],
  allt: ['Toolbox, workbench, all decor, 3,000 coins, 6 rare parts, 10 gold glue.', 'Verktygslådan, bänken, all inredning, 3 000 mynt, 6 reservdelar, 10 guldlim.'],
}[k] || ['', '']);

// ---------- överraden ----------
export function drawHud(c) {
  const y = V.top, x = V.cx, w = V.cw;
  // HUD-bandet i trä: ljus överkant, mörk underkant, skugga under (Drömgården-UI)
  rect(c, 0, 0, V.W, y + 25, PAL.wood3); rect(c, 0, y + 1, V.W, 1, PAL.wood2); rect(c, 0, y + 22, V.W, 2, PAL.wood4); rect(c, 0, y + 24, V.W, 1, PAL.ink0); rect(c, 0, y + 25, V.W, 2, SHADOW);
  text(c, L(['Day {0}', 'Dag {0}'], S.day), x + 6, y + 8, { color: PAL.cream });
  let cx = x + 6 + textW(L(['Day {0}', 'Dag {0}'], S.day)) + 8;
  // mynträknaren: räknas upp när mynten landar (G.coinFrom sätts av betalningen och gåvan) och studsar
  if (G.coinFrom != null && G.coinShow == null) { G.coinShow = G.coinFrom; G.coinT = G.t + (G.coinDelay ?? 0.55); }
  G.coinDelay = null;
  G.coinFrom = null;
  let shown = S.coins, bump = 0;
  if (G.coinShow != null) {
    if (G.t > G.coinT) G.coinShow = Math.min(S.coins, G.coinShow + Math.max(1, Math.ceil((S.coins - G.coinShow) * 0.18)));
    shown = G.coinShow; bump = G.t > G.coinT && shown < S.coins ? (Math.floor(G.t * 20) % 2) : 0;
    if (shown >= S.coins) G.coinShow = null;
  }
  icon(c, 'coin', cx, y + 4 - bump); text(c, String(shown), cx + 17, y + 8 - bump, { color: bump ? PAL.paper : PAL.brass0 }); cx += 20 + textW(String(S.coins)) + 4;
  if (S.rare > 0) { icon(c, 'rare', cx, y + 4); text(c, String(S.rare), cx + 17, y + 8, { color: PAL.teal0 }); cx += 22 + textW(String(S.rare)); }
  if (S.glue > 0 || hasTool('guldlim')) { icon(c, 'glue', cx, y + 4); text(c, String(S.glue), cx + 15, y + 8, { color: PAL.lamp1 }); cx += 20 + textW(String(S.glue)); }
  const sn = streakNow();
  icon(c, 'flame', x + w - 58, y + 4, { alpha: sn ? 1 : 0.4 }); text(c, String(sn), x + w - 41, y + 8, { color: sn ? PAL.lamp1 : PAL.ink4 });
  hit(x + w - 60, y, 30, 24, () => G.show('streak'));
  iconButton(c, x + w - 26, y + 2, 'gift', () => G.show('gift'), { size: 20, dot: giftReady(), on: giftReady() });
}
// ---------- flikraden ----------
const TABS = [['workshop', 'workshop', ['Workshop', 'Verkstad']], ['lane', 'lane', ['Lane', 'Gatan']], ['shop', 'shop', ['Shop', 'Butik']], ['more', 'menu', ['More', 'Mer']]];
export function drawTabs(c) {
  const y = V.H - V.bot - 32, tw = V.cw / 4;
  rect(c, 0, y - 1, V.W, V.H - y + 1, PAL.wood3); rect(c, 0, y - 1, V.W, 1, PAL.ink0); rect(c, 0, y, V.W, 1, PAL.wood2);
  TABS.forEach(([id, ic, name], i) => {
    const bx = Math.round(V.cx + i * tw + 2), on = G.screen === id;
    const d = id === 'lane' ? canRenovate() : id === 'shop' ? TOOLS.some((t) => t.cost && !hasTool(t.id) && S.coins >= t.cost) && !S.seen['afford_' + TOOLS.find((t) => t.cost && !hasTool(t.id) && S.coins >= t.cost)?.id] : false;
    button(c, bx, y + 3, Math.round(tw) - 4, 26, '', () => { if (G.screen !== id) { G.go(id, id === 'shop' ? { from: 'flik' } : null); if (id === 'shop') { const t = TOOLS.find((q) => q.cost && !hasTool(q.id) && S.coins >= q.cost); if (t) { S.seen['afford_' + t.id] = 1; persist(); } } } }, { kind: on ? 'lamp' : 'wood', dot: d, noRivets: true });
    icon(c, ic, bx + Math.round(tw / 2) - 10, y + 5);
    text(c, L(name), bx + Math.round(tw / 2) - 2, y + 19, { align: 'c', color: on ? PAL.ink0 : PAL.cream2 });
    // «Nytt» (1.3): på Gatan tills spelaren har tittat på Stationen, i Butiken tills de nya köpen har setts
    if ((id === 'lane' && S.seen.nyttGata === 1) || (id === 'shop' && S.seen.nyttButik !== 1 && S.repaired > 0)) nyttTag(c, bx + Math.round(tw) - 24, y - 4);
  });
}
export function nyttTag(c, x, y) {
  const s = L(['NEW', 'NYTT']), w = textW(s) + 6;
  rect(c, x - 1, y - 1, w + 2, 11, PAL.ink0); rect(c, x, y, w, 9, PAL.red1); rect(c, x, y, w, 1, PAL.red0);
  text(c, s, x + 3, y + 1, { color: PAL.paper });
}

// ---------- gatan: butikerna från verkstaden bort mot fyren ----------
// Husen i Drömgården-stilen: tegeltak i rader med takfot som skuggar väggen, vägg i mönstrat material (puts med
// stenfot, eller brädor), spröjsade fönster med gult ljus eller blå reflex, blomlåda, dörr och en lykta vid foten.
// Stängda hus är grå-bruna med brädor för fönstren. Allt ritas med PAL.ink0 som kontur och får sel-out via sprite().
const ramp = (hex, f) => { const n = parseInt(hex.slice(1), 16); const k = (v) => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => k(v).toString(16).padStart(2, '0')).join(''); };
export function facade(c, shop, x, y, w, h, state, t, frac = 0) {
  if (c.__z) return;
  sprite(c, Math.round(x), Math.round(y), w + 24, h + 36, 12, 24, (g, ax, ay) => drawFacade(g, shop, ax, ay, w, h, state, t, frac));
  // skenet från fönster och lykta ovanpå (utan kontur)
  const open = state === 'open', lit = open ? 4 : Math.round(frac * 4);
  if (shop.id !== 'fyren') for (let i = 0; i < lit; i++) glow(c, x + 6 + (i % 2) * (w - 26) + 7, y + 30 + Math.floor(i / 2) * 15 + 5, 12, PAL.lamp1, 0.7);
  if (open && shop.id !== 'fyren') glow(c, x + w - 4, y + h - 22, 14, PAL.lamp1, 0.9);
  if (open && shop.id === 'fyren') { const tw = Math.round(w * 0.36), tx = x + Math.round((w - tw) / 2); glow(c, tx + tw / 2, y + 7, 40, PAL.lamp0, 1.6); const a = t * 1.2; c.save(); c.globalAlpha = 0.22; c.fillStyle = PAL.lamp0; c.beginPath(); c.moveTo(tx + tw / 2, y + 7); c.lineTo(tx + tw / 2 + Math.cos(a) * 120, y + 7 + Math.sin(a) * 14 - 6); c.lineTo(tx + tw / 2 + Math.cos(a) * 120, y + 7 + Math.sin(a) * 14 + 6); c.fill(); c.restore(); }
}
function drawFacade(c, shop, x, y, w, h, state, t, frac) {
  const open = state === 'open', K = PAL.ink0;
  const wall = open ? shop.col : '#a09484', roof = open ? shop.roof : '#6a5e58';
  // markskugga
  ellipse(c, x + w / 2, y + h + 1, w / 2 + 4, 3, SHADOW);
  if (shop.id === 'fyren') {
    const tw = Math.round(w * 0.36), tx = x + Math.round((w - tw) / 2);
    rect(c, tx - 1, y + 10, tw + 2, h - 10, K);
    for (let i = 0; i < h - 12; i++) rect(c, tx + Math.round(i * 0.08), y + 11 + i, tw - Math.round(i * 0.16), 1, Math.floor(i / 8) % 2 ? (open ? PAL.red1 : '#8a7a70') : (open ? PAL.paper : '#b0a898'));
    rect(c, tx - 5, y + 1, tw + 10, 12, K); rect(c, tx - 4, y + 2, tw + 8, 10, open ? PAL.lamp0 : '#8a8278'); rect(c, tx - 4, y + 7, tw + 8, 1, K);
    rect(c, tx + 1, y - 4, tw - 2, 6, K); rect(c, tx + 2, y - 3, tw - 4, 4, PAL.red2);
    rect(c, tx + Math.round(tw / 2) - 3, y + h - 12, 6, 11, K); rect(c, tx + Math.round(tw / 2) - 2, y + h - 11, 4, 10, open ? PAL.wood2 : '#8a8278');
    if (state === 'next') for (let i = 0; i < Math.round(frac * 6); i++) rect(c, tx + 3 + (i % 2) * (tw - 9), y + 20 + Math.floor(i / 2) * 12, 3, 4, PAL.lamp1);
    return;
  }
  // väggen: puts med en stenfot (öppna) eller grå puts (stängda)
  rect(c, x, y + 10, w, h - 10, K); rect(c, x + 1, y + 11, w - 2, h - 12, wall);
  for (let yy = y + 16; yy < y + h - 10; yy += 7) for (let xx = x + 3 + ((yy - y) % 14 ? 0 : 5); xx < x + w - 6; xx += 11) rect(c, xx, yy, 3, 1, ramp(wall, -0.1));
  rect(c, x + 1, y + h - 9, w - 2, 8, open ? '#b0a898' : '#8a8278');
  for (let xx = x + 1, n = 0; xx < x + w - 1; xx += 8, n++) { rect(c, xx, y + h - 9 + (n % 2) * 4, 1, 4, '#645e58'); }
  rect(c, x + 1, y + h - 9, w - 2, 1, '#d8d0c0'); rect(c, x + 1, y + h - 5, w - 2, 1, '#645e58');
  // taket: tegel i rader med ljus överkant, takfot som skuggar väggen, skorsten
  rect(c, x + w - 24, y - 6, 8, 12, K); rect(c, x + w - 23, y - 5, 6, 11, '#c8503e'); rect(c, x + w - 23, y - 5, 6, 1, '#e8705a');
  for (let i = 0; i < 12; i++) rect(c, x + 6 - i * 0.6, y + i - 1, w - 12 + i * 1.2, 1, i === 0 ? K : i % 3 === 1 ? ramp(roof, 0.28) : i % 3 === 0 ? ramp(roof, -0.22) : roof);
  for (let i = 0; i < 4; i++) for (let xx = x + 8 + (i % 2) * 4; xx < x + w - 8; xx += 8) rect(c, xx - i * 2, y + i * 3 + 1, 1, 2, ramp(roof, -0.25));
  rect(c, x - 2, y + 10, w + 4, 2, K); rect(c, x - 1, y + 10, w + 2, 1, ramp(roof, -0.3));
  // snö på taket under Vinterveckan
  if (snowing()) { for (let i = 0; i < 3; i++) rect(c, x + 6 - i * 0.6, y + i, w - 12 + i * 1.2, 1, i === 2 ? '#d8e4ec' : '#fff8ec'); for (let xx = x + 8; xx < x + w - 8; xx += 9) rect(c, xx, y + 3, 3, 1, '#fff8ec'); }
  rect(c, x + 1, y + 12, w - 2, 2, ramp(wall, -0.28));
  if (!open && shop.id !== 'verkstad') { // rök syns bara över öppna hus
  } else { const k = (t * 0.4) % 1; c.save(); c.globalAlpha = 0.55 * (1 - k); ellipse(c, x + w - 20 + k * 4, y - 9 - k * 10, 2 + k * 2, 2 + k, '#f0e4cc'); c.restore(); }
  // skylten: en träskylt
  const sw = Math.min(w - 14, 70), sx = x + Math.round((w - sw) / 2);
  rect(c, sx, y + 15, sw, 11, K); rect(c, sx + 1, y + 16, sw - 2, 9, open ? shop.sign : '#b0a898'); rect(c, sx + 1, y + 16, sw - 2, 1, open ? ramp(shop.sign, 0.4) : '#d8d0c0');
  if (open) text(c, L(shop.name).replace(/^(The |)/, ''), x + w / 2, y + 17, { align: 'c', color: shop.sign === '#3e2c2c' ? PAL.brass0 : PAL.ink1 });
  // fönstren: spröjs, gult ljus eller blå reflex; stängda har brädor för
  const nWin = 4, lit = open ? nWin : Math.round(frac * nWin);
  for (let i = 0; i < nWin; i++) {
    const wx = x + 6 + (i % 2) * (w - 26), wy = y + 30 + Math.floor(i / 2) * 15;
    rect(c, wx - 1, wy - 1, 16, 13, K); rect(c, wx, wy, 14, 11, PAL.paper);
    if (i < lit) { rect(c, wx + 1, wy + 1, 12, 9, PAL.lamp1); rect(c, wx + 1, wy + 1, 12, 3, PAL.lamp0); }
    else { rect(c, wx + 1, wy + 1, 12, 9, open ? PAL.rain3 : '#4e5a64'); rect(c, wx + 2, wy + 2, 2, 1, PAL.rain5); rect(c, wx + 2, wy + 3, 1, 2, PAL.rain5); }
    rect(c, wx + 7, wy + 1, 1, 9, PAL.paper); rect(c, wx + 1, wy + 5, 12, 1, PAL.paper);
    if (!open && i >= lit) { rect(c, wx - 2, wy + 2, 18, 3, K); rect(c, wx - 1, wy + 3, 16, 1, PAL.wood1); rect(c, wx - 2, wy + 7, 18, 3, K); rect(c, wx - 1, wy + 8, 16, 1, PAL.wood2); }
    // blomlåda under de nedre fönstren
    if (open && i >= 2) { rect(c, wx - 1, wy + 12, 16, 4, K); rect(c, wx, wy + 13, 14, 2, PAL.wood2); for (let f = 0; f < 4; f++) { rect(c, wx + 1 + f * 4, wy + 10, 2, 2, [PAL.red1, PAL.lamp1, PAL.rose1, PAL.paper][(f + i) % 4]); rect(c, wx + 2 + f * 4, wy + 12, 1, 1, PAL.grn2); } }
  }
  // dörren (två rutor hög) med markis
  const dw = 14, dx = x + Math.round(w / 2 - dw / 2), dy = y + h - 24;
  rect(c, dx - 1, dy - 1, dw + 2, 24, K); rect(c, dx, dy, dw, 23, open ? PAL.wood2 : '#8a8278'); rect(c, dx, dy, dw, 1, open ? PAL.wood1 : '#b0a898'); rect(c, dx + dw - 2, dy, 1, 23, open ? PAL.wood3 : '#645e58');
  if (open) { rect(c, dx + 2, dy + 3, dw - 4, 7, PAL.lamp1); rect(c, dx + 2, dy + 3, dw - 4, 2, PAL.lamp0); rect(c, dx + dw - 4, dy + 13, 2, 2, PAL.brass1); }
  else { rect(c, dx - 2, dy + 8, dw + 4, 3, K); rect(c, dx - 1, dy + 9, dw + 2, 1, PAL.wood1); }
  if (open) { rect(c, dx - 7, dy - 6, dw + 14, 5, K); for (let i = 0; i < 6; i++) rect(c, dx - 6 + i * 4, dy - 5, 4, 3, i % 2 ? PAL.paper : shop.roof); rect(c, dx - 6, dy - 2, dw + 12, 1, ramp(shop.roof, -0.3)); }
  // lyktan vid dörren
  if (open) { rect(c, x + w - 6, y + h - 26, 3, 6, K); rect(c, x + w - 5, y + h - 25, 1, 4, PAL.lamp0); rect(c, x + w - 5, y + h - 20, 1, 19, PAL.ink1); }
}
export function drawLane(c, dt) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x = V.cx, w = V.cw;
  rect(c, 0, top, V.W, bot - top, PAL.rain1);
  rainfall(c, 0, top, V.W, bot - top, G.t, 0.35);
  const rowH = 86, n = SHOPS.length;
  // Hamnen (rapportens s2): butikerna med hamn ligger ovanför fyren, med vatten, en brygga och en skylt emellan
  // Stationen (1.3): butikerna med sta ligger ovanför hamnen, med perrong och räls och en egen skylt emellan
  const firstH = SHOPS.findIndex((q) => q.hamn), GAP = firstH >= 0 ? 30 : 0;
  const firstS = SHOPS.findIndex((q) => q.sta), GAP2 = firstS >= 0 ? 30 : 0, lastH = firstS >= 0 ? firstS - 1 : n - 1;
  const contentH = (n + 1) * rowH + 30 + GAP + GAP2;
  const off = scroll(c, 'lane', 0, top, V.W, bot - top, contentH);
  const rowY = (i) => top + 20 + (n - 1 - i) * rowH + (firstH >= 0 && i < firstH ? GAP : 0) + (firstS >= 0 && i < firstS ? GAP2 : 0) - off;
  if (G.screen === 'lane' && S.seen.nyttGata === 1) { S.seen.nyttGata = 2; persist(); }
  // kullerstensgatan i mitten
  for (let yy = top - (off % 8) - 8, r = Math.floor(off / 8); yy < bot; yy += 8, r++) for (let xx = x + w / 2 - 16 + (r % 2) * 4; xx < x + w / 2 + 14; xx += 8) { rect(c, xx, yy, 7, 6, PAL.rain0); rect(c, xx, yy, 6, 5, PAL.rain3); rect(c, xx, yy, 6, 1, PAL.rain4); rect(c, xx + 5, yy + 1, 1, 4, PAL.rain2); }
  if (firstH >= 0) {
    // vattnet och bryggan bakom hamnens butiker
    const h0 = Math.max(top, rowY(lastH) - 20), h1 = Math.min(bot, rowY(firstH) + rowH + 4);
    if (h1 > h0) {
      rect(c, 0, h0, V.W, h1 - h0, PAL.rain0);
      for (let yy = h0 + ((Math.floor(G.t * 6) + off) % 10); yy < h1; yy += 10) for (let xx = (yy * 7) % 23; xx < V.W; xx += 23) rect(c, xx, yy, 6, 1, PAL.rain2);
      rect(c, x + w / 2 - 16, h0, 32, h1 - h0, PAL.wood3);
      for (let yy = h0 - ((off) % 6); yy < h1; yy += 6) { if (yy < h0) continue; rect(c, x + w / 2 - 15, yy, 30, 4, PAL.wood2); rect(c, x + w / 2 - 15, yy, 30, 1, PAL.wood1); }
    }
  }
  if (firstS >= 0) {
    // perrongen: tegel i rött och brunt, och rälsen med syllar där kullerstenen gick
    const s0 = Math.max(top, rowY(n - 1) - 20), s1 = Math.min(bot, rowY(firstS) + rowH + 4);
    if (s1 > s0) {
      rect(c, 0, s0, V.W, s1 - s0, '#5e4440');
      for (let yy = s0 - ((off) % 6), r = 0; yy < s1; yy += 6, r++) { if (yy < s0) continue; for (let xx = (r % 2) * 6 - 6; xx < V.W; xx += 12) { rect(c, xx, yy, 11, 5, '#74524a'); rect(c, xx, yy, 11, 1, '#8a6458'); } }
      const rx = x + w / 2 - 16;
      rect(c, rx, s0, 32, s1 - s0, PAL.ink1);
      for (let yy = s0 - (off % 7); yy < s1; yy += 7) { if (yy < s0) continue; rect(c, rx + 2, yy, 28, 3, PAL.wood3); rect(c, rx + 2, yy, 28, 1, PAL.wood2); }
      rect(c, rx + 6, s0, 2, s1 - s0, PAL.grey1); rect(c, rx + 24, s0, 2, s1 - s0, PAL.grey1); rect(c, rx + 6, s0, 1, s1 - s0, PAL.grey0); rect(c, rx + 24, s0, 1, s1 - s0, PAL.grey0);
      // ett litet ånglok som tuffar längs rälsen när Stationshuset är öppet
      if (S.open.station) {
        const ly = s0 + ((G.t * 18) % Math.max(1, s1 - s0 + 40)) - 20;
        if (ly > s0 - 20 && ly < s1) { rect(c, rx + 4, ly, 24, 18, PAL.ink0); rect(c, rx + 5, ly + 1, 22, 16, PAL.grn2); rect(c, rx + 5, ly + 1, 22, 3, PAL.grn1); rect(c, rx + 12, ly - 4, 8, 5, PAL.ink0); rect(c, rx + 9, ly + 6, 14, 6, PAL.lamp1); for (let i = 0; i < 2; i++) { const k = (G.t * 1.5 + i / 2) % 1; c.save(); c.globalAlpha = 0.6 * (1 - k); disc(c, rx + 16 + Math.sin(k * 6) * 3, ly - 6 - k * 16, 2 + k * 3, PAL.paper); c.restore(); } }
      }
    }
  }
  // överst fyren, nederst verkstaden
  for (let i = n - 1; i >= -1; i--) {
    const yy = rowY(i);
    if (yy > bot || yy + rowH < top) continue;
    const left = i % 2 === 0, fx = left ? x + 6 : x + w - 102, ix = left ? x + 112 : x + 6, iw = w - 118;
    if (i === -1) {
      // verkstaden
      facade(c, { id: 'verkstad', name: ['Your workshop', 'Din verkstad'], col: PAL.wood1, roof: PAL.lamp3, sign: PAL.brass1 }, fx, yy, 96, 70, 'open', G.t);
      panel(c, ix, yy + 6, iw, 58, 'paper');
      text(c, L(['Your workshop', 'Din verkstad']), ix + 6, yy + 12, { color: PAL.ink1 });
      para(c, L(['{0} things mended so far.', '{0} saker lagade hittills.'], S.repaired), ix + 6, yy + 24, iw - 10, { color: PAL.ink3 });
      continue;
    }
    const sh = SHOPS[i], open = !!S.open[sh.id], isNext = i === S.shopIdx;
    const ren = G.renov && G.renov.id === sh.id ? Math.min(1, (G.t - G.renov.t0) / 2.4) : -1;
    if (ren >= 0) renovating(c, sh, fx, yy, ren);
    else facade(c, sh, fx, yy, 96, 70, open ? 'open' : isNext ? 'next' : 'locked', G.t, isNext ? S.shopProg / sh.need : 0);
    panel(c, ix, yy + 2, iw, 70, open ? 'paper' : isNext ? 'paper' : 'dark');
    text(c, L(sh.name), ix + 6, yy + 8, { color: open || isNext ? PAL.ink1 : PAL.ink3 });
    if (open) { icon(c, 'check', ix + iw - 20, yy + 4); para(c, L(sh.about), ix + 6, yy + 20, iw - 12, { color: PAL.ink3 }); const who = Object.entries(PEOPLE).find(([, p]) => p.home === sh.id); if (who) person(c, who[0], ix + iw - 16, yy + 66, { s: 6, t: G.t, mood: 'glad' }); }
    else if (isNext) {
      const prog = Math.min(sh.need, S.shopProg);
      text(c, L(['Mended: {0}/{1}', 'Lagat: {0}/{1}'], prog, sh.need), ix + 6, yy + 20, { color: PAL.ink3 });
      const bw = iw - 12; rect(c, ix + 6, yy + 31, bw, 6, PAL.ink0); rect(c, ix + 7, yy + 32, Math.round((bw - 2) * prog / sh.need), 4, PAL.lamp2);
      // renoveringen betalas i delar: ljusa streck i mätaren visar var nästa del kan göras, grönt är det som är klart
      const nd = nastaDel(), ready = nd.kvar === 0, cost = `${nd.kost}` + (nd.sista && sh.rare ? ` + ${sh.rare}` : '');
      if (S.shopSteg) rect(c, ix + 7, yy + 32, Math.round((bw - 2) * Math.min(prog, delKrav(sh, S.shopSteg)) / sh.need), 4, PAL.grn1);
      for (let j = 1; j < delar(sh); j++) rect(c, ix + 7 + Math.round((bw - 2) * delKrav(sh, j) / sh.need), yy + 32, 1, 4, PAL.cream2);
      button(c, ix + 4, yy + 44, iw - 8, 22, ready ? L(['Renovate · {0}', 'Renovera · {0}'], cost) : L(['{0} more to mend', '{0} kvar att laga'], nd.kvar), () => doRenovate(), { kind: canRenovate() ? 'lamp' : 'dark', icon: ready ? 'coin' : null, disabled: !canRenovate(), onDisabled: () => { play('fel'); if (ready && S.coins < nd.kost) window.balans8?.valutaSlut(); say1(!ready ? L(['Mend more things in the workshop first.', 'Laga fler saker i verkstaden först.']) : S.coins < nd.kost ? L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']) : L(['You need a rare spare part. Special orders and daily gifts give them.', 'Du behöver en sällsynt reservdel. Specialbeställningar och dagens gåva ger sådana.']), 'bad'); } });
      if (sh.rare) icon(c, 'rare', ix + iw - 22, yy + 16);
    } else { icon(c, 'lock', ix + iw - 20, yy + 4); para(c, L(['Opens after {0}.', 'Öppnar efter {0}.'], L(SHOPS[i - 1].name).toLowerCase()), ix + 6, yy + 22, iw - 12, { color: PAL.ink4 }); }
  }
  if (firstH >= 0) {
    // skylten mellan fyren och hamnen
    const yb = rowY(firstH) + rowH - 6;
    if (yb > top - 30 && yb < bot) {
      const msg = S.open.fyren ? L(['The Harbour', 'Hamnen']) : L(['The Harbour · opens when the lighthouse shines', 'Hamnen · öppnar när fyren lyser']);
      const bw = textW(msg) + 30; panel(c, V.W / 2 - bw / 2, yb + 4, bw, 18, 'wood');
      // ett litet ankare i pixlar
      const ax = V.W / 2 - bw / 2 + 8, ay = yb + 7;
      rect(c, ax + 3, ay, 2, 10, PAL.brass1); rect(c, ax, ay + 2, 8, 2, PAL.brass1); rect(c, ax, ay + 8, 2, 3, PAL.brass1); rect(c, ax + 6, ay + 8, 2, 3, PAL.brass1); rect(c, ax + 1, ay + 10, 6, 2, PAL.brass1); disc(c, ax + 4, ay - 1, 1.5, PAL.brass1);
      text(c, msg, ax + 13, yb + 9, { color: PAL.paper });
    }
  }
  if (firstS >= 0) {
    // skylten mellan hamnen och Stationen, med ett litet lok och «NYTT» tills första butiken där har öppnat
    const yb = rowY(firstS) + rowH - 6;
    if (yb > top - 30 && yb < bot) {
      const msg = S.open[SHOPS[lastH].id] ? L(['The Station', 'Stationen']) : L(['The Station · opens after {0}', 'Stationen · öppnar efter {0}'], L(SHOPS[lastH].name).toLowerCase());
      const bw = textW(msg) + 30; panel(c, V.W / 2 - bw / 2, yb + 4, bw, 18, 'wood');
      const ax = V.W / 2 - bw / 2 + 7, ay = yb + 8;
      rect(c, ax, ay + 2, 10, 6, PAL.grn1); rect(c, ax + 6, ay, 4, 3, PAL.grn1); rect(c, ax + 1, ay - 1, 2, 3, PAL.grey1); disc(c, ax + 2, ay + 9, 1.5, PAL.brass1); disc(c, ax + 8, ay + 9, 1.5, PAL.brass1);
      text(c, msg, ax + 14, yb + 9, { color: PAL.paper });
      if (!S.open[SHOPS[firstS].id]) nyttTag(c, V.W / 2 + bw / 2 - 14, yb - 2);
    }
  }
  endScroll(c);
  // Vinterveckan: en skylt överst på gatan med hur många vintersaker som är lagade
  if (snowing()) {
    const n = Math.min(WINTER_GOAL, S.winterN | 0), msg = S.winterPrize ? L(['Winter week: the winter lantern is lit!', 'Vinterveckan: vinterlyktan lyser!']) : L(['Winter week: {0}/{1} winter things mended', 'Vinterveckan: {0}/{1} vintersaker lagade'], n, WINTER_GOAL);
    const bw = textW(msg) + 16; panel(c, V.W / 2 - bw / 2, top + 4, bw, 15, 'brass'); text(c, msg, V.W / 2, top + 8, { align: 'c', color: PAL.ink0 });
  }
  if (!G.data?.scrolled) { G.data = { ...(G.data || {}), scrolled: 1 }; scrollTo('lane', Math.max(0, (n - 1 - Math.min(S.shopIdx, n - 1)) * rowH + (firstH >= 0 && S.shopIdx < firstH ? GAP : 0) + (firstS >= 0 && S.shopIdx < firstS ? GAP2 : 0) - 40)); }
}
function doRenovate() {
  const sh = renovate();
  if (!sh) return;
  if (sh.etapp) {
    play('butik_oppnar'); G.st8('butik_del');
    say1(L(['{0}: part {1} of {2} is renovated!', '{0}: del {1} av {2} är renoverad!'], L(sh.sh.name), sh.etapp, sh.av), 'good');
    return;
  }
  play('butik_oppnar');
  G.st8('butik_' + sh.id);
  // först renoveras huset på gatan (2,4 s), sedan rutan
  G.renov = { id: sh.id, t0: G.t, sh };
}
// renoveringen: brädorna faller, väggen får färg nerifrån och upp, fönstren tänds ett i taget och skylten svänger
function renovating(c, sh, x, y, k) {
  const w = 96, h = 70;
  const paint = Math.max(0, Math.min(1, (k - 0.2) / 0.45));
  facade(c, sh, x, y, w, h, 'next', G.t, Math.max(0, Math.min(1, (k - 0.45) / 0.45)));
  if (paint > 0) {
    const ph = Math.round((h + 14) * paint);
    c.save(); c.beginPath(); c.rect(x - 14, y + h + 4 - ph, w + 28, ph + 10); c.clip();
    facade(c, sh, x, y, w, h, 'open', G.t);
    c.restore();
    if (paint < 1) rect(c, x - 2, y + h + 4 - ph, w + 4, 1, PAL.lamp0);
  }
  // brädor som faller från fönstren
  if (k < 0.35) for (let i = 0; i < 4; i++) { const wx = x + 6 + (i % 2) * (w - 26), wy = y + 30 + Math.floor(i / 2) * 15, f = Math.max(0, k * 3 - i * 0.12); if (f <= 0) continue; c.save(); c.globalAlpha = Math.max(0, 1 - f); rect(c, wx - 2 + f * 6 * (i % 2 ? 1 : -1), wy + 2 + f * f * 40, 18, 3, PAL.ink0); rect(c, wx - 1 + f * 6 * (i % 2 ? 1 : -1), wy + 3 + f * f * 40, 16, 1, PAL.wood1); c.restore(); }
  // skylten svänger in när allt är klart
  if (k >= 0.85) { const sw = Math.round(Math.sin((k - 0.85) * 40) * (1 - k) * 12); rect(c, x + w / 2 - 20 + sw, y + 13, 40, 1, PAL.lamp0); }
  for (let i = 0; i < 6; i++) if (k > 0.4) { const a = G.t * 3 + i; rect(c, x + w / 2 + Math.cos(a) * 40 * k, y + 30 + Math.sin(a) * 20 * k, 2, 2, [PAL.lamp1, PAL.brass0, PAL.paper][i % 3]); }
  if (k >= 1 && G.renov) { const r0 = G.renov.sh; G.renov = null; G.onRenovated?.(r0); }
}

// ---------- butiken ----------
export function drawShop(c) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x = V.cx + 4, w = V.cw - 8;
  rect(c, 0, top, V.W, bot - top, PAL.wood3);
  for (let yy = top; yy < bot; yy += 10) rect(c, 0, yy, V.W, 1, PAL.wood4);
  const mark = G.data?.mark, pitch = G.data?.pitch;
  const tools = TOOLS.filter((t) => t.cost);
  const rowH = 48, pitchH = pitch ? 30 : 0;
  const contentH = pitchH + 18 + tools.length * rowH + rowH + 26 + 22 + DECOR.length * rowH + ORDER.length * 90 + 70;
  const off = scroll(c, 'shop', 0, top, V.W, bot - top, contentH);
  let y = top + 4 - off;
  if (pitch) { panel(c, x, y, w, 26, 'brass'); para(c, pitch, x + 8, y + 5, w - 16, { color: PAL.ink0 }); y += pitchH; }
  heading(c, L(['Tools for coins', 'Verktyg för mynt']), x, y); y += 16;
  for (const t of tools) {
    const own = hasTool(t.id), hl = mark === t.id && Math.sin(G.t * 6) > 0;
    panel(c, x, y, w, rowH - 4, own ? 'paper' : 'crate');
    if (!own) label(c, x + 4, y + 4, w - 84, rowH - 10);
    toolIcon(c, t.id, x + 8, y + 9);
    text(c, L(t.name), x + 28, y + 7, { color: PAL.ink1 });
    para(c, L(t.about), x + 28, y + 17, w - 116, { color: PAL.ink3, lh: 9 });
    if (own) text(c, '✓ ' + L(['Owned', 'Ägs']), x + w - 8, y + 13, { align: 'r', color: PAL.grn2 });
    else button(c, x + w - 76, y + 7, 70, 22, String(t.cost), () => { if (buyTool(t.id)) { play('kop'); G.st8('verktyg_' + t.id); G.show('reward', { tool: t.id, title: L(t.name), body: L(t.about) }); } else { play('fel'); window.balans8?.valutaSlut(); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); } }, { kind: S.coins >= t.cost ? 'lamp' : 'dark', icon: 'coin' });
    if (hl) { rect(c, x - 2, y - 2, w + 4, 1, PAL.lamp1); rect(c, x - 2, y + rowH - 4, w + 4, 1, PAL.lamp1); }
    y += rowH;
  }
  // guldlim i tuber
  panel(c, x, y, w, rowH - 4, 'crate'); label(c, x + 4, y + 4, w - 84, rowH - 10);
  icon(c, 'glue', x + 8, y + 9);
  text(c, L(['Tube of gold glue', 'Tub guldlim']) + `  (${S.glue})`, x + 28, y + 7, { color: PAL.ink1 });
  para(c, L(['One tube mends one piece of china.', 'En tub lagar en sak av porslin.']), x + 28, y + 17, w - 116, { color: PAL.ink3, lh: 9 });
  button(c, x + w - 76, y + 7, 70, 22, String(GLUE_COST), () => { if (buyGlue()) play('kop'); else { play('fel'); window.balans8?.valutaSlut(); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); } }, { kind: S.coins >= GLUE_COST ? 'lamp' : 'dark', icon: 'coin' });
  y += rowH + 6;
  // inredningen för mynt
  heading(c, L(['Decorate the workshop', 'Inred verkstaden']), x, y); y += 16;
  for (const d of DECOR) {
    if (d.iap && !S.decor[d.id] && decorLocked(d) && !available(d.iap)) continue;
    const own = !!S.decor[d.id], on = d.tapet ? S.decor.tapet === d.id : own;
    panel(c, x, y, w, rowH - 4, own ? 'paper' : 'crate');
    if (!own) label(c, x + 4, y + 4, w - 84, rowH - 10);
    if (d.tapet) { rect(c, x + 8, y + 9, 16, 16, PAL.ink0); for (let i = 0; i < 7; i++) rect(c, x + 9 + i * 2, y + 10, 2, 14, d.tapet[i % 2]); } else decorIcon(c, d.id, x + 8, y + 9);
    text(c, L(d.name), x + 28, y + 7, { color: PAL.ink1 });
    para(c, L(d.about), x + 28, y + 17, w - 116, { color: PAL.ink3, lh: 9 });
    if (decorLocked(d)) button(c, x + w - 76, y + 7, 70, 22, L(['Luxury', 'Lyx']), () => { G.data = { ...(G.data || {}), mark: 'lyxinredning', scrolled: 0 }; play('klick'); }, { kind: 'cream', icon: 'workshop' });
    else if (d.iap && !own) button(c, x + w - 76, y + 7, 70, 22, L(['Use', 'Använd']), () => { buyDecor(d); play('klick'); }, { kind: 'cream' });
    else if (own && !d.tapet) text(c, '✓ ' + L(['In the workshop', 'I verkstaden']), x + w - 8, y + 13, { align: 'r', color: PAL.grn2 });
    else if (own) button(c, x + w - 76, y + 7, 70, 22, on ? L(['In use', 'Används']) : L(['Use', 'Använd']), () => { buyDecor(d); play('klick'); }, { kind: on ? 'green' : 'cream' });
    else button(c, x + w - 76, y + 7, 70, 22, String(d.cost), () => { if (buyDecor(d)) { play('kop'); G.st8('inred_' + d.id); G.show('reward', { icon: 'workshop', title: L(d.name), body: L(d.about) + ' ' + L(['Have a look in the workshop!', 'Titta i verkstaden!']) }); } else { play('fel'); window.balans8?.valutaSlut(); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); } }, { kind: S.coins >= d.cost ? 'lamp' : 'dark', icon: 'coin' });
    y += rowH;
  }
  y += 6;
  heading(c, L(['Workshop extras', 'Verkstadens extra']), x, y); y += 16;
  if (S.seen.nyttButik !== 1) { S.seen.nyttButik = 1; persist(); }
  for (const k of ORDER) {
    if (!available(k) && !owns(k)) continue;
    const own = owns(k), hl = mark === k;
    const big = k === 'verktygslada' || k === 'allt', rader = wrap(productAbout(k), w - 116).length, h = Math.max(big ? 72 : 62, 34 + rader * 9);   // långa språk får högre ruta
    panel(c, x, y, w, h - 4, big ? 'brass' : 'crate');
    label(c, x + 4, y + 4, w - 86, h - 12);
    icon(c, PRODUCTS[k].icon, x + 8, y + 8);
    text(c, productName(k), x + 28, y + 7, { color: PAL.ink1 });
    para(c, productAbout(k), x + 28, y + 18, w - 116, { color: PAL.ink3, lh: 9 });
    if (own) text(c, '✓ ' + L(['Unlocked', 'Upplåst']), x + w - 8, y + 14, { align: 'r', color: PAL.grn2 });
    else button(c, x + w - 78, y + 9, 72, 24, priceText(k), () => doBuy(k), { kind: 'lamp' });
    // märket Nytt (köpen i 1.3). Inga «Populärast» eller «Bäst värde»: vi har inga siffror som visar det
    if (PRODUCTS[k].nytt && !own) nyttTag(c, x + w - 30, y - 3);
    if (hl && Math.sin(G.t * 6) > 0) { rect(c, x - 2, y - 2, w + 4, 2, PAL.lamp1); rect(c, x - 2, y + h - 4, w + 4, 2, PAL.lamp1); }
    y += h + 4;
  }
  button(c, x + 30, y + 2, w - 60, 22, L(['Restore purchases', 'Återställ köp']), doRestore, { kind: 'cream', icon: 'restore' });
  para(c, L(['One-time purchases – no subscriptions. Purchases follow your Apple account. Every shop on the lane can be opened without paying.', 'Engångsköp – inga prenumerationer. Köpen följer ditt Apple-konto. Alla butiker på gatan går att öppna utan att betala.']), x + 6, y + 30, w - 12, { color: PAL.cream2, align: 'c' });
  endScroll(c);
  if (mark && !G.data.scrolled) { G.data.scrolled = 1; const i = ORDER.indexOf(mark); if (i >= 0) scrollTo('shop', pitchH + 18 + tools.length * rowH + rowH + 22 + 22 + DECOR.length * rowH + 6 + i * 66 - 30); const ti = tools.findIndex((t) => t.id === mark); if (ti >= 0) scrollTo('shop', pitchH + ti * rowH); }
}
// små bilder av inredningen i butiken
function decorIcon(c, id, x, y) {
  rect(c, x, y, 16, 16, PAL.ink0); rect(c, x + 1, y + 1, 14, 14, PAL.cream2);
  if (id === 'krukor') { rect(c, x + 5, y + 9, 6, 5, '#b25a3a'); rect(c, x + 4, y + 8, 8, 2, '#c86c48'); rect(c, x + 6, y + 3, 2, 5, PAL.grn2); rect(c, x + 8, y + 4, 3, 4, PAL.grn1); rect(c, x + 4, y + 5, 2, 3, PAL.grn1); }
  else if (id === 'katt') { ellipse(c, x + 8, y + 11, 5, 3, PAL.lamp2); ball(c, x + 5, y + 8, 3, PAL.lamp2); rect(c, x + 3, y + 4, 1, 2, PAL.lamp3); rect(c, x + 6, y + 4, 1, 2, PAL.lamp3); rect(c, x + 4, y + 8, 2, 1, PAL.ink0); }
  else if (id === 'lampa') { rect(c, x + 7, y + 2, 1, 4, PAL.ink0); ellipse(c, x + 8, y + 8, 5, 3, PAL.brass2); rect(c, x + 5, y + 10, 6, 2, PAL.lamp0); }
  else if (id === 'skylt') { rect(c, x + 2, y + 5, 12, 7, PAL.wood3); rect(c, x + 3, y + 6, 10, 5, PAL.brass1); rect(c, x + 5, y + 8, 6, 1, PAL.ink1); }
  else if (id === 'vaggur') { ball(c, x + 8, y + 6, 4, PAL.wood2); disc(c, x + 8, y + 6, 3, PAL.paper); rect(c, x + 8, y + 4, 1, 2, PAL.ink0); rect(c, x + 7, y + 10, 2, 5, PAL.brass2); }
  else if (id === 'tagbana') { rect(c, x + 2, y + 11, 12, 1, PAL.grey2); rect(c, x + 3, y + 6, 7, 5, PAL.grn2); rect(c, x + 3, y + 6, 7, 1, PAL.grn1); rect(c, x + 4, y + 3, 2, 3, PAL.ink1); rect(c, x + 10, y + 8, 3, 3, PAL.red2); disc(c, x + 5, y + 12, 1, PAL.ink0); disc(c, x + 9, y + 12, 1, PAL.ink0); }
  else if (id === 'ljuskrona') { rect(c, x + 7, y + 1, 1, 4, PAL.ink0); rect(c, x + 3, y + 5, 10, 2, PAL.brass1); for (let i = 0; i < 4; i++) { rect(c, x + 3 + i * 3, y + 7, 1, 3, PAL.sky0); rect(c, x + 3 + i * 3, y + 3, 1, 2, PAL.lamp0); } }
  else if (id === 'akvarium') { rect(c, x + 2, y + 4, 12, 9, PAL.ink0); rect(c, x + 3, y + 5, 10, 7, PAL.sky1); rect(c, x + 3, y + 5, 10, 2, PAL.sky0); rect(c, x + 5, y + 8, 3, 2, PAL.lamp2); rect(c, x + 9, y + 7, 2, 2, PAL.lamp2); rect(c, x + 3, y + 11, 10, 1, PAL.grn2); }
  else if (id === 'globlampa') { ball(c, x + 8, y + 7, 5, PAL.teal1); rect(c, x + 6, y + 5, 3, 2, PAL.grn1); rect(c, x + 6, y + 12, 5, 2, PAL.brass2); glow(c, x + 8, y + 7, 6, PAL.lamp0, 0.5); }
  else if (TROPHIES[id]) trophyIcon(c, id, x + 8, y + 8);
}
function heading(c, s, x, y) { text(c, s, x + 2, y + 3, { color: PAL.brass1, shadow: PAL.ink0 }); rect(c, x + textW(s) + 8, y + 7, V.cw - textW(s) - 20, 1, PAL.brass3); }
export async function doBuy(k) {
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  const r = await buy(k);
  if (r === 'ok') { play('kop'); G.onBought?.(k); }
  else if (r === 'pending') say1(L(['Waiting for approval …', 'Väntar på godkännande …']));
  else if (r === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
async function doRestore() { const n = await restore(); say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.'])); }

// ---------- Mer: kompisar, tack-korten, guiden, fler spel, inställningar ----------
const ROW = 27;   // raderna med brytare: 27 bildpunkter = 45 punkter på iPhone
function toggle(c, x, y, w, lab, on, fn, ic) {
  icon(c, ic, x, y + 5);
  text(c, lab, x + 20, y + 9, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y, w, ROW, fn);
  rect(c, bx, y + 7, 30, 13, PAL.ink0); rect(c, bx + 1, y + 8, 28, 11, on ? PAL.grn1 : PAL.cream3);
  rect(c, bx + (on ? 17 : 1), y + 8, 12, 11, PAL.ink0); rect(c, bx + (on ? 18 : 2), y + 9, 10, 9, on ? PAL.brass1 : PAL.paper);
  rect(c, x, y + ROW - 1, w, 1, PAL.cream2);
}
// en rad som visar ett val och byter när man trycker (språket)
function choice(c, x, y, w, lab, val, fn, ic) {
  icon(c, ic, x, y + 5);
  text(c, lab, x + 20, y + 9, { color: PAL.ink1 });
  text(c, val + ' >', x + w - 2, y + 9, { align: 'r', color: PAL.wood2 });
  hit(x, y, w, ROW, fn);
}
export function drawMore(c) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x = V.cx + 6, w = V.cw - 12;
  rect(c, 0, top, V.W, bot - top, PAL.wood3);
  for (let yy = top; yy < bot; yy += 10) rect(c, 0, yy, V.W, 1, PAL.wood4);
  const contentH = 500 + (GC.available() ? 29 : 0);
  const off = scroll(c, 'more', 0, top, V.W, bot - top, contentH);
  let y = top + 6 - off;
  const b = (lab, ic, fn, kind = 'cream', o = {}) => { button(c, x, y, w, 24, lab, fn, { kind, icon: ic, ...o }); y += 29; };
  b(L(['Friends', 'Vänner']), 'friends', () => G.show('friends'), 'brass');
  b(L(['Thank-you cards ({0})', 'Tack-kort ({0})'], S.cards.length), 'card', () => G.show('cards'), 'brass');
  b(L(['Mended things ({0}/{1})', 'Lagade saker ({0}/{1})'], Object.keys(ITEM_INFO).filter((k) => S.mended?.[k] || S.best?.[k]).length, Object.keys(ITEM_INFO).length), 'star', () => { G.show('book'); G.st8('bok_oppnad'); }, 'brass');
  b(L(['Daily gift', 'Dagens gåva']), 'gift', () => G.show('gift'), 'brass', { dot: giftReady() });
  b(L(['Wishes this week ({0}/3)', 'Veckans önskemål ({0}/3)'], wishesDone()), 'star', () => { G.show('wishes'); G.st8('onskan_oppnad'); }, 'brass');
  if (GC.available()) b('Game Center', 'star', () => { GC.show(); G.st8('gc_oppnad'); }, 'brass');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.guideStep = 0; G.show('guide'); }, 'lamp');
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.show('more'); G.st8('fler_spel'); }, 'green');
  panel(c, x, y, w, ROW * 4 + 6, 'paper'); y += 3;
  toggle(c, x + 6, y, w - 12, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += ROW;
  toggle(c, x + 6, y, w - 12, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += ROW;
  toggle(c, x + 6, y, w - 12, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += ROW;
  choice(c, x + 6, y, w - 12, L(['Language', 'Språk']), LANG_NAMES[LANG] || 'English', () => nextLang(), 'language'); y += ROW + 8;
  b(L(['Restore purchases', 'Återställ köp']), 'restore', doRestore);
  b(L(['Rate the game', 'Betygsätt spelet']), 'star', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Privacy', 'Integritet']), 'info', () => openUrl(WEB + 'privacy.html'));
  b(L(['Support', 'Support']), 'info', () => openUrl(WEB + 'support.html'));
  b(L(['Reset my friend code', 'Nollställ min kompiskod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your friend code and friends from the server.', 'Tryck igen för att radera din kompiskod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  text(c, `Tinker Lane ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, V.W / 2, y + 4, { align: 'c', color: PAL.cream3 });
  text(c, '8bitcat', V.W / 2, y + 15, { align: 'c', color: PAL.cream3 });
  endScroll(c);
}

// ---------- rutorna ----------
export const M = {};
export function drawModal(c) { const f = M[G.modal]; if (f) f(c, G.mdata || {}); else G.close(); }

// dagens belöning: sju kort
M.gift = (c, d) => {
  // guidens sista steg pekar på gåvan: när den öppnas är guiden klar
  if ((S.seen.guide | 0) === 4) { S.seen.guide = 99; persist(); G.st8('guide_klar'); }
  const r = modal(c, 236, 262, L(['Daily gift', 'Dagens gåva']), d.got ? null : G.close);
  para(c, L(['A gift for every day you open the workshop. A missed day takes nothing away.', 'En gåva för varje dag du öppnar verkstaden. En missad dag tar inte bort något.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 52, cur = S.gift.i % 7, ready = giftReady();
  GIFTS.forEach((g, i) => {
    const col = i % 4, row = Math.floor(i / 4), gx = r.x + col * (cw + 4) + (row ? cw / 2 + 2 : 0), gy = r.y + 26 + row * (ch + 6);
    const taken = i < cur || (i === cur && !ready), now = i === cur && ready;
    if (d.got && i === d.got.i) {
      // kortet vänds: smalnar av, byter sida och växer ut igen
      const k = Math.min(1, (G.t - d.got.t0) / 0.5), sx = Math.abs(Math.cos(k * Math.PI)), ww = Math.max(2, Math.round(cw * sx));
      panel(c, gx + (cw - ww) / 2, gy, ww, ch, k < 0.5 ? 'lamp' : 'paper');
      if (k >= 0.5) { const ic = g.rare ? 'rare' : g.glue ? 'glue' : 'coin'; icon(c, ic, gx + cw / 2 - 8, gy + 16); glow(c, gx + cw / 2, gy + 24, 18, PAL.lamp0, 1.2); }
      return;
    }
    panel(c, gx, gy, cw, ch, now ? 'lamp' : taken ? 'paper' : 'crate');
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), gx + cw / 2, gy + 4, { align: 'c', color: taken ? PAL.ink4 : now ? PAL.ink0 : PAL.cream });
    const ic = g.rare ? 'rare' : g.glue ? 'glue' : 'coin';
    icon(c, ic, gx + cw / 2 - 8, gy + 16, { alpha: taken ? 0.4 : 1 });
    text(c, g.coins ? String(g.coins) + (g.rare ? '+★' : '') : g.glue ? '1' : '1', gx + cw / 2, gy + 36, { align: 'c', color: taken ? PAL.ink4 : now ? PAL.ink0 : PAL.brass0 });
    if (taken) icon(c, 'check', gx + cw - 16, gy + 2);
  });
  const sn = streakNow();
  text(c, (sn === 1 ? L(['Streak: 1 day', 'Svit: 1 dag']) : L(['Streak: {0} days', 'Svit: {0} dagar'], sn)) + (giftBonus() ? ' · +20%' : ''), r.x + r.w / 2, r.y + r.h - 46, { align: 'c', color: PAL.lamp3 });
  if (d.got) {
    // efter vändningen flyger priset upp till överraden, sedan belöningsrutan
    const got = d.got.g, k = (G.t - d.got.t0 - 0.5) / 0.6;
    if (k > 0 && k < 1) { const ic = got.rare ? 'rare' : got.glue ? 'glue' : 'coin', sx = d.got.x, sy = d.got.y, hx = V.cx + 40, hy = V.top + 4; for (let j = 0; j < (got.coins ? 5 : 1); j++) { const kk = Math.max(0, Math.min(1, k * 1.3 - j * 0.08)); icon(c, ic, sx + (hx - sx) * kk * kk + j * 3, sy + (hy - sy) * kk * kk - Math.sin(kk * Math.PI) * 20); } }
    if (k >= 1) { G.close(); G.show('reward', d.got.reward); }
    return;
  }
  if (ready) button(c, r.x + 20, r.y + r.h - 32, r.w - 40, 26, L(['Open today\'s gift', 'Öppna dagens gåva']), () => {
    const before = S.coins, gi = S.gift.i % 7;
    const got = takeGift(); if (!got) return;
    play('gava'); G.st8('gava');
    const parts = [got.coins && `${got.coins + got.bonus} ` + L(['coins', 'mynt']), got.glue && L(['a tube of gold glue', 'en tub guldlim']), got.rare && L(['a rare spare part', 'en sällsynt reservdel'])].filter(Boolean);
    const col = gi % 4, row = Math.floor(gi / 4), cwid = Math.floor((r.w - 12) / 4);
    G.mdata = { got: { g: got, i: gi, t0: G.t, x: r.x + col * (cwid + 4) + (row ? cwid / 2 + 2 : 0) + cwid / 2 - 8, y: r.y + 26 + row * 58 + 16,
      reward: { icon: got.rare ? 'rare' : got.glue ? 'glue' : 'coin', title: L(['Day {0}', 'Dag {0}'], got.day), body: parts.join(', ') + (got.bonus ? ` (+20 %: ${got.bonus})` : '') + '.' } } };
    G.coinFrom = before; G.coinDelay = 1.1;
  }, { kind: 'lamp', icon: 'gift' });
  else text(c, L(['Come back tomorrow for the next card.', 'Kom tillbaka i morgon för nästa kort.']), r.x + r.w / 2, r.y + r.h - 24, { align: 'c', color: PAL.ink3 });
};
M.streak = (c) => {
  const r = modal(c, 220, 170, L(['Your streak', 'Din svit']), G.close);
  icon(c, 'flame', r.x + r.w / 2 - 8, r.y + 2);
  text(c, streakNow() === 1 ? L(['1 day in a row', '1 dag i rad']) : L(['{0} days in a row', '{0} dagar i rad'], streakNow()), r.x + r.w / 2, r.y + 22, { align: 'c', color: PAL.lamp3 });
  para(c, L(['Mend one thing a day and the number grows. The lamp guard covers one missed day a week, and a missed day never costs you anything. From the third day you play, the daily gift gives 20 % more coins.', 'Laga en sak om dagen så växer siffran. Lampvakten täcker en missad dag i veckan, och en missad dag kostar dig aldrig något. Från tredje dagen du spelar ger dagens gåva 20 % mer mynt.']), r.x + 2, r.y + 36, r.w - 4, { color: PAL.ink1 });
  text(c, freezeLeft() ? L(['Lamp guard: ready', 'Lampvakten: redo']) : L(['Lamp guard: used this week', 'Lampvakten: använd i veckan']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: freezeLeft() ? PAL.grn2 : PAL.ink4 });
};
// boken «Lagade saker» (rapportens s4), med samlingarna (1.3): varje samling har framsteg, pris och pokal
const bookGroups = () => {
  const inColl = new Set(COLLECTIONS.flatMap((cl) => cl.items));
  const rest = Object.keys(ITEM_INFO).filter((it) => !inColl.has(it));
  return [...COLLECTIONS.map((cl) => ({ cl, items: cl.items })), ...(rest.length ? [{ cl: null, items: rest }] : [])];
};
M.book = (c) => {
  const cols = 4, ch = 56, HEAD = 34;
  const r = modal(c, 226, 330, L(['Mended things', 'Lagade saker']), G.close), cw = Math.floor((r.w - 4) / cols);
  const groups = bookGroups();
  const total = 26 + groups.reduce((a, g) => a + HEAD + Math.ceil(g.items.length / cols) * ch, 0);
  const off = scroll(c, 'book', r.x, r.y, r.w, r.h, total);
  para(c, L(['Mend every thing in a collection for a prize and a trophy.', 'Laga allt i en samling för ett pris och en pokal.']), r.x + 4, r.y + 2 - off, r.w - 8, { color: PAL.ink2, align: 'c' });
  let y0 = r.y + 26 - off;
  for (const g of groups) {
    // rubriken: samlingens namn, n/N och priset (eller «Klar» med pokalen)
    if (y0 > r.y - HEAD && y0 < r.y + r.h) {
      const done = g.cl && S.coll[g.cl.id], n = g.cl ? collProgress(g.cl) : 0;
      panel(c, r.x + 2, y0, r.w - 4, HEAD - 4, done ? 'brass' : 'wood');
      text(c, g.cl ? L(g.cl.name) : L(['Winter week', 'Vinterveckan']), r.x + 8, y0 + 4, { color: done ? PAL.ink0 : PAL.paper });
      if (g.cl) {
        text(c, done ? '✓ ' + L(['Complete', 'Klar']) : `${n}/${g.items.length}`, r.x + r.w - 30, y0 + 4, { align: 'r', color: done ? PAL.grn3 : PAL.lamp0 });
        const p = g.cl.prize, bits = [p.coins && `${p.coins}`, p.rare && `+${p.rare}`, p.glue && `+${p.glue}`].filter(Boolean);
        let bx = r.x + 8; const by = y0 + 15;
        icon(c, 'coin', bx, by - 3); text(c, `${p.coins}`, bx + 18, by, { color: done ? PAL.ink1 : PAL.cream2 }); bx += 22 + textW(`${p.coins}`);
        if (p.rare) { icon(c, 'rare', bx, by - 3); text(c, `${p.rare}`, bx + 18, by, { color: done ? PAL.ink1 : PAL.cream2 }); bx += 26; }
        if (p.glue) { icon(c, 'glue', bx, by - 3); text(c, `${p.glue}`, bx + 18, by, { color: done ? PAL.ink1 : PAL.cream2 }); bx += 26; }
        trophyIcon(c, g.cl.decor, r.x + r.w - 16, y0 + 14, !done);
        void bits;
      }
    }
    y0 += HEAD;
    g.items.forEach((it, i) => {
      const cx = r.x + 2 + (i % cols) * cw, cy = y0 + Math.floor(i / cols) * ch, best = (S.best || {})[it] | 0, got = !!S.mended[it] || best > 0;
      if (cy < r.y - ch || cy > r.y + r.h) return;
      panel(c, cx, cy, cw - 4, ch - 4, got ? 'paper' : 'cream');
      if (got) thumb(c, it, cx + (cw - 4) / 2 - 12, cy + 4, 24);
      else { c.save(); c.globalAlpha = 0.22; thumb(c, it, cx + (cw - 4) / 2 - 12, cy + 4, 24); c.restore(); }
      let nm = got ? L(ITEM_INFO[it].name) : '?';
      if (textW(nm) > cw - 8) { while (nm.length > 2 && textW(nm + '…') > cw - 8) nm = nm.slice(0, -1); nm += '…'; }
      text(c, nm, cx + (cw - 4) / 2, cy + 30, { align: 'c', color: got ? PAL.ink1 : PAL.ink4 });
      for (let k = 0; k < 3; k++) pstar(c, cx + (cw - 4) / 2 - 13 + k * 9, cy + 41, k < best, 1, true);
    });
    y0 += Math.ceil(g.items.length / cols) * ch;
  }
  endScroll(c);
};
// nyheterna i 1.3 (expansionen E6): visas en gång för den som spelat förut
M.nyheter = (c) => {
  const r = modal(c, 228, 236, L(['New on Tinker Lane', 'Nytt på Tinker Lane']), G.close);
  const rows = [
    ['lane', ['The Station: a whole new street with six shops above the harbour.', 'Stationen: en helt ny gata med sex butiker ovanför hamnen.']],
    ['bell', ['Four new villagers and five harder things to mend.', 'Fyra nya bybor och fem svårare saker att laga.']],
    ['rare', ['Collections: mend every thing in one for a prize and a trophy.', 'Samlingar: laga allt i en samling för ett pris och en pokal.']],
    ['workshop', ['New decor for the workshop: a model railway, a chandelier and more.', 'Ny inredning till verkstaden: en modelljärnväg, en ljuskrona och mer.']],
  ];
  let y = r.y + 4;
  for (const [ic, t] of rows) { icon(c, ic, r.x + 6, y + 2); para(c, L(t), r.x + 28, y + 2, r.w - 34, { color: PAL.ink1 }); y += 38; }
  button(c, r.x + 20, r.y + r.h - 30, r.w - 40, 24, L(['Show me the Station', 'Visa Stationen']), () => { G.close(); G.go('lane'); scrollTo('lane', 0); G.st8('nyheter_gatan'); }, { kind: 'lamp', icon: 'lane' });
};
// veckans önskemål (rapportens s5): tre mål, framsteg och pris, och hur många dagar som är kvar av veckan
M.wishes = (c) => {
  const W = wishes();
  const r = modal(c, 228, 214, L(['Wishes this week', 'Veckans önskemål']), G.close);
  const d = new Date(today() + 'T12:00:00'), left = 7 - ((d.getDay() + 6) % 7);
  para(c, L(['The villagers have three wishes. Each one gives a prize. New wishes on Monday.', 'Byborna har tre önskemål. Varje ger ett pris. Nya önskemål på måndag.']), r.x + 4, r.y + 2, r.w - 8, { color: PAL.ink2, align: 'c' });
  let y = r.y + 34;
  W.g.forEach((g, i) => {
    const def = wishDef(g.id); if (!def) return;
    panel(c, r.x + 2, y, r.w - 4, 40, g.done ? 'paper' : 'cream');
    text(c, L(def.text, def.n), r.x + 10, y + 6, { color: g.done ? PAL.grn2 : PAL.ink1 });
    const bw = r.w - 62; rect(c, r.x + 10, y + 22, bw, 7, PAL.ink0);
    rect(c, r.x + 11, y + 23, Math.round((bw - 2) * Math.min(1, g.k / def.n)), 5, g.done ? PAL.grn1 : PAL.lamp2);
    text(c, `${g.k}/${def.n}`, r.x + 10 + bw, y + 31, { align: 'r', color: PAL.ink3 });
    const pris = WISH_PRIZE[i] || 'glue';
    icon(c, pris, r.x + r.w - 38, y + 12);
    if (g.done) icon(c, 'check', r.x + r.w - 22, y + 12);
    else text(c, '+1', r.x + r.w - 22, y + 16, { color: PAL.ink2 });
    y += 44;
  });
  text(c, left === 1 ? L(['Last day of the week', 'Sista dagen i veckan']) : L(['{0} days left', '{0} dagar kvar'], left), r.x + r.w / 2, r.y + r.h - 16, { align: 'c', color: PAL.ink4 });
};
// belöningsruta: ikon, rubrik, text, ett tryck stänger
M.reward = (c, d) => {
  const r = modal(c, 220, d.shop ? 210 : 170, d.title || '', G.close);
  const k = Math.min(1, (G.t - (d.t0 ??= G.t)) * 3);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + G.t; rect(c, r.x + r.w / 2 + Math.cos(a) * 30 * k, r.y + 22 + Math.sin(a) * 14 * k, 2, 2, [PAL.lamp1, PAL.brass0, PAL.rose1, PAL.teal0][i % 4]); }
  if (d.shop) facade(c, d.shop, r.x + r.w / 2 - 48, r.y + 2, 96, 70, 'open', G.t);
  else if (d.tool) { rect(c, r.x + r.w / 2 - 14, r.y + 6, 28, 28, PAL.cream2); toolIcon(c, d.tool, r.x + r.w / 2 - 8, r.y + 12); }
  else icon(c, d.icon || 'star', r.x + r.w / 2 - 8, r.y + 12);
  const ty = d.shop ? r.y + 80 : r.y + 42;
  para(c, d.body || '', r.x + 4, ty, r.w - 8, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 40, r.y + r.h - 28, r.w - 80, 22, L(['Lovely!', 'Härligt!']), G.close, { kind: 'lamp' });
};
// startpaketet: en låda på disken, utan nedräkning
M.offer = (c) => {
  if (owns('startpaket')) { G.close(); return; }
  const r = modal(c, 226, 218, L(['A crate on the counter', 'En låda på disken']), G.close);
  icon(c, 'crate', r.x + r.w / 2 - 8, r.y + 2);
  para(c, L(['Someone left a crate for the workshop. Inside: 500 coins, 3 tubes of gold glue and a rare spare part – enough to open the next shop sooner.', 'Någon har ställt en låda till verkstaden. I den: 500 mynt, 3 tuber guldlim och en sällsynt reservdel – nog för att öppna nästa butik tidigare.']), r.x + 2, r.y + 22, r.w - 4, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 16, r.y + r.h - 64, r.w - 32, 26, productName('startpaket') + ' · ' + priceText('startpaket'), () => { G.close(); doBuy('startpaket'); }, { kind: 'lamp', icon: 'crate' });
  button(c, r.x + 16, r.y + r.h - 32, r.w - 32, 24, L(['Not now', 'Inte nu']), () => { G.st8('startpaket_nej'); S.offerNej = 1; persist(); G.close(); }, { kind: 'cream' });
};
// verktyget som fattas: köp för mynt, eller Verktygslådan
M.toolneed = (c, d) => {
  const r = modal(c, 226, 246, L(['A new tool', 'Ett nytt verktyg']), G.close);
  const t = d.tool;
  rect(c, r.x + r.w / 2 - 14, r.y + 2, 28, 28, PAL.cream2); toolIcon(c, t, r.x + r.w / 2 - 8, r.y + 8);
  para(c, L(d.salj ? ['{0} will come back when you have a {1}. Buy it for coins in the shop – or get the Toolbox and mend radios and teddy bears today.', '{0} kommer tillbaka när du har {1}. Köp den för mynt i butiken – eller ta Verktygslådan och laga radioapparater och nallar redan i dag.'] : ['{0} will come back when you have the {1}.', '{0} kommer tillbaka när du har {1}.'], d.who, toolName(t).toLowerCase()), r.x + 2, r.y + 36, r.w - 4, { color: PAL.ink1, align: 'c' });
  const cost = TOOLS.find((q) => q.id === t).cost;
  button(c, r.x + 10, r.y + r.h - 90, r.w - 20, 24, L(['To the shop · {0} coins', 'Till butiken · {0} mynt'], cost), () => { G.close(); G.go('shop', { mark: t, from: 'verktyg' }); }, { kind: 'brass', icon: 'coin' });
  if (d.salj) button(c, r.x + 10, r.y + r.h - 61, r.w - 20, 24, productName('verktygslada') + ' · ' + priceText('verktygslada'), () => { G.close(); doBuy('verktygslada'); }, { kind: 'lamp', icon: 'toolbox' });
  button(c, r.x + 10, r.y + r.h - 31, r.w - 20, 24, L(['Later', 'Senare']), G.close, { kind: 'cream' });
};
M.glue = (c) => {
  const r = modal(c, 220, 170, L(['Out of gold glue', 'Guldlimmet är slut']), G.close);
  icon(c, 'glue', r.x + r.w / 2 - 8, r.y + 2);
  para(c, L(['China is mended with gold glue. Buy a tube in the shop or get one from the daily gift.', 'Porslin lagas med guldlim. Köp en tub i butiken eller få en i dagens gåva.']), r.x + 2, r.y + 22, r.w - 4, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 20, r.y + r.h - 30, r.w - 40, 24, L(['To the shop', 'Till butiken']), () => { G.close(); G.go('shop', { from: 'lim' }); }, { kind: 'lamp', icon: 'shop' });
};
// dagens slut: kvällsvy över gatan och morgondagens kö
M.dayend = (c, d) => {
  const pitch = d.pitch;
  if (pitch && !d.seen) { d.seen = 1; G.st8('arbetsbank_kvall_visad'); }
  const r = modal(c, 236, 330 + (pitch ? 44 : 0), L(['Evening on Tinker Lane', 'Kväll på Tinker Lane']), null, 'crate');
  rect(c, r.x, r.y, r.w, 112, PAL.rain0);
  rainfall(c, r.x, r.y, r.w, 112, G.t, 0.5);
  const sh = nextShop() || SHOPS[SHOPS.length - 1];
  const done = !nextShop();
  const k = Math.min(1, (G.t - (d.t0 ??= G.t)) * 0.8);
  facade(c, sh, r.x + r.w / 2 - 48, r.y + 30, 96, 70, done ? 'open' : 'next', G.t, done ? 1 : Math.min(S.shopProg, sh.need) / sh.need * (0.6 + 0.4 * k));
  for (let i = 0; i < 2; i++) { const lx = r.x + 16 + i * (r.w - 32); rect(c, lx, r.y + 46, 2, 56, PAL.ink0); ball(c, lx + 1, r.y + 44, 3, PAL.lamp1); glow(c, lx + 1, r.y + 44, 20, PAL.lamp1, 1); }
  rect(c, r.x, r.y + 100, r.w, 12, PAL.rain2);
  text(c, L(['Day {0}: {1} mended, {2} coins', 'Dag {0}: {1} lagade, {2} mynt'], d.day, d.served, d.earned), r.x + r.w / 2, r.y + 6, { align: 'c', color: PAL.cream, shadow: PAL.ink0 });
  let y = r.y + 118;
  if (!done) {
    const left = Math.max(0, sh.need - S.shopProg);
    para(c, left ? L(['{0}: {1} more to mend before it can open.', '{0}: {1} kvar att laga innan den kan öppna.'], L(sh.name), left) : L(['{0} is ready to be renovated!', '{0} kan renoveras nu!'], L(sh.name)), r.x + 2, y, r.w - 4, { color: PAL.ink1, align: 'c' });
  } else para(c, L(['Every window on the lane is lit. The lighthouse shines over the sea.', 'Alla fönster på gatan lyser. Fyren lyser över havet.']), r.x + 2, y, r.w - 4, { color: PAL.ink1, align: 'c' });
  y += 26;
  text(c, L(['Tomorrow at the door:', 'I morgon vid dörren:']), r.x + 4, y, { color: PAL.rain3 }); y += 12;
  (S.queue || []).slice(0, 5).forEach((cq, i) => {
    const qx = r.x + 6 + i * 44;
    panel(c, qx, y, 40, 46, 'paper');
    silhouette(c, qx + 12, y + 40, 5);
    thumb(c, cq.item, qx + 16, y + 16, 22);
    text(c, '?', qx + 6, y + 4, { color: PAL.rain3 });
  });
  y += 52;
  if (S.queue?.length) para(c, L(['Someone is bringing a {0}.', 'Någon kommer med en {0}.'], L(ITEM_INFO[S.queue[0].item].name).toLowerCase()), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  if (pitch) {
    // kunderna som fick gå hem: där är Extra arbetsbänk lättast att förstå
    const py = r.y + r.h - 74;
    text(c, d.left === 1 ? L(['1 customer had to go home today.', '1 kund fick gå hem i dag.']) : L(['{0} customers had to go home today.', '{0} kunder fick gå hem i dag.'], d.left), r.x + r.w / 2, py, { align: 'c', color: PAL.red2 });
    button(c, r.x + 10, py + 12, r.w - 20, 24, productName('arbetsbank') + L([' · +2 a day', ' · +2 om dagen']), () => { G.st8('arbetsbank_kvall'); G.close(); G.go('shop', { mark: 'arbetsbank', from: 'kvall' }); }, { kind: 'brass', icon: 'bench' });
  }
  button(c, r.x + 10, r.y + r.h - 30, r.w - 20, 24, L(['Open the workshop tomorrow', 'Öppna verkstaden i morgon']), () => { G.close(); G.morning = G.t; G.onNewDay?.(); }, { kind: 'lamp', icon: 'workshop' });
};
// spelets egen ruta före Apples fråga om notiser (efter första dagen)
M.notis = (c) => {
  const r = modal(c, 222, 200, L(['The bell is ringing', 'Klockan ringer']), null);
  person(c, 'elsa', r.x + 18, r.y + 46, { s: 9, t: G.t, mood: 'glad' });
  para(c, L(['What a first day! New customers come every day, and they will tell you what they bring. Shall I let you know when someone is waiting?', 'Vilken första dag! Nya kunder kommer varje dag, och de berättar vad de har med sig. Ska jag säga till när någon väntar?']), r.x + 38, r.y + 2, r.w - 40, { color: PAL.ink1 });
  para(c, L(['At most one reminder a day. Turn it off in More.', 'Högst en påminnelse om dagen. Stäng av under Mer.']), r.x + 2, r.y + 96, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 58, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'lamp', icon: 'bell' });
  button(c, r.x, r.y + r.h - 27, r.w, 24, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'cream' });
};
// så spelar du (guiden: öppnas från Mer, och visas som tips första gången)
export const GUIDE = [
  ['bell', ['Customers', 'Kunder'], ['Villagers ring the bell with broken things that matter to them. Tap «Take it» to put the thing on your bench.', 'Byborna ringer på med trasiga saker som betyder något för dem. Tryck «Ta emot» så hamnar saken på bänken.']],
  ['workshop', ['Mend it', 'Laga'], ['The label on the bench tells you what to do: circle screws, drag parts, hold to oil, rub to polish, trace to sew. A little hand shows you if you wait.', 'Etiketten på bänken säger vad du ska göra: rita cirklar runt skruvar, dra delar, håll för att olja, gnugga för att putsa, följ stygnen för att sy. En liten hand visar om du väntar.']],
  ['coin', ['Get paid', 'Få betalt'], ['Hand the thing back for coins and a thank-you card with the next part of their story.', 'Lämna tillbaka saken för mynt och ett tack-kort med nästa del av berättelsen.']],
  ['lane', ['Light up the lane', 'Tänd gatan'], ['Every mended thing lights a window. On the Lane tab you renovate shop after shop, all the way to the lighthouse. New tools are in the Shop.', 'Varje lagad sak tänder ett fönster. Under fliken Gatan renoverar du butik efter butik, ända bort till fyren. Nya verktyg finns i Butiken.']],
  ['gift', ['Every day', 'Varje dag'], ['Open the daily gift, take the special order and keep your streak lit. Tomorrow\'s customers are shown every evening.', 'Öppna dagens gåva, ta specialbeställningen och håll sviten tänd. Morgondagens kunder syns varje kväll.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [ic, t, body] = GUIDE[i];
  const r = modal(c, 222, 214, L(['How to play', 'Så spelar du']), G.close);
  panel(c, r.x + r.w / 2 - 20, r.y + 2, 40, 30, 'brass');
  icon(c, ic, r.x + r.w / 2 - 8, r.y + 9);
  text(c, L(t), r.x + r.w / 2, r.y + 40, { align: 'c', color: PAL.lamp3 });
  para(c, L(body), r.x + 4, r.y + 56, r.w - 8, { color: PAL.ink1 });
  for (let k = 0; k < n; k++) { const dx = Math.round(r.x + r.w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, r.y + r.h - 38, 6, 6, PAL.ink0); rect(c, dx + 1, r.y + r.h - 37, 4, 4, k === i ? PAL.lamp2 : PAL.cream3); }
  const bw = (r.w - 8) / 2, by = r.y + r.h - 26;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'cream' });
  else button(c, r.x, by, bw, 22, L(['Skip', 'Hoppa över']), G.close, { kind: 'cream' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else G.close(); }, { kind: 'lamp' });
};
// tack-korten: en del av berättelsen per lagad sak
M.cards = (c) => {
  const r = modal(c, 236, 340, L(['Thank-you cards', 'Tack-kort']), G.close);
  if (!S.cards.length) { para(c, L(['Mend something for a villager and their thank-you card ends up here.', 'Laga något åt en bybo så hamnar tack-kortet här.']), r.x + 4, r.y + 20, r.w - 8, { color: PAL.ink3, align: 'c' }); return; }
  const list = [...S.cards].reverse(), rowH = 56;
  const off = scroll(c, 'cards', r.x, r.y, r.w, r.h, list.length * rowH);
  list.forEach((cd, i) => {
    const yy = r.y + i * rowH - off;
    if (yy < r.y - rowH || yy > r.y + r.h) return;
    const P2 = PEOPLE[cd.p], vis = P2.visits[cd.v];
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'paper');
    person(c, cd.p, r.x + 16, yy + 44, { s: 7, still: true, mood: 'glad' });
    text(c, L(P2.name) + ' · ' + (cd.v + 1) + '/3', r.x + 32, yy + 4, { color: PAL.rain3 });
    if (vis) para(c, '«' + L(vis.thanks) + '»', r.x + 32, yy + 15, r.w - 40, { color: PAL.ink1, lh: 10 });
  });
  endScroll(c);
};
// hos en kompis (rapportens s7): gatan med kompisens öppna butiker, verkstadens inredning och en gåva om dagen
M.visit = (c, d) => {
  const f = d.f || {}, g = f.gata || { o: [], d: [], n: 0 };
  const r = modal(c, 236, 372, L(["{0}'s lane", '{0}s gata'], f.namn || 'Tinker'), () => G.show('friends'));
  // kvällshimmel och gatsten, och kompisens senast öppnade butiker (högst fyra) i två rader
  const SH = 214;
  rect(c, r.x, r.y, r.w, SH, PAL.rain0); for (let yy = r.y; yy < r.y + SH; yy += 6) rect(c, r.x, yy, r.w, 2, PAL.rain1);
  rainfall(c, r.x, r.y, r.w, SH, G.t);
  const oppna = SHOPS.filter((sh) => (g.o || []).includes(sh.id)), visa = oppna.slice(-4);
  text(c, L(['{0} of {1} shops open', '{0} av {1} butiker öppna'], oppna.length, SHOPS.length), r.x + r.w / 2, r.y + 4, { align: 'c', color: PAL.paper, shadow: PAL.ink0 });
  if (!visa.length) para(c, L(['The lane is still waiting for its first shop.', 'Gatan väntar fortfarande på sin första butik.']), r.x + 20, r.y + 90, r.w - 40, { align: 'c', color: PAL.rain5 });
  const fw = 72, fh = 52, gap = Math.floor((r.w - 2 * fw) / 3);
  visa.forEach((sh, i) => facade(c, sh, r.x + gap + (i % 2) * (fw + gap), r.y + 42 + Math.floor(i / 2) * (fh + 40), fw, fh, 'open', G.t));
  rect(c, r.x, r.y + SH - 6, r.w, 6, PAL.ink3); for (let xx = r.x; xx < r.x + r.w; xx += 8) rect(c, xx + 2, r.y + SH - 5, 4, 2, PAL.ink2);
  // verkstaden
  let y = r.y + SH + 6;
  panel(c, r.x, y, r.w, 64, 'paper');
  text(c, L(['The workshop', 'Verkstaden']), r.x + 8, y + 5, { color: PAL.rain3 });
  text(c, L(['{0} things mended', '{0} saker lagade'], g.n | 0), r.x + r.w - 8, y + 5, { align: 'r', color: PAL.ink3 });
  const dec = (g.d || []).filter((id) => DECOR.some((x) => x.id === id && !x.tapet));
  if (!dec.length) text(c, L(['Not decorated yet', 'Inte inredd än']), r.x + 8, y + 26, { color: PAL.ink4 });
  dec.slice(0, 11).forEach((id, i) => decorIcon(c, id, r.x + 8 + i * 20, y + 20));
  if (g.t) { const tp = DECOR.find((x) => x.id === g.t); if (tp) text(c, L(tp.name), r.x + 8, y + 44, { color: PAL.ink2 }); }
  y += 72;
  // gåvan
  const gav = !!f.gav;
  button(c, r.x + 10, y, r.w - 20, 28, gav ? L(['Gift sent today', 'Gåvan skickad i dag']) : L(['Leave a tube of gold glue', 'Lämna en tub guldlim']), async () => {
    if (f.gav || d.busy) return;
    d.busy = true;
    const res = await vanner.ge(f.kod);
    d.busy = false;
    if (res.ok || res.fel === 'idag') { f.gav = true; if (res.ok) { play('gava'); say1(L(['{0} will find it on the counter.', '{0} hittar den på disken.'], f.namn || 'Tinker'), 'good'); G.st8('gava_till_kompis'); } }
    else say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad');
  }, { kind: gav ? 'cream' : 'lamp', icon: gav ? 'check' : 'glue', disabled: gav });
};
// kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning
const fr = { list: null, t: -99, code: '', busy: false, entering: false };
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: S.shopIdx, streak: streakNow(), gata: gataNu() }).then(() => { G.gavor?.(); return vanner.lista(today()); }).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'wood');
  text(c, L(['Your friend code', 'Din kompiskod']), r.x + 8, y + 5, { color: PAL.paper });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.brass1 });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.cream });
  iconButton(c, r.x + r.w - 52, y + 28, 'restore', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en kompis kod']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.lamp3 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), r.x + r.w / 2, y + 14, { align: 'c', scale: 2, color: PAL.ink1 });
    const kw = Math.floor((r.w - 8) / 3), kh = 24;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = r.x + (i % 3) * (kw + 4), ky = y + 40 + Math.floor(i / 3) * (kh + 4);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Kompis tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'lamp' : 'dark') : 'cream' });
    });
    button(c, r.x, y + 40 + 4 * (kh + 4) + 2, r.w - 4, 24, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'wood' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'green', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(['No friends yet. Share your code, and you will see whose workshop is open and how far their lane has come.', 'Inga kompisar än. Dela din kod, så ser ni vems verkstad som är öppen och hur långt deras gata har kommit.']), r.x + 6, y + 8, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'paper');
    rect(c, r.x + 6, yy + 10, 6, 6, PAL.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.grn1 : PAL.cream3);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: PAL.ink1 });
    text(c, ((f.rang | 0) === 1 ? L(['1 shop', '1 butik']) : L(['{0} shops', '{0} butiker'], f.rang | 0)) + ' · ' + (f.idag ? L(['{0} today', '{0} i dag'], f.idag.stjarnor | 0) : L(['not today yet', 'inte i dag än'])), r.x + 18, yy + 15, { color: f.idag ? PAL.grn2 : PAL.ink3 });
    // hälsa på (rapportens s7): kompisens gata, och en tub guldlim i gåva
    button(c, r.x + r.w - 62, yy + 3, 54, 21, L(['Visit', 'Hälsa på']), () => { G.show('visit', { f }); G.st8('besok'); }, { kind: f.gav ? 'cream' : 'lamp' });
  });
  endScroll(c);
};
// fler spel från 8bitcat: den levande listan från appar.8bitcat.io (flerspel8.hamta, bara våra spel som är ute,
// utan Tinker Lane). Utan nät används MORE i data.js som reserv, med de inbyggda ikonerna i img/more/.
const BUNDLE = 'io.eightbitcat.tinkerlane';
const reservMore = () => MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG))
  .map((g) => ({ id: g.id, namn: g[LANG] || g.en || g.sv, ikon: `img/more/${g.id}.jpg`, url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=tinkerlane-flerspel&mt=8` }));
const moreList = { appar: null, busy: false, t: 0 };
function loadMore() {
  if (moreList.busy || (moreList.appar && G.t - moreList.t < 600)) return;
  moreList.busy = true;
  const reserv = reservMore();
  Promise.resolve(window.flerspel8 ? window.flerspel8.hamta({ app: 'tinkerlane', bundle: BUNDLE, reserv }) : reserv)
    .then((a) => { moreList.appar = (a || []).filter((g) => g && String(g.id) !== APP_STORE_ID && g.bundle !== BUNDLE); })
    .catch(() => { moreList.appar = reserv; })
    .finally(() => { moreList.busy = false; moreList.t = G.t; });
}
const moreIcons = {};
function moreIcon(g) {
  const k = g.ikon || `img/more/${g.id}.jpg`;
  if (!(k in moreIcons)) {
    const i = new Image(); moreIcons[k] = null;
    i.onload = () => { moreIcons[k] = i; };
    i.onerror = () => { if (!k.startsWith('img/')) { const j = new Image(); j.onload = () => { moreIcons[k] = j; }; j.src = `img/more/${g.id}.jpg`; } };
    i.src = k;
  }
  return moreIcons[k];
}
M.more = (c) => {
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  loadMore();
  const list = moreList.appar || [];
  const y0 = r.y + para(c, L(['Other games from 8bitcat. A tap opens the App Store.', 'Andra spel från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3 }) * LINE + 4;
  if (!list.length) { para(c, L(['Looking for games …', 'Letar efter spel …']), r.x + 6, y0 + 10, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 38, off = scroll(c, 'moregames', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'paper');
    const im = moreIcon(g);
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, g.namn || '?', r.x + 38, yy + 6, r.w - 64, { color: PAL.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(g.url || `https://apps.apple.com/app/id${g.id}`); });
  });
  endScroll(c);
};

// ---------- guiden första gången: 5 steg som pekar på de riktiga knapparna ----------
// Grundregel 1c: resten av skärmen tonas ner, den utpekade knappen lyser och guiden går vidare först när spelaren
// trycker på just den. Steg 1 (lagningen) förklarar bara och försvinner när första handgreppet är gjort.
// Räknaren S.seen.guide: 0 Ta emot · 1 laga · 2 Lämna tillbaka · 3 Gatan · 4 Dagens gåva · 99 klar.
// (Före 1.0.5 nådde den aldrig 3: steg 2 satte 2 och inget satte 3, så Gatan och gåvan visades aldrig.)
export function drawTips(c) {
  let g = S.seen.guide | 0;
  if (g >= 99 || G.modal) { G.tipBlock = false; return; }
  // första saken är tillbakalämnad → nästa steg är Gatan (rättningen av räknaren)
  if (g === 2 && S.repaired >= 1 && W.phase !== 'done') { g = S.seen.guide = 3; persist(); G.st8('guide_3'); }
  let tip = null;
  const tabY = V.H - V.bot - 32, tw = V.cw / 4;
  const lane = { x: Math.round(V.cx + tw + 2), y: tabY + 3, w: Math.round(tw) - 4, h: 26 };
  const gift = { x: V.cx + V.cw - 26, y: V.top + 2, w: 20, h: 20 };
  if (G.screen === 'workshop') {
    if (g === 0 && W.phase === 'talk' && W.btn) tip = { t: ['A customer! Tap «Take it» to put the broken thing on your bench.', 'En kund! Tryck «Ta emot» så hamnar den trasiga saken på din bänk.'], at: W.btn, step: 0, dim: true };
    else if (g <= 1 && W.phase === 'fix' && !(repair()?.i > 0)) tip = { t: ['Read the label and do what it says. The little hand shows the way.', 'Läs etiketten och gör som den säger. Den lilla handen visar hur.'], at: { x: V.cx + 20, y: V.top + 26 + 96 + 12, w: V.cw - 40, h: 16 }, step: 1, below: true };
    else if (g <= 2 && W.phase === 'done' && W.btn) tip = { t: ['Fixed! Hand it back to get paid. Each mended thing lights a window on the lane.', 'Lagad! Lämna tillbaka den och få betalt. Varje lagad sak tänder ett fönster på gatan.'], at: W.btn, step: 2, dim: true };
    else if (g === 3 && W.phase === 'idle' && S.repaired >= 1) tip = { t: ['Coins renovate the shops on the lane. Tap Lane!', 'Mynten renoverar butikerna på gatan. Tryck på Gatan!'], at: lane, step: 3, block: true, dim: true };
    else if (g === 4 && (W.phase === 'idle' || W.phase === 'enter')) tip = { t: ['A gift waits here every day. Tap the parcel!', 'Här väntar en gåva varje dag. Tryck på paketet!'], at: gift, step: 4, below: true, block: true, dim: true };
  } else if (G.screen === 'lane' && g === 3) { S.seen.guide = 4; persist(); G.st8('guide_4'); G.tipT0 = G.t; }
  // på gatan får spelaren titta i 3 sekunder innan gåvan visas
  if (G.screen === 'lane' && g === 4 && G.t - (G.tipT0 || 0) > 3) tip = { t: ['A gift waits here every day. Tap the parcel!', 'Här väntar en gåva varje dag. Tryck på paketet!'], at: gift, step: 4, below: true, dim: true };
  G.tipBlock = !!tip?.block;
  if (!tip) return;
  if ((S.seen.guide | 0) < tip.step) { S.seen.guide = tip.step; persist(); }
  const a = tip.at;
  // resten av skärmen tonas ner, och tryck utanför knappen tas emot av slöjan
  if (tip.dim) {
    const D = 'rgba(34,22,18,0.6)', ax = Math.round(a.x - 3), ay = Math.round(a.y - 3), aw = Math.round(a.w + 6), ah = Math.round(a.h + 6);
    rect(c, 0, 0, V.W, ay, D); rect(c, 0, ay + ah, V.W, V.H - ay - ah, D); rect(c, 0, ay, ax, ah, D); rect(c, ax + aw, ay, V.W - ax - aw, ah, D);
    const sw = (x0, y0, w0, h0) => { if (w0 > 0 && h0 > 0) hit(x0, y0, w0, h0, () => {}, { quiet: true }); };
    sw(0, 0, V.W, ay); sw(0, ay + ah, V.W, V.H - ay - ah); sw(0, ay, ax, ah); sw(ax + aw, ay, V.W - ax - aw, ah);
    glow(c, a.x + a.w / 2, a.y + a.h / 2, Math.max(a.w, a.h) * 0.7, PAL.lamp0, 0.5 + 0.3 * Math.sin(G.t * 5));
  }
  const msg = L(tip.t), w = Math.min(V.cw - 16, 200), lines = wrap(msg, w - 12), h = lines.length * LINE + 34;
  const x = Math.max(V.cx + 4, Math.min(V.cx + V.cw - w - 4, a.x + a.w / 2 - w / 2));
  const y = tip.below ? a.y + a.h + 8 : a.y - h - 10;
  // ram runt knappen
  const pulse = Math.sin(G.t * 6) > 0 ? 1 : 0;
  for (let k = 0; k < 2; k++) { const o = 2 + pulse + k; rect(c, a.x - o, a.y - o, a.w + o * 2, 1, PAL.lamp0); rect(c, a.x - o, a.y + a.h + o - 1, a.w + o * 2, 1, PAL.lamp0); rect(c, a.x - o, a.y - o, 1, a.h + o * 2, PAL.lamp0); rect(c, a.x + a.w + o - 1, a.y - o, 1, a.h + o * 2, PAL.lamp0); }
  panel(c, x, y, w, h, 'brass');
  hit(x, y, w, h, () => {}, { quiet: true });
  lines.forEach((l, i) => text(c, l, x + 6, y + 5 + i * LINE, { color: PAL.ink0 }));
  const ax = Math.round(a.x + a.w / 2);
  if (tip.below) for (let i = 0; i < 5; i++) rect(c, ax - i, y - 5 + i, i * 2 + 1, 1, PAL.brass4); else for (let i = 0; i < 5; i++) rect(c, ax - 4 + i, y + h + i, 9 - i * 2, 1, PAL.brass4);
  // steg x av 5 och «Hoppa över» som en riktig knapp
  text(c, L(['Step {0} of 5', 'Steg {0} av 5'], tip.step + 1), x + 6, y + h - 14, { color: PAL.brass4 });
  const sl = L(['Skip guide', 'Hoppa över']), sbw = textW(sl) + 14;
  button(c, x + w - sbw - 4, y + h - 19, sbw, 16, sl, () => { S.seen.guide = 99; persist(); G.st8('guide_hoppad'); G.tipBlock = false; }, { kind: 'cream', noRivets: true });
}

export function drawScreen(c, dt) {
  if (G.renov && G.screen !== 'lane') { const r0 = G.renov.sh; G.renov = null; G.onRenovated?.(r0); }
  if (G.screen === 'lane') drawLane(c, dt);
  else if (G.screen === 'shop') drawShop(c);
  else if (G.screen === 'more') drawMore(c);
  else drawWorkshop(c, dt);
  drawHud(c);
  drawTabs(c);
  // morgonen: kvällens blå slöja tonar bort och lampan tänds
  if (G.morning != null) { const k = (G.t - G.morning) / 1.6; if (k >= 1) G.morning = null; else { rect(c, 0, 0, V.W, V.H, `rgba(22,30,58,${(0.72 * (1 - k)).toFixed(3)})`); glow(c, V.cx + V.cw / 2, V.top + 26 + 22, 30 + 60 * k, PAL.lamp0, 1.4 * k); } }
  drawTips(c);
}
void px; void disc; void ellipse; void dot; void capacity; void PRODUCTS; void ITEM_INFO;
