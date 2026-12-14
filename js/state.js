// Sparläget (tinkerlane.save) och köpen (tinkerlane.kop, för sig så att inget i spelet kan ta bort ett köp).
import { PONDS, STONES, SWEEPERS, TABLE0, TEAMS, NICK_A, NICK_B } from './data.js';

const KEY = 'tinkerlane.save', KOP_KEY = 'tinkerlane.kop';
const fresh = () => ({
  v: 1, wins: {}, played: 0, matches: 0, stones: { river: 1 }, sweepers: { pip: 1 }, stone: 'river', sweeper: 'pip',
  tickets: 0, chest: { n: 0, ready: 0, opened: 0 }, gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' },
  daily: {}, days: [], nick: '', seen: {}, offer: 0, happy: 0, t0: Date.now(), last: null,
});
function read() { try { const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; s.chest = { ...fresh().chest, ...s.chest }; return s; } catch { return fresh(); } }
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }

// ---------- ligan ----------
export const wins = () => Object.keys(S.wins).length;
// nästa damm att vinna (eller den sista när allt är vunnet)
export const nextPond = () => { const i = PONDS.findIndex((_, k) => !S.wins[k]); return i < 0 ? PONDS.length - 1 : i; };
export const unlocked = (i) => i === 0 || !!S.wins[i - 1];
export const champion = () => wins() >= PONDS.length;
// ligatabellen: Reedbank får 3 poäng per vunnen damm, de andra har sina poäng och 3 till för varje damm efter dem
export function table() {
  const rows = Object.entries(TABLE0).map(([id, p]) => ({ id, name: TEAMS[id].name, p }));
  rows.push({ id: 'reedbank', name: TEAMS.reedbank.name, p: wins() * 3 });
  // ett slaget lag tappar en poäng (förlorade mot Reedbank)
  PONDS.forEach((pd, i) => { if (S.wins[i]) { const r = rows.find((x) => x.id === pd.team); if (r) r.p = Math.max(0, r.p - 1); } });
  rows.sort((a, b) => b.p - a.p || (a.id === 'reedbank' ? -1 : b.id === 'reedbank' ? 1 : 0));
  return rows;
}
export const place = () => table().findIndex((r) => r.id === 'reedbank') + 1;

// ---------- stenar och sopare ----------
export const hasStone = (id) => !!S.stones[id] || (kop.own.klubbhuset && id !== 'moonstone') || (id === 'quartz' && kop.own.klubbstart) || (id === 'moonstone' && !!kop.moon);
export const hasSweeper = (id) => !!S.sweepers[id] || !!kop.own.klubbhuset || (id === 'dash' && kop.own.klubbstart);
export const stoneOf = (id = S.stone) => STONES.find((s) => s.id === id && hasStone(id)) || STONES[0];
export const sweeperOf = (id = S.sweeper) => SWEEPERS.find((s) => s.id === id && hasSweeper(id)) || SWEEPERS[0];
export function giveStone(id) { if (hasStone(id)) return false; S.stones[id] = 1; persist(); return true; }
export function giveSweeper(id) { if (hasSweeper(id)) return false; S.sweepers[id] = 1; persist(); return true; }
// vinsten mot damm i: stenen eller soparen som hör till dammen
export function pondPrize(i) {
  const st = STONES.find((s) => s.from === 'pond:' + i || s.alt === 'pond:' + i);
  if (st && !hasStone(st.id)) return { kind: 'stone', item: st };
  const sw = SWEEPERS.find((s) => s.from === 'pond:' + i || s.alt === 'pond:' + i);
  if (sw && !hasSweeper(sw.id)) return { kind: 'sweeper', item: sw };
  return null;
}
export const longAim = () => !!kop.own.klubbhuset;

