// Verkstaden: kön vid dörren, kunden vid disken, arbetsbänken med lagningen och dagens slut.
// Kunden kliver in under ringklockan, berättar om saken, du lagar den med handgrepp och lämnar tillbaka den.
import { V, PAL, SHADOW, rect, px, disc, ball, ellipse, glow, rainfall, dither, panel, icon, label, snowing, sprite, fond, line, rnd } from './gfx.js';
import { text, para, wrap, textW, LINE } from './font.js';
import { button, hit, pointer } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { play, blip } from './sound.js';
import { person } from './people.js';
import { trophyIcon } from './ikoner.js';
import { kula, lada, cyl, svarv, poly, ror, ring, tecken, ramp5, bland, bage } from './rita.js';
import { thumb } from './items.js';
import { PEOPLE, ITEM_INFO, AGAIN, NEED_TOOL, SHOPS, WINTER_LINES, DECOR, TROPHIES } from './data.js';
import { nick, S, persist, ensureQueue, dayOver, capacity, finishRepair, sendWaiting, canFix, missingTools, toolOf, autoPolish, owns, offerOn, nextShop, payFor, tipFor, hasTool, canRenovate, nastaDel } from './state.js';
import { startRepair, drawRepair, previewRepair, progress, stepLabel, stepNow, repair, clearRepair, stepTool, toolIcon } from './steps.js';

// W: verkstadens läge. phase: idle → enter → talk → fix → done → leave → idle
export const W = { phase: 'idle', cust: null, t: 0, typed: 0, earned: 0, leaveT: 0, coinFx: [], litFx: 0, rang: false };
const LEAVE = 1.5, HAND = 0.4;   // kunden går: först lämnas saken över (HAND s), sedan går hen ut genom dörren
export const layout = () => {
  const top = V.top + 26, wallH = 96, counterY = top + wallH, tabsY = V.H - V.bot - 32;
  const infoH = 26, benchY = counterY + 12, benchH = Math.max(150, tabsY - infoH - benchY - 2);
  return { top, wallH, counterY, benchY, benchH, infoY: benchY + benchH + 2, tabsY, x: V.cx, w: V.cw };
};
const line2 = (cust) => {
  if (cust.winter && WINTER_LINES[cust.item]) { const [say, thanks] = WINTER_LINES[cust.item]; return { say, thanks }; }
  const P = PEOPLE[cust.p], vis = P.visits[cust.v];
  if (vis && !cust.again && vis.item === cust.item) return vis;
  const a = AGAIN[(cust.v + cust.p.length) % AGAIN.length];
  return { say: a[0], thanks: a[1] };
};
export const custName = (cust) => L(PEOPLE[cust.p].name);

function nextCustomer() {
  const q = ensureQueue();
  if (dayOver() || !q.length) { W.phase = 'idle'; W.cust = null; return; }
  W.cust = q[0]; W.phase = 'enter'; W.t = 0; W.typed = 0;
  play('ringklocka');
}
export function workshopTick(dt) {
  W.t += dt;
  if (W.phase === 'idle' && !G.modal && !G.tipBlock && !dayOver() && (S.queue?.length) && W.t > 0.5) nextCustomer();
  if (W.phase === 'enter' && W.t > 0.9) { W.phase = 'talk'; W.t = 0; W.typed = 0; }
  if (W.phase === 'talk' || W.phase === 'done') { const before = Math.floor(W.typed); W.typed += dt * 38; if (Math.floor(W.typed) !== before && Math.floor(W.typed) % 3 === 0) blip(PEOPLE[W.cust.p].voice); }
  if (W.phase === 'fix' && repair()?.done && W.t > 0) { W.phase = 'done'; W.t = 0; W.typed = 0; play('mummel_glad', 0.8); G.onFixed?.(W.cust); }
  if (W.phase === 'leave' && W.t > LEAVE) { W.phase = 'idle'; W.t = 0; W.cust = null; clearRepair(); G.onCustomerGone?.(); }
}

function take() {
  const c = W.cust;
  if (!canFix(c.item)) {
    // saken kräver ett verktyg spelaren inte har: kunden kommer tillbaka när det finns
    const miss = missingTools(c.item);
    sendWaiting(c);
    W.phase = 'leave'; W.t = 0; W.rang = false; W.starSnd = null; play('mummel_hm');
    G.onNeedTool?.(c, miss);
    return;
  }
  if (ITEM_INFO[c.item].glue && S.glue < 1) { G.show('glue'); return; }
  W.phase = 'fix'; W.t = 0;
  if (c.special && !S.seen.special) { S.seen.special = 1; persist(); }
  startRepair(c, { autoPolish: autoPolish(), first: S.repaired === 0 });
  play('oppna');
  G.st8(S.repaired === 0 ? 'forsta_lagning_start' : 'lagning_start');
}
function giveBack() {
  const c = W.cust, res = finishRepair(c, repair()?.stars | 0);
  W.earned += res.pay;
  const n = Math.max(4, Math.min(6, Math.round(res.pay / 12)));
  for (let i = 0; i < n; i++) W.coinFx.push({ t: -i * 0.07, n: i === 0 ? res.pay : 0, dx: (i - n / 2) * 7, dy: (i % 2) * 6 });
  G.coinFrom = S.coins - res.pay;   // överradens räknare räknas upp när mynten landar
  W.litFx = 0.001;
  play('mynt');
  W.phase = 'leave'; W.t = 0; W.rang = false;
  G.onPaid?.(c, res);
}

// en stjärna i pixelstil, 13×13 (ljus uppifrån vänster, mörk kontur, tänd eller släckt)
const STAR = ['......#......', '.....#o#.....', '.....#o#.....', '....#ooo#....', '#####ooo#####', '#ooooooooooo#', '.#ooooooooo#.',
  '..#ooooooo#..', '...#ooooo#...', '...#oo#oo#...', '..#oo#.#oo#..', '..#o#...#o#..', '..##.....##..'];
