// Verkstaden: kön vid dörren, kunden vid disken, arbetsbänken med lagningen och dagens slut.
// Kunden kliver in under ringklockan, berättar om saken, du lagar den med handgrepp och lämnar tillbaka den.
import { V, PAL, SHADOW, rect, px, disc, ball, ellipse, glow, rainfall, dither, panel, icon, label, snowing } from './gfx.js';
import { text, para, wrap, textW, LINE } from './font.js';
import { button, hit, pointer } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { play, blip } from './sound.js';
import { person } from './people.js';
import { thumb } from './items.js';
import { PEOPLE, ITEM_INFO, AGAIN, NEED_TOOL, SHOPS, WINTER_LINES, DECOR, TROPHIES } from './data.js';
import { nick, S, persist, ensureQueue, dayOver, capacity, finishRepair, sendWaiting, canFix, missingTools, toolOf, autoPolish, owns, offerLeft, nextShop, payFor, tipFor, hasTool, canRenovate } from './state.js';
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
  // bakväggen: tapet, hyllor med klockor, fönster med regn, dörren med ringklockan
  // panelväggen: stående brädor i träets ramp, fog i mörk ton och ljus kant till vänster (ljuset uppifrån vänster)
  rect(c, 0, 0, V.W, counterY + 12, PAL.wood3);
  const tp = S.decor?.tapet && DECOR.find((d) => d.id === S.decor.tapet)?.tapet;
  if (tp) {
    // tapeten: ränder i två toner, en mörk list upptill
    rect(c, 0, top, V.W, counterY - top - 14, tp[0]);
    for (let xx = (x % 8) - 8; xx < V.W; xx += 8) rect(c, xx, top, 3, counterY - top - 14, tp[1]);
    for (let xx = (x % 8) - 6, yy = top + 6; xx < V.W; xx += 8) rect(c, xx + 3, yy + ((xx >> 3) % 2) * 9, 1, 1, PAL.cream2);
    rect(c, 0, top, V.W, 1, PAL.wood4);
  } else for (let xx = (x % 12) - 12; xx < V.W; xx += 12) { rect(c, xx, top, 1, counterY - top, PAL.wood4); rect(c, xx + 1, top, 1, counterY - top, PAL.wood2); }
  rect(c, 0, counterY - 14, V.W, 1, PAL.wood4); rect(c, 0, counterY - 13, V.W, 13, PAL.wood2); rect(c, 0, counterY - 13, V.W, 1, PAL.wood1);
  for (let xx = (x % 12) - 12; xx < V.W; xx += 12) rect(c, xx, counterY - 12, 1, 12, PAL.wood3);
  // fönstret (höger)
  const wx = x + w - 66, wy = top + 8;
  rect(c, wx - 3, wy - 3, 60, 48, PAL.wood4); rect(c, wx - 2, wy - 2, 58, 46, PAL.wood1); rect(c, wx - 2, wy - 2, 58, 1, PAL.wood0); rect(c, wx - 2, wy + 43, 58, 1, PAL.wood3);
  rect(c, wx - 4, wy + 44, 62, 3, PAL.wood4); rect(c, wx - 3, wy + 44, 60, 1, PAL.wood0); rect(c, wx, wy, 54, 42, PAL.rain1);
  rect(c, wx, wy + 30, 54, 12, PAL.rain0); for (let i = 0; i < 5; i++) rect(c, wx + 4 + i * 11, wy + 24 - (i % 2) * 6, 8, 18 + (i % 2) * 6, PAL.rain2);
  for (let i = 0; i < 5; i++) if ((S.lit + i) % 2 === 0 || i < S.shopIdx) rect(c, wx + 6 + i * 11, wy + 28 - (i % 2) * 6, 3, 3, PAL.lamp1);
  if (W.litFx > 0) { W.litFx += dt; const k = Math.min(1, W.litFx / 1.6), i = S.repaired % 5, lx = wx + 6 + i * 11, ly = wy + 28 - (i % 2) * 6;
    rect(c, lx, ly, 3, 3, PAL.lamp0); glow(c, lx + 1, ly + 1, 6 + 14 * Math.sin(k * Math.PI), PAL.lamp0, 1.4 * (1 - k * 0.6)); if (k >= 1) W.litFx = 0; }
  rainfall(c, wx, wy, 54, 42, G.t, 0.6);
  if (snowing()) rect(c, wx, wy + 39, 54, 3, '#fff8ec');
  // vinterlyktan (Vinterveckans pris) hänger i fönstret
  if (S.winterPrize) { rect(c, wx + 40, wy, 1, 8, PAL.ink0); rect(c, wx + 37, wy + 8, 7, 9, PAL.ink0); rect(c, wx + 38, wy + 9, 5, 7, PAL.lamp1); rect(c, wx + 38, wy + 9, 5, 2, PAL.lamp0); rect(c, wx + 36, wy + 17, 9, 1, PAL.red1); glow(c, wx + 40, wy + 12, 12 + Math.sin(G.t * 3), PAL.lamp0, 1.2); }
  rect(c, wx + 26, wy, 2, 42, PAL.wood1); rect(c, wx, wy + 20, 54, 2, PAL.wood1); rect(c, wx + 27, wy, 1, 42, PAL.wood3); rect(c, wx, wy + 21, 54, 1, PAL.wood3);
  rect(c, wx + 2, wy + 2, 3, 1, PAL.rain5); rect(c, wx + 2, wy + 3, 1, 3, PAL.rain5);
  // hyllan med lagade saker (en per tack-kort, högst sex)
  rect(c, x + 60, top + 22, w - 132, 3, PAL.wood1); rect(c, x + 60, top + 25, w - 132, 1, PAL.wood4);
  S.cards.slice(-Math.max(1, Math.floor((w - 132 - (S.decor?.vaggur ? 24 : 0)) / 20))).forEach((cd, i) => thumb(c, PEOPLE[cd.p].visits[cd.v]?.item || 'klocka', x + 60 + i * 20, top + 4, 18));
  // lampan
  rect(c, x + w / 2 - 1, top - 2, 2, 7, PAL.wood4); ellipse(c, x + w / 2, top + 9, 10, 5, PAL.wood4); ellipse(c, x + w / 2, top + 8, 9, 4, PAL.grn2); rect(c, x + w / 2 - 6, top + 6, 5, 1, PAL.grn1); rect(c, x + w / 2 - 4, top + 12, 8, 2, PAL.lamp0);
  glow(c, x + w / 2, top + 22, S.decor?.lampa ? 80 : 60, PAL.lamp1, S.decor?.lampa ? 0.9 : 0.7);
  drawDecor(c, x, w, top, counterY);
  // dörren (vänster) med ringklockan
  const dx = x + 6, dy = top + 18;
  const leaveK0 = W.phase === 'leave' ? Math.max(0, (W.t - (repair()?.done ? HAND : 0)) / (LEAVE - (repair()?.done ? HAND : 0))) : 0;
  const doorOpen = W.phase === 'enter' || leaveK0 > 0.55;
  if (W.phase === 'leave' && leaveK0 > 0.55 && !W.rang) { W.rang = true; play('ringklocka', 0.6); }
  rect(c, dx - 3, dy - 3, 36, counterY - dy + 3, PAL.wood4); rect(c, dx - 2, dy - 2, 34, 1, PAL.wood1); rect(c, dx - 2, dy - 2, 1, counterY - dy + 2, PAL.wood1);
  rect(c, dx, dy, 30, counterY - dy, doorOpen ? PAL.rain2 : PAL.wood2);
  if (!doorOpen) { rect(c, dx, dy, 30, 1, PAL.wood1); rect(c, dx, dy, 1, counterY - dy, PAL.wood1); rect(c, dx + 29, dy, 1, counterY - dy, PAL.wood3); }
  if (doorOpen) rainfall(c, dx, dy, 30, counterY - dy, G.t, 0.7);
  else { rect(c, dx + 3, dy + 3, 24, 20, PAL.wood4); rect(c, dx + 4, dy + 4, 22, 18, PAL.lamp2); rect(c, dx + 4, dy + 4, 22, 2, PAL.lamp1); rect(c, dx + 14, dy + 4, 2, 18, PAL.wood3); rect(c, dx + 4, dy + 12, 22, 1, PAL.wood3); rect(c, dx + 23, dy + 34, 4, 3, PAL.wood4); rect(c, dx + 23, dy + 34, 3, 2, PAL.brass1); }
  const ring = (W.phase === 'enter' && W.t < 0.5) || (W.phase === 'leave' && leaveK0 > 0.55 && leaveK0 < 0.8) ? Math.round(Math.sin(G.t * 40) * 2) : 0;
  rect(c, dx + 14, dy - 8, 1, 4, PAL.ink0); ball(c, dx + 14 + ring, dy - 2, 3, PAL.brass1);
  // kön: små figurer vid dörren (den som står vid disken räknas inte)
  const q = S.queue || [], waiting = q.filter((cq) => cq !== W.cust);
  const room = capacity() - S.served - (W.cust && W.phase !== 'leave' ? 1 : 0);
  waiting.slice(0, 4).forEach((cq, i) => {
    const px2 = dx + 46 + i * 15, py = counterY - 2;
    person(c, cq.p, px2, py, { s: 5, t: G.t + i, mood: i < room ? 'hm' : 'ledsen' });
    if (cq.special) { rect(c, px2 - 3, py - 26, 7, 5, PAL.ink0); rect(c, px2 - 2, py - 25, 5, 3, PAL.brass1); }
    else if (i >= room) text(c, '…', px2 - 3, py - 26, { color: PAL.cream3 });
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
  person(c, 'me', x + w - 22, counterY + 2, { s: 9, t: G.t, mood: W.phase === 'done' ? 'glad' : 'hm' });
  // disken
  rect(c, 0, counterY, V.W, 12, PAL.wood4); rect(c, 0, counterY + 1, V.W, 9, PAL.wood1); rect(c, 0, counterY + 1, V.W, 1, PAL.wood0); rect(c, 0, counterY + 8, V.W, 2, PAL.wood2);
  rect(c, 0, counterY + 12, V.W, 3, SHADOW);
  // Startpaketet: en låda på disken så länge erbjudandet gäller
  if (offerLeft() > 0 && !owns('startpaket') && W.phase !== 'fix') {
    const bx = x + w / 2 + 6, by = counterY - 14;
    icon(c, 'crate', bx, by);
    if (Math.sin(G.t * 4) > 0) rect(c, bx + 14, by - 2, 2, 2, PAL.lamp0);
    const tag = Math.max(1, Math.ceil(offerLeft() / 3600e3)) + ' h', tw = textW(tag) + 6;
    panel(c, bx + 8 - tw / 2, by - 13, tw, 11, 'brass'); text(c, tag, bx + 8, by - 11, { align: 'c', color: PAL.ink0 });
    hit(bx - 6, by - 14, 28, 30, () => { G.st8('startpaket_lada'); G.show('offer'); });
  }
  // arbetsbänken
  // arbetsbänken: breda plankor i mellanton (saken ska synas mest), fog i mörk ton med ljus kant under
  rect(c, x, benchY, w, benchH, '#6a4028');
  for (let yy = benchY + 22, n = 0; yy < benchY + benchH; yy += 22, n++) {
    rect(c, x, yy, w, 1, PAL.wood4); rect(c, x, yy + 1, w, 1, PAL.wood3);
    const j = x + 30 + ((n * 83) % Math.max(1, w - 60)); rect(c, j, yy - 21, 1, 21, PAL.wood4); rect(c, j + 1, yy - 21, 1, 21, PAL.wood3);
    rect(c, x + 12 + ((n * 47) % Math.max(1, w - 40)), yy - 11, 6, 1, '#5e3822');
  }
  rect(c, x, benchY, w, 2, PAL.wood2); rect(c, x, benchY, w, 1, PAL.wood1);
  const box = { x: x + 2, y: benchY + 18, w: w - 4, h: benchH - 20 };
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
    previewRepair(c, box, cust, W.phase === 'enter' ? Math.min(1, W.t / 0.9) : 1);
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

// inredningen som köpts för mynt (data.js DECOR)
function drawDecor(c, x, w, top, counterY) {
  const D = S.decor || {};
  if (D.lampa) { const lx = x + 46; rect(c, lx, top - 2, 1, 10, PAL.ink0); ellipse(c, lx, top + 11, 7, 4, PAL.ink0); ellipse(c, lx, top + 10, 6, 3, PAL.brass2); rect(c, lx - 4, top + 9, 4, 1, PAL.brass0); rect(c, lx - 3, top + 13, 6, 1, PAL.lamp0); glow(c, lx, top + 20, 34, PAL.lamp1, 0.6); }
  if (D.vaggur) {
    const cx = x + w - 80, cy = top + 12, sw = Math.sin(G.t * 3.2) * 4;
    rect(c, cx - 4, cy + 5, 8, 16, PAL.ink0); rect(c, cx - 3, cy + 5, 6, 15, PAL.wood3);
    rect(c, Math.round(cx + sw), cy + 8, 1, 9, PAL.brass3); ball(c, Math.round(cx + sw), cy + 17, 2, PAL.brass1);
    ball(c, cx, cy, 8, PAL.wood2); disc(c, cx, cy, 6, PAL.paper);
    const m = G.t * 0.5, h = G.t * 0.04; rect(c, cx, cy - 1, 1, 1, PAL.ink0);
    for (let i = 1; i < 5; i++) rect(c, Math.round(cx + Math.sin(m) * i), Math.round(cy - Math.cos(m) * i), 1, 1, PAL.ink0);
    for (let i = 1; i < 4; i++) rect(c, Math.round(cx + Math.sin(h) * i), Math.round(cy - Math.cos(h) * i), 1, 1, PAL.ink1);
  }
  if (D.skylt) {
    const name = nick() || 'Tinker Lane', tw = textW(name) + 10, sx = x + 4;
    rect(c, sx + 6, top + 1, 1, 3, PAL.ink0); rect(c, sx + tw - 7, top + 1, 1, 3, PAL.ink0);
    panel(c, sx, top + 4, tw, 12, 'brass'); text(c, name, sx + tw / 2, top + 6, { align: 'c', color: PAL.ink0 });
  }
  if (D.krukor) {
    const pot = (px2, py, big) => { rect(c, px2 - 4, py - 6, 9, 7, PAL.ink0); rect(c, px2 - 3, py - 5, 7, 5, '#b25a3a'); rect(c, px2 - 4, py - 7, 9, 2, '#c86c48');
      rect(c, px2 - 1, py - 14 - big, 2, 8 + big, PAL.grn2); rect(c, px2 + 1, py - 12 - big, 4, 4, PAL.grn1); rect(c, px2 - 5, py - 11, 4, 3, PAL.grn1); rect(c, px2 - 2, py - 16 - big, 4, 3, PAL.grn0); };
    pot(x + w - 58, top + 52, 0); pot(x + w - 8, counterY, 3);
  }
  // 1.3: ljuskronan, modelljärnvägen, akvariet, globlampan och pokalerna från samlingarna
  if (D.ljuskrona) {
    const lx = x + w / 2 + 30, ly = top + 4;
    rect(c, lx, top - 2, 1, 6, PAL.ink0); rect(c, lx - 10, ly + 4, 21, 2, PAL.ink0); rect(c, lx - 9, ly + 4, 19, 1, PAL.brass1);
    for (let i = 0; i < 5; i++) { const px2 = lx - 9 + i * 4.5; rect(c, px2, ly, 1, 4, PAL.paper); rect(c, px2, ly - 2, 1, 2, PAL.lamp0); rect(c, px2, ly + 6, 1, 3 + (i % 2) * 2, Math.sin(G.t * 3 + i) > 0.5 ? PAL.white : PAL.sky0); }
    glow(c, lx, ly + 2, 26, PAL.lamp0, 0.5);
  }
  if (D.tagbana) {
    // ett litet tåg som kör fram och tillbaka på en räls över hyllan
    const ry = top + 20, x0 = x + 60, x1 = x + w - 72;
    rect(c, x0, ry, x1 - x0, 1, PAL.grey2);
    const k = (Math.sin(G.t * 0.6) + 1) / 2, tx = Math.round(x0 + k * (x1 - x0 - 16));
    rect(c, tx, ry - 5, 9, 5, PAL.grn2); rect(c, tx, ry - 5, 9, 1, PAL.grn1); rect(c, tx + 1, ry - 8, 2, 3, PAL.ink1); rect(c, tx + 10, ry - 4, 6, 4, PAL.red2);
    if (Math.sin(G.t * 5) > 0.3) rect(c, tx + 1, ry - 11, 2, 2, PAL.paper);
  }
  if (D.akvarium) {
    const ax = x + w - 54, ay = counterY - 13;
    rect(c, ax - 1, ay - 11, 20, 12, PAL.ink0); rect(c, ax, ay - 10, 18, 10, PAL.sky1); rect(c, ax, ay - 10, 18, 2, PAL.sky0); rect(c, ax, ay - 2, 18, 2, PAL.grn2);
    for (let i = 0; i < 2; i++) { const fx = ax + 3 + ((G.t * (6 + i * 3) + i * 7) % 12), fy = ay - 6 - i * 2; rect(c, Math.round(fx), fy, 3, 2, PAL.lamp2); px(c, Math.round(fx) - 1, fy, PAL.lamp3); }
  }
  if (D.globlampa) { const gx = x + 30, gy = counterY - 20; rect(c, gx - 3, gy + 6, 7, 2, PAL.brass2); ball(c, gx, gy, 5, PAL.teal1); rect(c, gx - 2, gy - 2, 3, 2, PAL.grn1); glow(c, gx, gy, 14, PAL.lamp0, 0.7); }
  { // pokalerna står längst till vänster på hyllan
    const tro = Object.keys(TROPHIES).filter((k) => D[k]);
    tro.forEach((k, i) => trophyIcon(c, k, x + 52 - i * 12, top + 16));
  }
  if (D.katt) {
    // katten ligger i fönstret och sover; den lyfter huvudet när klockan ringer
    const kx = x + w - 30, ky = top + 8 + 44, awake = W.phase === 'enter' || (W.phase === 'leave' && W.t > 0.8);
    ellipse(c, kx, ky - 3, 9, 4, PAL.ink0); ellipse(c, kx, ky - 3, 8, 3, PAL.lamp2); rect(c, kx - 6, ky - 5, 10, 1, PAL.lamp1);
    const hy = ky - (awake ? 9 : 5), hx = kx - 8;
    ball(c, hx, hy, 4, PAL.lamp2); rect(c, hx - 4, hy - 5, 2, 3, PAL.lamp3); rect(c, hx + 2, hy - 5, 2, 3, PAL.lamp3);
    if (awake) { rect(c, hx - 2, hy - 1, 1, 2, PAL.ink0); rect(c, hx + 1, hy - 1, 1, 2, PAL.ink0); } else { rect(c, hx - 3, hy, 2, 1, PAL.ink0); rect(c, hx + 1, hy, 2, 1, PAL.ink0); }
    rect(c, kx + 7, ky - 4 + Math.round(Math.sin(G.t * 2)), 4, 2, PAL.lamp3);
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
  rect(c, bx + 1, by, bw - 2, h, PAL.ink0); rect(c, bx, by + 1, bw, h - 2, PAL.ink0); rect(c, bx + 1, by + 1, bw - 2, h - 2, PAL.paper);
  text(c, custName(cust) + (cust.special ? ' · ' + L(['special order', 'specialbeställning']) : ''), bx + 6, by + 4, { color: cust.special ? PAL.lamp3 : PAL.rain3 });
  text(c, L(ITEM_INFO[cust.item].name), bx + bw - 6, by + 4, { align: 'r', color: PAL.wood2 });
  let left = Math.floor(W.typed);
  lines.forEach((ln, i) => { if (left <= 0) return; text(c, left >= ln.length ? ln : ln.slice(0, left), bx + 6, by + 16 + i * LINE, { color: PAL.ink1 }); left -= ln.length + 1; });
  // ett tryck på bubblan skriver ut allt direkt
  hit(bx, by, bw, h, () => { W.typed = 999; }, { quiet: true });
}

function drawInfo(c, Lo) {
  const { x, w, infoY } = Lo;
  rect(c, 0, infoY - 2, V.W, 28, PAL.wood4);
  if (W.phase === 'fix' || W.phase === 'done') {
    const p = progress(), bw = w - 74;
    text(c, L(['Fixed', 'Lagad']), x + 6, infoY + 3, { color: PAL.cream2 });
    rect(c, x + 40, infoY + 2, bw, 9, PAL.ink0); rect(c, x + 41, infoY + 3, Math.round((bw - 2) * p), 7, PAL.lamp2); rect(c, x + 41, infoY + 3, Math.round((bw - 2) * p), 2, PAL.lamp0);
    text(c, Math.round(p * 100) + '%', x + w - 6, infoY + 3, { align: 'r', color: PAL.lamp1 });
  } else {
    text(c, L(['Customers today', 'Kunder i dag']) + `: ${S.served}/${capacity()}`, x + 6, infoY + 3, { color: PAL.cream2 });
  }
  // skylten till höger på första raden: en butik som kan öppna går före Extra arbetsbänk
  if (W.phase !== 'fix' && W.phase !== 'done') {
    const ns = nextShop();
    const sign = ns && canRenovate() ? { t: L(['{0} can open >', '{0} kan öppna >'], L(ns.name)), kind: 'lamp', fn: () => { G.st8('renovera_skylt'); G.go('lane'); } }
      : W.benchSign ? { t: L(['+2 customers a day >', '+2 kunder om dagen >']), kind: 'brass', fn: () => { G.st8('arbetsbank_skylt'); G.go('shop', { mark: 'arbetsbank', from: 'skylt' }); } } : null;
    if (sign) { const bw = textW(sign.t) + 10; button(c, x + w - bw - 2, infoY, bw, 12, sign.t, sign.fn, { kind: sign.kind, noRivets: true }); }
  }
  const s = nextShop();
  if (s) text(c, L(['Lane', 'Gatan']) + ': ' + L(s.name) + ` ${Math.min(S.shopProg, s.need)}/${s.need}`, x + 6, infoY + 14, { color: PAL.brass1 });
  else text(c, L(['Every window on the lane is lit!', 'Alla fönster på gatan lyser!']), x + 6, infoY + 14, { color: PAL.brass1 });
  void hasTool; void SHOPS; void px; void disc; void para;
}
export const _w = { take, giveBack, nextCustomer };

// pokalen från en samling (i boken, på hyllan och i butikens lista)
export function trophyIcon(c, id, x, y, ghost) {
  const col = TROPHIES[id] || PAL.brass1, K = PAL.ink0;
  if (ghost) { c.save(); c.globalAlpha = 0.3; }
  // konturen först (1 bildpunkt runt koppen, handtagen, foten), sedan färgen och en ljus kant uppe till vänster
  rect(c, x - 6, y - 7, 13, 8, K); rect(c, x - 8, y - 6, 3, 5, K); rect(c, x + 6, y - 6, 3, 5, K); rect(c, x - 2, y, 5, 4, K); rect(c, x - 4, y + 3, 9, 3, K);
  rect(c, x - 5, y - 6, 11, 6, col); rect(c, x - 7, y - 5, 1, 3, col); rect(c, x + 7, y - 5, 1, 3, col); rect(c, x - 1, y, 3, 3, col); rect(c, x - 3, y + 4, 7, 1, PAL.wood2);
  rect(c, x - 4, y - 5, 2, 3, PAL.paper);
  if (ghost) c.restore();
}