// ---------- kistan: öppnas efter tre spelade matcher (dagens utmaning räknas också) ----------
export const passOn = () => (kop.passUntil || 0) > Date.now();
export const passDays = () => Math.max(0, Math.ceil(((kop.passUntil || 0) - Date.now()) / 864e5));
export function chestStep(n = 1) {
  S.chest.n += n * (passOn() ? 2 : 1);
  let got = 0;
  while (S.chest.n >= 3) { S.chest.n -= 3; S.chest.ready++; got++; }
  persist();
  return got;
}
// öppna en kista: en ny sten eller sopare ur kistan om det finns kvar, annars revanschbiljetter
export function openChest() {
  if (S.chest.ready < 1) return null;
  S.chest.ready--; S.chest.opened++;
  const out = [];
  for (let k = 0; k < (passOn() ? 2 : 1); k++) {
    const st = STONES.find((s) => s.from === 'chest' && !hasStone(s.id));
    const sw = SWEEPERS.filter((s) => s.from === 'chest' && !hasSweeper(s.id));
    if ((S.chest.opened % 2 === 1 || !sw.length) && st) { giveStone(st.id); out.push({ kind: 'stone', item: st }); } else if (sw.length) { giveSweeper(sw[0].id); out.push({ kind: 'sweeper', item: sw[0] }); } else { S.tickets += 2; out.push({ kind: 'tickets', n: 2 }); }
  }
  persist();
  return out;
}

// ---------- sviten (dagar i rad med minst en match eller dagens utmaning). Förlåtande: ett frysskydd i veckan ----------
export function streakNow() {
  const t = today(), s = S.streak;
  if (!s.last) return 0;
  if (s.last === t || s.last === addDays(t, -1)) return s.n;
  if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) return s.n;
  return 0;
}
export const playedToday = () => S.streak.last === today();
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  let froze = false;
  if (s.last === addDays(t, -1)) s.n++;
  else if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) { s.n++; s.freeze = weekOf(t); froze = true; } else s.n = 1;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}

// ---------- dagens belöning: sju kort, ett per dag man spelar. En missad dag tar inte bort något ----------
export const GIFTS = [{ key: 1 }, { tickets: 1 }, { key: 1 }, { tickets: 1 }, { chest: 1 }, { key: 2 }, { chest: 1, tickets: 2 }];
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1;
  // sviten ger en extra biljett från tredje dagen i rad (högst en per dag)
  const bonus = streakNow() >= 3 ? 1 : 0;
  S.tickets += (g.tickets || 0) + bonus;
  if (g.chest) { S.chest.ready += g.chest; }
  const opened = g.key ? chestStep(g.key) : 0;
  S.gift.i++; S.gift.last = today();
  persist();
  return { ...g, day, bonus, opened };
}

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  klubbhuset: { once: true, usd: '$5.99', icon: 'chest' },
  vinterpokalen: { pass: true, usd: '$2.99', icon: 'trophy' },
  klubbstart: { once: true, usd: '$1.99', icon: 'gift' },
};
export const ORDER = ['klubbhuset', 'vinterpokalen', 'klubbstart'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [], passUntil: k.passUntil || 0, moon: !!k.moon }; } catch { return { own: {}, tx: [], passUntil: 0, moon: false }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) { kop.own.klubbhuset = true; kop.own.klubbstart = true; kop.moon = true; kop.passUntil = Date.now() + 30 * 864e5; }
export const owns = (k) => (k === 'vinterpokalen' ? passOn() : !!kop.own[k]);
const DAY = 864e5;
const txDate = (tx) => { const d = tx?.purchaseDate ?? tx?.originalPurchaseDate; const t = typeof d === 'number' ? (d < 1e12 ? d * 1000 : d) : Date.parse(d || ''); return Number.isFinite(t) && t > 0 ? t : Date.now(); };
export function grantProduct(k, tx = null) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'klubbstart') { S.tickets += 3; persist(); }
  if (k === 'vinterpokalen') { const from = Math.max(Date.now(), kop.passUntil || 0, 0); const start = tx ? Math.max(txDate(tx), Math.min(from, txDate(tx) + 30 * DAY)) : from; kop.passUntil = Math.max(kop.passUntil || 0, start + 30 * DAY); kop.moon = true; }
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
// Klubbstartpaketet erbjuds i 72 timmar efter tredje matchen (det går alltid att köpa i butiken)
export const offerLeft = () => (S.offer ? Math.max(0, S.offer + 72 * 3600e3 - Date.now()) : 0);