const STAR7 = ['...#...', '..#o#..', '##ooo##', '#ooooo#', '.#ooo#.', '.#o#o#.', '.##.##.'];
export function pstar(c, x, y, on, sm = 1, liten = false) {
  (liten ? STAR7 : STAR).forEach((row, j) => { for (let i = 0; i < row.length; i++) {
    const ch = row[i]; if (ch === '.') continue;
    const col = ch === '#' ? (on ? PAL.lamp4 : PAL.wood4) : !on ? PAL.wood3 : (liten ? (j < 3 ? PAL.lamp0 : PAL.lamp1) : i + j < 10 ? PAL.lamp0 : j > 8 ? PAL.lamp2 : PAL.lamp1);
    rect(c, x + i * sm, y + j * sm, sm, sm, col);
  } });
}
// stjärnorna över knappen: de tänds en i taget, och vid tre kommer dricksen (rapportens s4)
function drawStars(c, cx, y, cust) {
  const st = repair()?.stars | 0; if (!st) return;
  for (let i = 0; i < 3; i++) {
    const k = Math.max(0, Math.min(1, (W.t - 0.15 - i * 0.18) * 5)), on = i < st && k > 0;
    const sx = cx - 30 + i * 22, bob = on ? Math.round(Math.sin(Math.min(1, k) * Math.PI) * -3) : 0;
    if (on && !W.starSnd?.[i] && k > 0) { (W.starSnd ||= [])[i] = 1; play('pling'); }
    pstar(c, sx - 6, y + bob, on);
  }
  const tip = tipFor(cust, st);
  if (tip && W.t > 0.8) text(c, L(['+{0} tip', '+{0} dricks'], tip), cx + 40, y + 4, { color: PAL.lamp0, shadow: PAL.ink0 });
}

// ---------- ritningen ----------
export function drawWorkshop(c, dt) {
  const Lo = layout(), { x, w, top, counterY, benchY, benchH } = Lo;
  workshopTick(dt);
  // bakväggen: honungsfärgade brädor eller vald tapet, panel nertill, taklist upptill (ritas en gång)
  const tp = S.decor?.tapet && DECOR.find((d) => d.id === S.decor.tapet), wh = counterY - top;
  fond(c, 'vagg' + (tp?.id || '') + x, 0, top, V.W, wh, (g, WW, H) => vagg(g, WW, H, x, tp));
  // fönstret (höger) med gardiner och gatan utanför
  const wx = x + w - 66, wy = top + 8;
  fond(c, 'fon' + (snowing() ? 1 : 0), wx, wy, 54, 42, utsikt);
  for (let i = 0; i < 5; i++) if ((S.lit + i) % 2 === 0 || i < S.shopIdx) { const lx = wx + 5 + i * 11, ly = wy + 28 - (i % 2) * 5; rect(c, lx, ly, 3, 4, PAL.lamp1); rect(c, lx, ly, 3, 1, PAL.lamp0); }
  if (W.litFx > 0) { W.litFx += dt; const k = Math.min(1, W.litFx / 1.6), i = S.repaired % 5, lx = wx + 5 + i * 11, ly = wy + 28 - (i % 2) * 5;
    rect(c, lx, ly, 3, 4, PAL.lamp0); glow(c, lx + 1, ly + 1, 6 + 14 * Math.sin(k * Math.PI), PAL.lamp0, 1.4 * (1 - k * 0.6)); if (k >= 1) W.litFx = 0; }
  rainfall(c, wx, wy, 54, 42, G.t, 0.6);
  // vinterlyktan (Vinterveckans pris) hänger i fönstret
  if (S.winterPrize) { sprite(c, wx + 40, wy, 16, 22, 8, 0, (g, a, b) => { rect(g, a, b, 1, 6, PAL.ink0); poly(g, [[a - 4, b + 9], [a, b + 5], [a + 4, b + 9]], '#d8483e', PAL.ink0); lada(g, a - 5, b + 8, 10, 10, '#f6d050'); rect(g, a - 1, b + 11, 2, 5, '#fff6c0'); lada(g, a - 6, b + 16, 12, 4, '#d8483e'); }, 'vinterlykta'); glow(c, wx + 40, wy + 12, 12 + Math.sin(G.t * 3), PAL.lamp0, 1.2); }
  sprite(c, wx, wy, 78, 62, 12, 9, fonsterram, 'fonster');
  // hyllan med lagade saker och pokaler. Lampan hänger i mitten, så platsen under den är tom
  const krona = S.decor?.ljuskrona, sx0 = x + 60, sw0 = w - 132;
  sprite(c, sx0, top + 22, sw0 + 8, 14, 4, 2, (g, a, b) => { for (const q of [10, sw0 - 14]) { poly(g, [[a + q, b + 3], [a + q + 5, b + 3], [a + q, b + 9]], '#7c4a2a', PAL.ink0); } lada(g, a - 2, b, sw0 + 4, 4, '#b87c48'); }, 'hylla' + sw0);
  { const tro = Object.keys(TROPHIES).filter((k) => S.decor?.[k]), namnW = S.decor?.skylt ? textW(nick() || 'Tinker Lane') + 18 : 0;
    const mitt = w / 2 - 60, plats = [mitt - 23, mitt + 24, mitt - 45].filter((p) => p > (namnW > 60 ? namnW - 50 : 6) && p < sw0 - (S.decor?.vaggur ? 24 : 4));
    const sak = S.cards.slice(-plats.length); let n = 0;
    for (const p of plats) { const px2 = sx0 + p; if (n < tro.length) trophyIcon(c, tro[n], px2, top + 14); else { const cd = sak[n - tro.length]; if (cd) thumb(c, PEOPLE[cd.p].visits[cd.v]?.item || 'klocka', px2 - 10, top + 2, 20); } n++; }
    // fler pokaler än platser: resten får vila på panelen
    tro.slice(plats.length).forEach((k, q) => trophyIcon(c, k, x + w / 2 - 6 + q * 14, counterY - 22)); }
  if (!S.decor?.tagbana) sprite(c, x + w / 2 + 6, top + 32, 44, 32, 2, 2, vaggverktyg, 'vaggverktyg');
  // lampan i taket (byts mot ljuskronan när den är köpt)
  if (!krona) { sprite(c, x + w / 2, top - 2, 30, 26, 15, 1, (g, a, b) => { rect(g, a - 1, b, 2, 6, PAL.ink0); kula(g, a, b + 15, 3.4, 3.4, '#fff0a0'); svarv(g, 'taklampa', a, b + 6, 9, (v) => 3 + Math.sqrt(v) * 8.6, '#4c8a58'); rect(g, a - 11, b + 14, 22, 1, '#d8ecc0'); }, 'taklampa'); }
  else sprite(c, x + w / 2, top - 2, 44, 30, 22, 1, (g, a, b) => { rect(g, a - 1, b, 2, 8, '#8a6428'); bage(g, a, b + 6, 14, 2.4, 0.15, Math.PI - 0.15, '#e2b04c'); kula(g, a, b + 9, 3, 3, '#e2b04c'); for (const q of [-15, -8, 0, 8, 15]) { const d = 20 - Math.abs(q) * 0.72; rect(g, a + q - 1, b + d - 8, 3, 5, PAL.ink0); rect(g, a + q, b + d - 7, 1, 4, '#fff4dc'); rect(g, a + q, b + d - 10, 1, 2, '#ffd050'); kula(g, a + q + 0.5, b + d + 2, 1.5, 2, '#a8e4f0'); } }, 'ljuskrona');
  if (krona) for (let i = 0; i < 3; i++) if (Math.sin(G.t * 3 + i * 2) > 0.6) rect(c, x + w / 2 + [-15, 0, 15][i], top + [9, 21, 9][i], 1, 1, PAL.white);
  glow(c, x + w / 2, top + 20, S.decor?.lampa || krona ? 80 : 60, PAL.lamp1, S.decor?.lampa || krona ? 0.9 : 0.7);
  drawDecor(c, x, w, top, counterY);
  // dörren (vänster) med ringklockan
  const dx = x + 6, dy = top + 18;
  const leaveK0 = W.phase === 'leave' ? Math.max(0, (W.t - (repair()?.done ? HAND : 0)) / (LEAVE - (repair()?.done ? HAND : 0))) : 0;
  const doorOpen = W.phase === 'enter' || leaveK0 > 0.55;
  if (W.phase === 'leave' && leaveK0 > 0.55 && !W.rang) { W.rang = true; play('ringklocka', 0.6); }
  if (doorOpen) { fond(c, 'dorrut', dx, dy, 30, counterY - dy, (g, a, b) => { rect(g, 0, 0, a, b, '#22344e'); rect(g, 0, 0, a, 18, '#1c2a42'); hus(g, 2, 40, 12, 26, '#3a5068', 1); hus(g, 16, 44, 13, 22, '#34485e', 0); rect(g, 0, b - 14, a, 14, '#4e6070'); for (let i = 0; i < 4; i++) rect(g, (i * 9) % 27, b - 12 + i * 3, 6, 1, '#7a90a0'); }); rainfall(c, dx, dy, 30, counterY - dy, G.t, 0.7); }
  sprite(c, dx, dy, 42, counterY - dy + 8, 6, 6, (g, a, b) => dorr(g, a, b, counterY - dy, doorOpen), 'dorr' + (doorOpen ? 1 : 0) + (counterY - dy));
  const ring2 = (W.phase === 'enter' && W.t < 0.5) || (W.phase === 'leave' && leaveK0 > 0.55 && leaveK0 < 0.8) ? Math.round(Math.sin(G.t * 40) * 2) : 0;
  sprite(c, dx + 15 + ring2, dy - 5, 14, 12, 7, 2, (g, a, b) => { rect(g, a, b - 2, 1, 3, PAL.ink0); svarv(g, 'dklocka', a, b + 1, 6, (v) => 1.6 + v * v * 3, '#e2b04c'); rect(g, a - 1, b + 7, 2, 2, PAL.ink0); }, 'dorrklocka');
  // kön: små figurer vid dörren (den som står vid disken räknas inte)
  const q = S.queue || [], waiting = q.filter((cq) => cq !== W.cust);
  const room = capacity() - S.served - (W.cust && W.phase !== 'leave' ? 1 : 0);
  waiting.slice(0, 4).forEach((cq, i) => {
    const px2 = dx + 46 + i * 15, py = counterY - 2;
    person(c, cq.p, px2, py, { s: 5, t: G.t + i, mood: i < room ? 'hm' : 'ledsen' });
    if (cq.special) pstar(c, px2 - 4, py - 34, true, 1, true);
    else if (i >= room) text(c, '…', px2 - 3, py - 34, { color: PAL.cream });
  });
  // mässingsskylten: fler i kön än du hinner med i dag → Extra arbetsbänk
  // fler i kön än du hinner med i dag → skylten för Extra arbetsbänk i informationsraden (drawInfo)
  W.benchSign = !owns('arbetsbank') && waiting.length > Math.max(0, room) && S.day >= 2;
  if (W.benchSign && !S.seen.benchSign) { S.seen.benchSign = 1; persist(); G.st8('arbetsbank_visad'); }
  // kunden
  const cust = W.cust;
  if (cust) {
    const enterK = W.phase === 'enter' ? Math.min(1, W.t / 0.9) : 1;
    const fixed = W.phase === 'leave' && repair()?.done;
    const leaveK = Math.min(1, leaveK0);
    const cx = Math.round(dx + 16 + (x + w / 2 - 30 - dx - 16) * enterK - leaveK * (x + w / 2 - dx - 30));
    const walking = (W.phase === 'enter' && enterK < 1) || (W.phase === 'leave' && leaveK > 0 && leaveK < 1);
    const step = walking ? Math.round(Math.abs(Math.sin(G.t * 13)) * 2) : 0;   // ett gungande steg i takt
    const mood = W.phase === 'done' || fixed ? 'glad' : W.phase === 'leave' ? 'ledsen' : 'hm';
    c.save(); if (W.phase === 'leave' && leaveK > 0.75) c.globalAlpha = Math.max(0, 1 - (leaveK - 0.75) * 4);
    person(c, cust.p, cx, counterY + 2 - step, { s: 11, t: G.t, mood, hold: W.phase === 'talk' || W.phase === 'enter' || (fixed && W.t > HAND) });
    if (W.phase === 'talk' || W.phase === 'enter' || W.phase === 'leave') {
      if (fixed && W.t < HAND) {
        // den lagade saken glider från bänken till kundens händer
        const k = W.t / HAND, e = 1 - (1 - k) * (1 - k), bx0 = x + w / 2 - 24, by0 = benchY + 60;
        thumb(c, cust.item, bx0 + 12 + (cx + 12 - bx0 - 12) * e, by0 + (counterY - 26 - step - by0) * e - Math.sin(k * Math.PI) * 18, 24);
      } else thumb(c, cust.item, cx + 12, counterY - 26 - step, 24);
    }
    c.restore();
  }
  // lagaren (du) bakom bänken, till höger
  person(c, 'me', x + w - 27, counterY + 2, { s: 9, t: G.t, mood: W.phase === 'done' ? 'glad' : 'hm' });
  // disken: en tjock skiva med profilerad kant och skugga över bänken
  fond(c, 'disk', 0, counterY, V.W, 12, (g, a) => { rect(g, 0, 0, a, 12, PAL.wood4); rect(g, 0, 1, a, 4, '#d8a060'); rect(g, 0, 1, a, 1, '#f0c890'); for (let i = 0; i < a / 26; i++) rect(g, Math.floor(rnd(i * 5 + 2) * a), 3, 9 + (i % 3) * 4, 1, '#c08a4c'); rect(g, 0, 5, a, 1, PAL.wood3); rect(g, 0, 6, a, 4, '#a86c3c'); rect(g, 0, 6, a, 1, '#c08448'); rect(g, 0, 9, a, 1, '#7c4a2a'); for (let i = 6; i < a; i += 24) { rect(g, i, 7, 2, 2, PAL.brass1); rect(g, i + 1, 8, 1, 1, PAL.brass4); } });
  // Startpaketet: en låda på disken tills spelaren köper det eller säger «Inte nu»
  if (offerOn() && W.phase !== 'fix') {
    const bx = x + w / 2 + 6, by = counterY - 14;
    icon(c, 'crate', bx, by);
    if (Math.sin(G.t * 4) > 0) rect(c, bx + 14, by - 2, 2, 2, PAL.lamp0);
    hit(bx - 6, by - 14, 28, 30, () => { G.st8('startpaket_lada'); G.show('offer'); });
  }
  // arbetsbänken: mörka plankor och en blågrön arbetsmatta med rutnät, så att saken syns tydligt
  const box = { x: x + 2, y: benchY + 18, w: w - 4, h: benchH - 20 };
  fond(c, 'bank' + x, 0, benchY, V.W, benchH, (g, a, b) => bank(g, a, b, x, w, box, benchY));
  rect(c, 0, benchY, V.W, 3, 'rgba(30,18,14,0.35)');
  W.box = box;
  if (W.phase === 'fix' || W.phase === 'done') {
    if (W.phase === 'fix') {
      // instruktionen på en pappersetikett överst på bänken
      const s = stepNow();
      const lab = stepLabel(), lw = Math.min(w - 8, textW(lab) + 26);
      label(c, x + (w - lw) / 2, benchY + 3, lw, 14);
      if (s) toolIcon(c, stepTool(s), x + (w - lw) / 2 + 3, benchY + 2);
      text(c, lab, x + (w - lw) / 2 + 21, benchY + 6, { color: PAL.ink1 });
    }
    drawRepair(c, box, W.phase === 'fix' || W.phase === 'done' ? dt : 0);
  } else if (cust && (W.phase === 'enter' || W.phase === 'talk')) {
    // saken ligger stor på bänken medan kunden berättar, med vad som är fel
    previewRepair(c, box, cust, W.phase === 'enter' ? Math.min(1, W.t / 0.9) : 1, S.repaired === 0);
    if (W.phase === 'talk') { const f = L(ITEM_INFO[cust.item].fel || ['', '']), lw = textW(f) + 14, ly = benchY + benchH - 58; if (f) { label(c, x + (w - lw) / 2, ly, lw, 14); text(c, f, x + w / 2, ly + 3, { align: 'c', color: PAL.ink1 }); } }
  } else if (!cust && dayOver()) {
    // dagens slut: skylten «Stäng för i dag»
    panel(c, x + 16, benchY + 30, w - 32, 70, 'brass');
    text(c, L(['Day {0} is done!', 'Dag {0} är klar!'], S.day), x + w / 2, benchY + 40, { align: 'c', color: PAL.ink0 });
    text(c, L(['{0} coins earned today', '{0} mynt i dag'], W.earned), x + w / 2, benchY + 52, { align: 'c', color: PAL.brass4 });
    button(c, x + 30, benchY + 70, w - 60, 22, L(['Close for the night', 'Stäng för kvällen']), () => G.onCloseDay?.(), { kind: 'lamp' });
  } else if (!cust) {
    text(c, L(['The bell will ring soon …', 'Snart ringer klockan …']), x + w / 2, benchY + 60, { align: 'c', color: PAL.wood0 });
  }
  // pratbubblan: berättelsen eller tacket
  if (cust && (W.phase === 'talk' || W.phase === 'done')) drawStory(c, Lo, cust);
  // knapparna
  if (W.phase === 'talk') {
    const ok = canFix(cust.item);
    const bh = Math.max(28, Math.ceil(V.h44 * 48 / 44) - 2), by = benchY + benchH - bh - 10;
    if (ok) button(c, x + 40, by, w - 80, bh, L(['Take it', 'Ta emot']), take, { kind: 'lamp', icon: 'workshop' });
    else button(c, x + 24, by, w - 48, bh, L(['I need a new tool', 'Jag behöver ett verktyg']), take, { kind: 'brass', icon: 'toolbox' });
    W.btn = { x: x + 40, y: by, w: w - 80, h: bh };
  }
  if (W.phase === 'done') drawStars(c, x + w / 2, benchY + benchH - Math.max(28, Math.ceil(V.h44 * 48 / 44) - 2) - 26, cust);
  if (W.phase === 'done' && W.t > 0.6) { const bh = Math.max(28, Math.ceil(V.h44 * 48 / 44) - 2), by = benchY + benchH - bh - 6; button(c, x + 30, by, w - 60, bh, L(['Hand it back · {0}', 'Lämna tillbaka · {0}'], payFor(cust) + tipFor(cust, repair()?.stars | 0)), giveBack, { kind: 'lamp', icon: 'coin' }); W.btn = { x: x + 30, y: by, w: w - 60, h: bh }; }
  // mynt som flyger upp till räknaren
  W.coinFx = W.coinFx.filter((f) => (f.t += dt) < 0.9);
  const hx = V.cx + 6 + textW(L(['Day {0}', 'Dag {0}'], S.day)) + 8, hy = V.top + 4;   // myntikonen i överraden
  for (const f of W.coinFx) {
    if (f.t < 0) continue;
    const k = f.t / 0.9, e = k * k, sx = x + w / 2 - 8 + f.dx, sy = benchY + 50 + f.dy;
    icon(c, 'coin', sx + (hx - sx) * e, sy + (hy - sy) * e - Math.sin(k * Math.PI) * 22);
    if (f.n) text(c, '+' + f.n, x + w / 2 + 14, benchY + 44 - k * 30, { color: PAL.brass0, outline: PAL.ink0 });
  }
  drawInfo(c, Lo);
}

// en mätare med rundade ändar
export function matare(c, x, y, w, h, p, col = '#e8a03c') {
  const R = ramp5(col), f = Math.round((w - 2) * Math.max(0, Math.min(1, p)));
  rect(c, x + 1, y, w - 2, h, PAL.ink0); rect(c, x, y + 1, w, h - 2, PAL.ink0); rect(c, x + 1, y + 1, w - 2, h - 2, '#4a3230');
  if (f > 0) { rect(c, x + 1, y + 1, f, h - 2, R[2]); rect(c, x + 1, y + 1, f, 1, R[0]); if (h > 6) rect(c, x + 1, y + 2, f, 1, R[1]); rect(c, x + 1, y + h - 2, f, 1, R[3]); }
}
// ---------- rummets delar ----------
// ett litet hus i nattgatan (fönstret, dörren): gavel eller sadeltak
function hus(g, x, y, w, h, col, gavel) { const R = ramp5(col); rect(g, x, y, w, h, col); rect(g, x, y, 1, h, R[1]); rect(g, x + w - 2, y, 2, h, R[3]); const n = gavel ? Math.ceil(w / 2) : 5; for (let i = 0; i < n; i++) rect(g, gavel ? x - 1 + i : x - 1 + Math.floor(i / 2), y - 1 - i, gavel ? w + 2 - i * 2 : w + 2 - Math.floor(i / 2) * 2, 1, i === n - 1 ? R[2] : R[4]); }
function utsikt(g, W2, H) {
  rect(g, 0, 0, W2, H, '#22365a'); rect(g, 0, 0, W2, 9, '#1a2a48'); rect(g, 0, 20, W2, 22, '#2c4468');
  kula(g, 44, 8, 4, 4, '#e8e4c8', { kant: false, matt: 1 }); for (const [a, b, l] of [[2, 6, 14], [8, 8, 16], [26, 12, 12]]) rect(g, a, b, l, 2, '#30486c');
  for (let i = 0; i < 5; i++) hus(g, 1 + i * 11, 24 - (i % 2) * 5, 10, 18 + (i % 2) * 5, ['#4a5c80', '#5c5478', '#40607a', '#64506c', '#486484'][i], i % 2 === 0);
  for (let i = 0; i < 5; i++) rect(g, 5 + i * 11, 28 - (i % 2) * 5, 3, 4, '#24344e');
  rect(g, 0, 37, W2, 5, snowing() ? '#f4f0ec' : '#3c4c62'); if (!snowing()) for (let i = 0; i < 6; i++) rect(g, (i * 10) % 52, 38 + (i % 3), 5, 1, '#6a8298');
}
function fonsterram(g, x, y) {
  const T = '#b87c48', F = '#c8505a', Q = ramp5(F);
  for (const [a, b, l, h] of [[-4, -4, 62, 5], [-4, 0, 5, 44], [53, 0, 5, 44]]) lada(g, x + a, y + b, l, h, T);
  lada(g, x + 25, y, 4, 43, T); lada(g, x, y + 19, 54, 4, T); rect(g, x + 26, y + 20, 2, 2, ramp5(T)[2]);
  // gardinerna: veck och uppknutna med band
  for (const s of [0, 1]) { const m = (a, w2) => (s ? x + 54 - a - w2 : x + a); for (let j = 0; j < 40; j++) { const b = j < 24 ? 12 - Math.round(j * j * 0.012) : 5 + Math.round((j - 24) * 0.28); rect(g, m(-5, b + 1), y - 1 + j, b + 1, 1, PAL.ink0); rect(g, m(-5, b), y - 1 + j, b, 1, F); for (let k = 0; k < b; k++) if (k % 4 === 1) rect(g, m(-5 + k, 1), y - 1 + j, 1, 1, Q[1]); else if (k % 4 === 3) rect(g, m(-5 + k, 1), y - 1 + j, 1, 1, Q[3]); } rect(g, m(-5, 7), y + 22, 7, 2, '#f0c860'); }
  cyl(g, x - 8, y - 6, 70, 5, '#e2b04c', { liggande: 1 }); kula(g, x - 8, y - 3.5, 2.6, 2.6, '#e2b04c'); kula(g, x + 62, y - 3.5, 2.6, 2.6, '#e2b04c');
  lada(g, x - 7, y + 42, 68, 6, '#c98e52', { hog: 1 });
}
function dorr(g, x, y, h, oppen) {
  const T = '#a8683c'; lada(g, x - 4, y - 4, 38, 5, T); lada(g, x - 4, y, 5, h + 4, T); lada(g, x + 29, y, 5, h + 4, T);
  if (oppen) { poly(g, [[x + 1, y + 1], [x + 7, y + 5], [x + 7, y + h], [x + 1, y + h]], '#4c8276', PAL.ink0); rect(g, x + 5, y + 34, 1, 2, PAL.brass0); return; }
  lada(g, x + 1, y, 28, h + 4, '#4c8a7e', { hog: 1 });
  // rutan med kvällsljus, två speglar och ett mässingshandtag
  lada(g, x + 5, y + 4, 20, 21, '#3a6c64'); lada(g, x + 6, y + 5, 18, 19, '#5c7ca0', { inre: 1 }); for (const [a, b, l] of [[8, 14, 5], [16, 9, 6], [9, 9, 3]]) line(g, x + a, y + b + 4, x + a + l, y + b + 4 - l, '#8cb0c8'); rect(g, x + 14, y + 6, 2, 17, '#3a6c64'); rect(g, x + 7, y + 14, 16, 1, '#3a6c64');
  for (const a of [5, 16]) lada(g, x + a, y + 30, 9, h - 42, '#458074', { inre: 1 });
  rect(g, x + 2, y + h - 8, 26, 1, '#366058'); kula(g, x + 25, y + 37, 2, 2, '#e2b04c');
}
function vaggverktyg(g, x, y) {
  // en verktygstavla: såg, hammare och skiftnyckel på krokar
  lada(g, x, y, 38, 25, '#9c6a40', { inre: 0 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) rect(g, x + 4 + i * 6, y + 4 + j * 5, 1, 1, '#6e4426');
  poly(g, [[x + 4, y + 5], [x + 9, y + 4], [x + 8, y + 20], [x + 5, y + 20]], '#b8c4c8', PAL.ink0); lada(g, x + 3, y + 3, 7, 5, '#c8503e');
  ror(g, x + 17, y + 7, x + 17, y + 20, 2.6, 2.6, '#d8a468'); lada(g, x + 12, y + 4, 11, 5, '#98a4ac');
  ror(g, x + 30, y + 9, x + 30, y + 19, 3, 3, '#a8b4ba'); ring(g, x + 30, y + 7, 4, 1.8, '#a8b4ba'); rect(g, x + 29, y + 2, 2, 4, '#9c6a40');
}
function vagg(g, WW, H, x, tp) {
  if (tp) {
    const [a, b] = tp.tapet, R = ramp5(a), m = tp.id === 'tapet_sammet' ? '#e2b04c' : bland(a, '#fff4dc', 0.55);
    rect(g, 0, 0, WW, H, a); for (let xx = (x % 16) - 16; xx < WW; xx += 16) { rect(g, xx, 0, 8, H, b); rect(g, xx, 0, 1, H, R[3]); rect(g, xx + 8, 0, 1, H, R[1]); }
    // små blad och blommor i ränderna
    for (let yy = 6, r = 0; yy < H - 18; yy += 13, r++) for (let xx = (x % 16) - 4 + (r % 2) * 8; xx < WW; xx += 16) { rect(g, xx, yy, 1, 5, m); rect(g, xx - 1, yy + 1, 3, 1, m); rect(g, xx - 2, yy + 3, 2, 1, m); rect(g, xx + 1, yy + 3, 2, 1, m); }
  } else {
    const col = '#a86e40', R = ramp5(col);
    for (let xx = (x % 14) - 14, n = 0; xx < WW; xx += 14, n++) { const t = bland(col, n % 2 ? R[1] : R[3], rnd(n * 9 + 4) * 0.22); rect(g, xx, 0, 14, H, t); rect(g, xx, 0, 1, H, R[4]); rect(g, xx + 1, 0, 1, H, bland(t, R[1], 0.5)); for (let k = 0; k < 4; k++) { const q = rnd(n * 23 + k * 5); rect(g, xx + 4 + Math.floor(q * 8), Math.floor(q * 71 % 70), 1, 6 + Math.floor(q * 31 % 9), bland(t, R[3], 0.5)); } }
  }
  rect(g, 0, 0, WW, 2, PAL.wood4); rect(g, 0, 2, WW, 2, 'rgba(40,20,14,0.3)');
  // bröstpanelen med list och speglar
  const p = H - 20; rect(g, 0, p, WW, 20, '#7c4a2a'); rect(g, 0, p - 1, WW, 1, PAL.wood4); rect(g, 0, p, WW, 1, '#d09a60'); rect(g, 0, p + 1, WW, 2, '#a86c3c'); rect(g, 0, p + 3, WW, 1, PAL.wood4);
  for (let xx = (x % 28) - 28; xx < WW; xx += 28) lada(g, xx + 3, p + 6, 22, 16, '#8a5430', { inre: 1 });
}
function bank(g, WW, H, x, w, box, by) {
  const col = '#6a4028', R = ramp5(col), bh = 22;
  for (let yy = 0, n = 0; yy < H; yy += bh, n++) {
    const t = bland(col, n % 2 ? R[1] : R[3], rnd(n * 11 + 7) * 0.2); rect(g, 0, yy, WW, bh, t); rect(g, 0, yy, WW, 1, PAL.wood4); rect(g, 0, yy + 1, WW, 1, bland(t, R[1], 0.5));
    for (let k = 0; k < WW / 22; k++) { const q = rnd(n * 29 + k * 3); rect(g, Math.floor(q * WW), yy + 4 + Math.floor(q * 61 % 15), 8 + Math.floor(q * 37 % 16), 1, bland(t, R[3], 0.5)); }
    const sk = Math.floor(x + 24 + rnd(n * 7) * (w - 60)); rect(g, sk, yy, 1, bh, PAL.wood4); rect(g, sk + 1, yy + 1, 1, bh - 1, bland(t, R[1], 0.5)); for (const a of [-4, 4]) { rect(g, sk + a, yy + 5, 2, 2, PAL.wood4); rect(g, sk + a, yy + 5, 1, 1, '#a08478'); }
  }
  // mattan: skuren kant, rutnät och måttstreck
  const z = Math.max(1, Math.min(2.4, Math.min(box.w / 140, box.h / 144))), mw = Math.min(w - 16, Math.round(116 * z)), mh = Math.min(box.h - 4, Math.round(106 * z)), mx = Math.round(x + (w - mw) / 2), my = box.y - by + 1;
  rect(g, mx + 2, my + mh, mw - 2, 2, 'rgba(30,18,14,0.4)'); lada(g, mx, my, mw, mh, '#4c7468', { rund: 1 }); const M = ramp5('#4c7468');
  rect(g, mx + 4, my + 4, mw - 8, mh - 8, M[1]); rect(g, mx + 5, my + 5, mw - 10, mh - 10, '#466c62');
  for (let q = 12; q < mw - 10; q += 12) rect(g, mx + 5 + q, my + 5, 1, mh - 10, '#507a6e'); for (let q = 12; q < mh - 10; q += 12) rect(g, mx + 5, my + 5 + q, mw - 10, 1, '#507a6e');
  for (let q = 4; q < mw - 10; q += 4) rect(g, mx + 5 + q, my + 2, 1, q % 12 ? 1 : 2, '#c0d8b8');
}

// inredningen som köpts för mynt (data.js DECOR)
function drawDecor(c, x, w, top, counterY) {
  const D = S.decor || {}, ink = PAL.ink0;
  if (D.lampa) { const lx = x + w - 78; sprite(c, lx, counterY, 26, 32, 13, 30, (g, a, b) => { ror(g, a, b - 3, a, b - 18, 2, 2, '#e2b04c'); svarv(g, 'lampfot', a, b - 4, 5, (v) => 2 + v * 4, '#e2b04c'); kula(g, a, b - 17, 3, 2.6, '#fff0a0'); svarv(g, 'lampskarm', a, b - 28, 11, (v) => 4 + v * 5.6, '#d86a4a', { band: (v) => (v > 0.88 || v < 0.1 ? '#f0d090' : null) }); }, 'bordslampa'); glow(c, lx, counterY - 16, 32, PAL.lamp1, 0.7); }
  if (D.vaggur) {
    const cx = x + w - 82, cy = top + 11, sw = Math.sin(G.t * 3.2) * 3;
    sprite(c, cx, cy, 24, 42, 12, 11, (g, a, b) => { lada(g, a - 6, b + 4, 12, 24, '#8c5230', { hog: 1 }); lada(g, a - 4, b + 8, 8, 17, '#4a2e22', { inre: 1 }); poly(g, [[a - 8, b - 5], [a, b - 11], [a + 8, b - 5]], '#8c5230', ink); ring(g, a, b, 9, 6.4, '#a8683c'); ellipse(g, a, b, 6.5, 6.5, '#fff4dc'); for (const [p, q] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) px(g, a + p, b + q, '#7c4a2a'); }, 'vaggur');
    rect(c, Math.round(cx + sw * 0.4), cy + 12, 1, 7, PAL.brass1); disc(c, Math.round(cx + sw), cy + 20, 2, PAL.brass1);
    const m = G.t * 0.5, h = G.t * 0.04; line(c, cx, cy, cx + Math.sin(m) * 5, cy - Math.cos(m) * 5, ink); line(c, cx, cy, cx + Math.sin(h) * 3, cy - Math.cos(h) * 3, '#d8483e');
  }
  if (D.skylt) {
    const name = nick() || 'Tinker Lane', tw = textW(name) + 14, sx = x + 3;
    panel(c, sx, top + 1, tw, 13, 'brass'); text(c, name, sx + tw / 2, top + 3, { align: 'c', color: ink });
  }
  if (D.krukor) {
    const pot = (px2, py, big) => sprite(c, px2, py, 26, 36, 13, 33, (g, a, b) => { for (const [p, q, r] of [[-4, -10, 3.4], [4, -11, 3.6], [0, -14, 4], [-3, -16 - big, 3], [3, -17 - big, 3], [0, -8, 3.4]]) kula(g, a + p, b + q, r, r, '#5aa048', { matt: 1 }); svarv(g, 'kruka', a, b - 8, 8, (v) => (v < 0.25 ? 5.6 : 4.8 - v * 1.4), '#c86c48'); if (big) for (const [p, q, f] of [[-4, -17, '#f08ca4'], [2, -20, '#fff0f0'], [4, -13, '#f08ca4']]) { rect(g, a + p, b + q, 2, 2, f); } }, 'kruka' + big);
    pot(x + w - 58, top + 51, 0); pot(x + w - 7, counterY, 3);
  }
  // modelljärnvägen: en egen smal hylla under den stora, med ett tåg som kör fram och tillbaka
  if (D.tagbana) {
    const ry = top + 40, x0 = x + 60, x1 = x + w - 74, dir = Math.cos(G.t * 0.6) >= 0 ? 1 : -1;
    sprite(c, x0, ry, x1 - x0 + 6, 10, 3, 3, (g, a, b) => { rect(g, a, b - 1, x1 - x0, 1, '#c0ccd0'); lada(g, a - 2, b, x1 - x0 + 4, 4, '#b87c48'); }, 'rals' + (x1 - x0));
    const k = (Math.sin(G.t * 0.6) + 1) / 2, tx = Math.round(x0 + 2 + k * (x1 - x0 - 32));
    sprite(c, tx, ry - 1, 36, 18, 3, 14, (g, a, b) => { const f = (p, l) => (dir > 0 ? a + p : a + 28 - p - l); lada(g, f(0, 10), b - 8, 10, 7, '#d8584a'); rect(g, f(3, 4), b - 6, 4, 2, '#ffe08a'); lada(g, f(12, 7), b - 11, 7, 10, '#3f8a4c'); rect(g, f(14, 3), b - 9, 3, 3, '#ffe08a'); cyl(g, f(18, 9), b - 8, 9, 7, '#3f8a4c', { liggande: 1 }); cyl(g, f(22, 3), b - 12, 3, 5, '#54484c'); for (const p of [2, 6, 14, 20, 24]) kula(g, f(p, 0), b - 1, 1.6, 1.6, '#e2b04c'); }, 'minitag' + dir);
    for (let i = 0; i < 2; i++) { const q = (G.t * 0.9 + i / 2) % 1; c.save(); c.globalAlpha = 0.7 * (1 - q); disc(c, tx + (dir > 0 ? 23 : 5) - dir * q * 8, ry - 14 - q * 7, 1 + q * 2, PAL.paper); c.restore(); }
  }
  if (D.akvarium) {
    const ax = x + w - 66, ay = counterY;
    sprite(c, ax, ay, 28, 22, 3, 19, (g, a, b) => { lada(g, a, b - 16, 22, 16, '#58b4d8', { inre: 1 }); rect(g, a + 1, b - 15, 20, 2, '#c8f0f8'); rect(g, a + 1, b - 4, 20, 3, '#e0c088'); for (const [p, q] of [[17, 7], [19, 5], [3, 4]]) { rect(g, a + p, b - 3 - q, 1, q, '#4c8a36'); rect(g, a + p + 1, b - 1 - q, 1, 2, '#86c04a'); } lada(g, a + 6, b - 7, 5, 4, '#c8503e'); }, 'akvarium');
    for (let i = 0; i < 2; i++) { const v = G.t * (0.5 + i * 0.2) + i * 2, fx = ax + 9 + Math.sin(v) * 6, d = Math.cos(v) > 0 ? 1 : -1, fy = ay - 12 + i * 4; rect(c, Math.round(fx), fy, 3, 2, i ? '#f8b040' : '#f07838'); rect(c, Math.round(fx) + (d > 0 ? -1 : 3), fy, 1, 2, i ? '#e08828' : '#d05828'); }
    if (Math.floor(G.t * 3) % 3) px(c, ax + 14, ay - 8 - (Math.floor(G.t * 3) % 3) * 2, PAL.white);
  }
  if (D.globlampa) { const gx = x + w - 95, gy = counterY; sprite(c, gx, gy, 22, 26, 11, 24, (g, a, b) => { svarv(g, 'globfot2', a, b - 6, 6, (v) => 1.6 + v * v * 4, '#e2b04c'); kula(g, a, b - 13, 7, 7, '#ffd870'); tecken(g, a - 5, b - 18, ['..ggg....', '.gggg..g.', '.ggg..ggg', '..g...gg.', '..gg...g.', '...gg....', '...g.....'], { g: '#e09838' }); }, 'globlampa'); glow(c, gx, gy - 13, 20, PAL.lamp0, 0.8); }
  if (D.katt) {
    // katten ligger i fönstret och sover; den lyfter huvudet när klockan ringer
    const kx = x + w - 34, ky = top + 51, awake = W.phase === 'enter' || (W.phase === 'leave' && W.t > 0.8), sv = Math.sin(G.t * 2) > 0 ? 1 : 0;
    sprite(c, kx, ky, 36, 24, 18, 21, (g, a, b) => {
      const F = '#e89c40', R = ramp5(F); kula(g, a + 3, b - 4, 9, 4.6, F, { matt: 1 }); for (const p of [0, 4, 8]) rect(g, a + p, b - 8, 2, 3, R[3]); ror(g, a + 10, b - 2, a + 14, b - 3 - sv * 2, 3, 2.4, F, { matt: 1 });
      const hy = b - (awake ? 10 : 5), hx = a - 7; for (const s of [-1, 1]) poly(g, [[hx + s * 5, hy - 2], [hx + s * 5, hy - 8], [hx + s, hy - 4]], F, ink); kula(g, hx, hy, 5.4, 4.6, F, { matt: 1 }); rect(g, hx - 1, hy - 5, 2, 2, R[3]); ellipse(g, hx, hy + 2, 3, 1.6, '#fff0dc'); rect(g, hx - 1, hy + 1, 2, 1, '#e0706c');
      if (awake) { rect(g, hx - 3, hy - 2, 1, 3, ink); rect(g, hx + 2, hy - 2, 1, 3, ink); } else { rect(g, hx - 4, hy - 1, 2, 1, ink); rect(g, hx + 2, hy - 1, 2, 1, ink); }
    }, 'katt' + (awake ? 1 : 0) + sv);
  }
}
function drawStory(c, Lo, cust) {
  const vis = line2(cust);
  const need = W.phase === 'talk' && !canFix(cust.item);
  let msg = W.phase === 'talk' ? L(vis.say) : L(vis.thanks);
  // första specialbeställningen förklarar vad den ger
  if (W.phase === 'talk' && cust.special && !S.seen.special) msg += ' ' + L(['(A special order gives a rare spare part. The bigger shops need them.)', '(En specialbeställning ger en sällsynt reservdel. De behövs till de större butikerna.)']);
  if (need) msg += ' ' + L(NEED_TOOL[0]) + ' (' + missingTools(cust.item).map((t) => L(toolOf(t).name)).join(', ') + ')';
  const bw = Lo.w - 12, lines = wrap(msg, bw - 12), h = lines.length * LINE + 22;
  const bx = Lo.x + 6, by = Lo.top + 2;
  rect(c, bx + 2, by + h, bw - 4, 2, SHADOW);
  rect(c, bx + 2, by, bw - 4, h, PAL.wood4); rect(c, bx, by + 2, bw, h - 4, PAL.wood4); rect(c, bx + 1, by + 1, bw - 2, h - 2, PAL.wood4); rect(c, bx + 2, by + 1, bw - 4, h - 2, PAL.paper); rect(c, bx + 1, by + 2, bw - 2, h - 4, PAL.paper);
  rect(c, bx + 2, by + h - 3, bw - 4, 2, PAL.cream2); rect(c, bx + 5, by + 13, bw - 10, 1, PAL.cream2);
  // pratbubblans spets pekar på kunden
  { const tx = Lo.x + Math.round(Lo.w / 2) - 34; for (let i = 0; i < 6; i++) { rect(c, tx + i - 1, by + h - 1 + i, 11 - i * 2 + 1, 1, PAL.wood4); rect(c, tx + i, by + h - 1 + i, 9 - i * 2 + 1, 1, i ? PAL.paper : PAL.cream2); } }
  text(c, custName(cust) + (cust.special ? ' · ' + L(['special order', 'specialbeställning']) : ''), bx + 6, by + 4, { color: cust.special ? PAL.lamp3 : PAL.rain3 });
  text(c, L(ITEM_INFO[cust.item].name), bx + bw - 6, by + 4, { align: 'r', color: PAL.wood2 });
  let left = Math.floor(W.typed);
  lines.forEach((ln, i) => { if (left <= 0) return; text(c, left >= ln.length ? ln : ln.slice(0, left), bx + 6, by + 16 + i * LINE, { color: PAL.ink1 }); left -= ln.length + 1; });
  // ett tryck på bubblan skriver ut allt direkt
  hit(bx, by, bw, h, () => { W.typed = 999; }, { quiet: true });
}

function drawInfo(c, Lo) {
  const { x, w, infoY } = Lo;
  rect(c, 0, infoY - 2, V.W, 28, '#4a2a1a'); rect(c, 0, infoY - 2, V.W, 1, PAL.wood3); rect(c, 0, infoY - 1, V.W, 1, '#38201a');
  if (W.phase === 'fix' || W.phase === 'done') {
    const p = progress(), lab = L(['Fixed', 'Lagad']), mx = Math.max(40, textW(lab) + 12), bw = w - 34 - mx;
    text(c, lab, x + 6, infoY + 3, { color: PAL.cream2 });
    matare(c, x + mx, infoY + 2, bw, 9, p);
    text(c, Math.round(p * 100) + '%', x + w - 6, infoY + 3, { align: 'r', color: PAL.lamp1 });
  } else {
    text(c, L(['Customers today', 'Kunder i dag']) + `: ${S.served}/${capacity()}`, x + 6, infoY + 3, { color: PAL.cream2 });
  }
  // skylten till höger på första raden: en butik som kan öppna går före Extra arbetsbänk
  if (W.phase !== 'fix' && W.phase !== 'done') {
    const ns = nextShop();
    const sign = ns && canRenovate() ? { t: L(nastaDel().sista ? ['{0} can open >', '{0} kan öppna >'] : ['Renovate {0} >', 'Renovera {0} >'], L(ns.name)), kind: 'lamp', fn: () => { G.st8('renovera_skylt'); G.go('lane'); } }
      : W.benchSign ? { t: L(['+2 customers a day >', '+2 kunder om dagen >']), kind: 'brass', fn: () => { G.st8('arbetsbank_skylt'); G.go('shop', { mark: 'arbetsbank', from: 'skylt' }); } } : null;
    if (sign) { const bw = textW(sign.t) + 10; button(c, x + w - bw - 2, infoY - 1, bw, 15, sign.t, sign.fn, { kind: sign.kind, noRivets: true }); }
  }
  const s = nextShop();
  if (s) text(c, L(['Lane', 'Gatan']) + ': ' + L(s.name) + ` ${Math.min(S.shopProg, s.need)}/${s.need}`, x + 6, infoY + 14, { color: PAL.brass1 });
  else text(c, L(['Every window on the lane is lit!', 'Alla fönster på gatan lyser!']), x + 6, infoY + 14, { color: PAL.brass1 });
  void hasTool; void SHOPS; void para; void ball; void dither;
}
export const _w = { take, giveBack, nextCustomer };

export { trophyIcon };
