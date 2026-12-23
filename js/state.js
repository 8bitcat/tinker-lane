// Sparläget (tinkerlane.save) och köpen (tinkerlane.kop, för sig så att inget i spelet kan ta bort ett köp).
// Här bor spelets regler: dagens kö, verktygen, gatan, sviten, dagens belöning och köpen.
import { TOOLS, DECOR, BASE_TOOLS, ITEM_INFO, PEOPLE, PEOPLE_ORDER, SHOPS, GIFTS, NICK_A, NICK_B, GLUE_COST, WINTER_GOAL, WISHES, WISH_PRIZE, STATION_ITEMS, COLLECTIONS } from './data.js';

const KEY = 'tinkerlane.save', KOP_KEY = 'tinkerlane.kop';
const fresh = () => ({
  v: 1, day: 1, coins: 30, glue: 0, rare: 0, tools: Object.fromEntries(BASE_TOOLS.map((t) => [t, 1])),
  repaired: 0, shopIdx: 0, shopProg: 0, open: {}, visits: {}, cards: [], queue: null, served: 0, waiting: [],
  special: '', gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, days: [], sessions: 0,
  lastSeen: 0, nick: '', seen: {}, offer: 0, t0: Date.now(), teaseDay: 0, lit: 0, decor: {}, best: {}, mended: {}, coll: {},
  bal: 1, gammal: 0, shopSteg: 0,
});
// bal saknas i sparningar från före 1.0.14: den som redan har lagat något räknas som gammal och behåller butikernas gamla krav
function read() { try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'), s = { ...fresh(), ...p }; if (!p.bal && p.repaired > 0) s.gammal = 1; s.tools = { ...fresh().tools, ...s.tools }; return s; } catch { return fresh(); } }
export const S = read();
if (!S.gammal) for (const s of SHOPS) if (s.ny) s.need = s.ny;
// lagade saker (samlingarna, 1.3): fylls i från stjärnorna och tack-korten för den som spelat förut
if (!S.mended || typeof S.mended !== 'object') S.mended = {};
if (!S.coll || typeof S.coll !== 'object') S.coll = {};
for (const k of Object.keys(S.best || {})) S.mended[k] = 1;
for (const cd of S.cards || []) { const it = PEOPLE[cd.p]?.visits[cd.v]?.item; if (it) S.mended[it] = 1; }
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
// Vinterveckan: 15 december–7 januari
export const isWinter = () => { const md = today().slice(5); return md >= '12-15' || md <= '01-07'; };
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }
// högst ett erbjudande per spelpass som spelet visar självt, och Startpaketet först
let saljt = false;
export const farSalja = (forst) => { if (saljt || (!forst && !S.offer && !kop.own.startpaket)) return false; saljt = true; return true; };
// en ny session = appen öppnad efter minst 20 minuter borta (Startpaketet erbjuds från tredje sessionen)
export function markSession() { const now = Date.now(); if (now - (S.lastSeen || 0) > 20 * 60e3) S.sessions++, saljt = false; S.lastSeen = now; persist(); }
export function touch() { S.lastSeen = Date.now(); }

// ---------- verktyg ----------
export const hasTool = (id) => !!S.tools[id] || ((!!kop.own.verktygslada || !!kop.own.allt) && (id === 'symaskin' || id === 'lodkolv'));
export const toolOf = (id) => TOOLS.find((t) => t.id === id);
export const canFix = (item) => (ITEM_INFO[item]?.tools || []).every(hasTool);
export const missingTools = (item) => (ITEM_INFO[item]?.tools || []).filter((t) => !hasTool(t));
export function buyTool(id) {
  const t = toolOf(id);
  if (!t || hasTool(id) || S.coins < t.cost) return false;
  S.coins -= t.cost; S.tools[id] = 1;
  if (id === 'guldlim') S.glue += 2;
  persist(); return true;
}
// inredningen: köp för mynt; en tapet väljs när den köps (och kan väljas igen senare)
export const decorLocked = (d) => !!d.iap && !kop.own[d.iap] && !kop.own.allt;
export function buyDecor(d) {
  if (decorLocked(d)) return false;
  if (d.iap && !S.decor[d.id]) { S.decor[d.id] = 1; if (d.tapet) S.decor.tapet = d.id; persist(); return true; }
  if (S.decor[d.id]) { if (d.tapet) { S.decor.tapet = S.decor.tapet === d.id ? '' : d.id; persist(); } return true; }
  if (S.coins < d.cost) return false;
  S.coins -= d.cost; S.decor[d.id] = 1; if (d.tapet) S.decor.tapet = d.id;
  persist(); return true;
}
export function buyGlue() { if (S.coins < GLUE_COST) return false; S.coins -= GLUE_COST; S.glue++; persist(); return true; }

// ---------- dagens kö ----------
export const capacity = () => 3 + (kop.own.arbetsbank || kop.own.allt ? 2 : 0);
export const autoPolish = () => !!(kop.own.arbetsbank || kop.own.allt);
const openShops = () => SHOPS.filter((s) => S.open[s.id]).length;
const rnd = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const eligible = (p) => !PEOPLE[p].home || !!S.open[PEOPLE[p].home];
// Stationens saker kommer som återbesök först när Stationshuset har öppnat
const stationOk = (it) => !STATION_ITEMS.includes(it) || !!S.open.station;
// bybons nästa besök: berättelsens del (0–2), eller en återkomst med en sak spelaren kan laga
function nextVisit(p, seed) {
  const n = S.visits[p] | 0, P = PEOPLE[p];
  if (n < P.visits.length) return { p, item: P.visits[n].item, v: n };
  const items = Object.keys(ITEM_INFO).filter((it) => !ITEM_INFO[it].winter && stationOk(it) && canFix(it) && (!ITEM_INFO[it].glue || S.glue > 0));
  // olika bybor får olika saker samma dag (förut kom alla med samma sak när de hade lika många besök)
  return { p, item: items[(seed + n + PEOPLE_ORDER.indexOf(p) * 5) % items.length] || 'klocka', v: n };
}
// betalningen: sakens pris + 5 mynt per öppen butik, och dubbelt för dagens specialbeställning
export const payFor = (cust) => Math.round(((ITEM_INFO[cust.item]?.pay || 40) + 5 * openShops()) * (cust.special ? 1.5 : 1));

export function makeQueue() {
  const q0 = makeQueue0();
  return addWinter(q0);
}
// under Vinterveckan kommer en bybo med en vintersak varje dag (från dag 2), i stället för den sista i kön
function addWinter(q) {
  if (!isWinter() || S.day < 2 || !q.length) return q;
  const it = S.day % 2 && canFix('julgransfot') ? 'julgransfot' : 'snoglob';
  const p = PEOPLE_ORDER.filter((x) => eligible(x) && !q.some((c) => c.p === x))[S.day % 3] || PEOPLE_ORDER.find((x) => eligible(x) && !q.some((c) => c.p === x));
  if (!p) return q;
  if (q.length >= (S.day >= 4 ? 4 : 3)) q.pop();
  q.splice(Math.min(1, q.length), 0, { p, item: it, v: 0, again: true, winter: true });
  return q;
}
function makeQueue0() {
  const day = S.day, seed = day * 7 + S.repaired;
  // dag 1: Mormor Elsa, Otto och Fru Holm, med saker som går att laga med grundverktygen
  if (day === 1 && !S.repaired) return [nextVisit('elsa', seed), nextVisit('otto', seed), nextVisit('holm', seed)];
  const want = day >= 4 ? 4 : 3, q = [], taken = new Set(S.waiting.map((w) => w.p));
  // de som väntade på ett verktyg och nu kan få hjälp kommer först
  for (const w of [...S.waiting]) if (canFix(w.item) && q.length < want) { q.push(w); S.waiting = S.waiting.filter((x) => x !== w); taken.delete(w.p); taken.add('_' + w.p); }
  const pool = PEOPLE_ORDER.filter((p) => eligible(p) && !taken.has(p) && !taken.has('_' + p));
  // de nyaste byborna och de med berättelser kvar först, sedan en rotation
  pool.sort((a, b) => ((S.visits[a] | 0) >= 3) - ((S.visits[b] | 0) >= 3) || (S.visits[a] | 0) - (S.visits[b] | 0) || ((PEOPLE_ORDER.indexOf(a) + day) % 10) - ((PEOPLE_ORDER.indexOf(b) + day) % 10));
  let teased = false;
  for (const p of pool) {
    if (q.length >= want) break;
    const v = nextVisit(p, seed);
    if (!canFix(v.item)) {
      // högst en kund om dagen med en sak som kräver ett nytt verktyg, och inte två dagar i rad
      if (teased || day < 3 || S.teaseDay === day - 1) continue;
      teased = true; S.teaseDay = day;
    } else if (ITEM_INFO[v.item].glue && S.glue < 1) continue;
    q.push(v);
  }
  // fyll på med återkomster om byn är liten: en bybo kommer igen med en mindre sak som går att laga nu
  // vintersakerna kommer bara med Vinterveckans kunder (addWinter), aldrig som vanliga återbesök
  const fixable = Object.keys(ITEM_INFO).filter((it) => !ITEM_INFO[it].winter && stationOk(it) && canFix(it) && !ITEM_INFO[it].glue);
  let k = 0;
  while (q.length < want && k < 30) {
    const p = PEOPLE_ORDER[(day * 3 + k++) % PEOPLE_ORDER.length];
    if (!eligible(p) || q.some((x) => x.p === p) || S.waiting.some((w) => w.p === p)) continue;
    q.push({ p, item: fixable[Math.floor(rnd(seed + k * 31) * fixable.length)] || 'klocka', v: S.visits[p] | 0, again: true });
  }
  return q;
}
// dagens specialbeställning (en per kalenderdag): en kund med guldetikett först i kön, ger en sällsynt reservdel
export const specialToday = () => S.special !== today();
export function addSpecial() {
  if (!specialToday() || S.day < 2 || !S.queue) return;
  if (S.queue.some((c) => c.special)) return;
  const pick = S.queue.findIndex((c) => canFix(c.item));
  if (pick >= 0) { const c = S.queue.splice(pick, 1)[0]; S.queue.unshift({ ...c, special: true }); persist(); }
}
export function ensureQueue() { if (!S.queue) { S.queue = makeQueue(); S.served = 0; persist(); } addSpecial(); return S.queue; }
export const dayFull = () => S.served >= capacity();
export const dayOver = () => dayFull() || !S.queue?.length;
// kunden lämnar en sak som inte går att laga än: kommer tillbaka när verktyget finns
export function sendWaiting(cust) { S.queue = S.queue.filter((c) => c !== cust); if (!S.waiting.some((w) => w.p === cust.p)) S.waiting.push({ p: cust.p, item: cust.item, v: cust.v }); persist(); }
// en sak är lagad: mynt, tack-kort, gatans framsteg
// dricks vid tre stjärnor (rapportens s4): 15 % av betalningen, minst 3 mynt
export const tipFor = (cust, stars) => (stars >= 3 ? Math.max(3, Math.round(payFor(cust) * 0.15)) : 0);
export function finishRepair(cust, stars = 0) {
  const tip = tipFor(cust, stars), pay = payFor(cust) + tip;
  if (stars) { S.best ||= {}; S.best[cust.item] = Math.max(S.best[cust.item] | 0, stars); }
  S.mended[cust.item] = 1;
  S.coins += pay; S.repaired++; S.served++; S.lit++;
  if (S.shopIdx < SHOPS.length) S.shopProg = Math.min(SHOPS[S.shopIdx].need, S.shopProg + 1);
  const story = (S.visits[cust.p] | 0) < PEOPLE[cust.p].visits.length && !cust.again;
  if (story) { S.visits[cust.p] = (S.visits[cust.p] | 0) + 1; S.cards.push({ p: cust.p, v: cust.v }); }
  else if (!cust.winter) S.visits[cust.p] = (S.visits[cust.p] | 0) + 1;
  // Vinterveckan: fem lagade vintersaker ger priset (en reservdel, två tuber guldlim och vinterlyktan i fönstret)
  let winterPrize = false;
  if (cust.winter) { S.winterN = (S.winterN | 0) + 1; if (S.winterN === WINTER_GOAL && !S.winterPrize) { S.winterPrize = today(); S.rare++; S.glue += 2; winterPrize = true; } }
  let rare = 0;
  if (cust.special) { S.rare++; rare = 1; S.special = today(); }
  if (ITEM_INFO[cust.item]?.glue) S.glue = Math.max(0, S.glue - 1);
  S.queue = S.queue.filter((c) => c !== cust);
  wishCount('lagning', cust);
  const coll = collCheck();
  persist();
  return { pay, tip, stars, story, rare, winterPrize, coll };
}
// dagen stängs: de som inte hann få hjälp kommer först i morgon
export function closeDay() {
  for (const c of S.queue || []) if (!c.special && !S.waiting.some((w) => w.p === c.p)) S.waiting.push({ p: c.p, item: c.item, v: c.v, again: c.again, winter: c.winter });
  S.day++; S.served = 0;
  S.queue = makeQueue();
  persist();
}

// ---------- samlingarna (1.3, expansionen E3) ----------
export const collProgress = (col) => col.items.filter((it) => S.mended[it]).length;
export const collsDone = () => COLLECTIONS.filter((c) => S.coll[c.id]).length;
// en samling som blir komplett: priset direkt och pokalen på hyllan. Returnerar de nya samlingarna.
export function collCheck() {
  const nya = [];
  for (const col of COLLECTIONS) {
    if (S.coll[col.id] || collProgress(col) < col.items.length) continue;
    S.coll[col.id] = today();
    S.coins += col.prize.coins || 0; S.rare += col.prize.rare || 0; S.glue += col.prize.glue || 0;
    S.decor[col.decor] = 1;
    nya.push(col);
  }
  return nya;
}
// gatan som kompisar ser när de hälsar på (rapportens s7)
export const gataNu = () => ({ o: Object.keys(S.open || {}), d: Object.keys(S.decor || {}).filter((k) => k !== 'tapet' && S.decor[k]), n: S.repaired | 0, t: S.decor?.tapet || '' });
// ---------- veckans önskemål (rapportens s5) ----------
// Tre mål per vecka (måndag–söndag), valda ur WISHES efter veckans nummer bland dem som går att nå nu.
// Priset ges direkt när målet nås och läggs i S.wish.nya, så att main.js kan visa rutan.
const hash = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
function possible(g) {
  if (g.items) return g.items.some((it) => canFix(it));
  if (g.id === 'butik') return !allOpen();
  if (g.id === 'special') return S.day >= 2;
  return true;
}
export function wishes() {
  const w = weekOf(today());
  if (S.wish?.w !== w) {
    const h = hash(w), pool = WISHES.filter(possible), g = [];
    for (let i = 0; g.length < 3 && i < pool.length * 2; i++) { const p = pool[(h + i * 5) % pool.length]; if (!g.some((x) => x.id === p.id)) g.push({ id: p.id, k: 0, done: '' }); }
    S.wish = { w, g, nya: [], visad: 0, dagar: [] }; persist();
  }
  return S.wish;
}
export const wishDef = (id) => WISHES.find((x) => x.id === id);
export const wishesDone = () => wishes().g.filter((x) => x.done).length;
export function wishCount(kind, cust) {
  const W = wishes(), t = today();
  if (kind === 'lagning' && !W.dagar.includes(t)) W.dagar.push(t);
  W.g.forEach((g, i) => {
    if (g.done) return;
    const d = wishDef(g.id); if (!d) return;
    let add = 0;
    if (kind === 'butik') add = g.id === 'butik' ? 1 : 0;
    else if (d.items) add = d.items.includes(cust.item) ? 1 : 0;
    else if (g.id === 'lagningar') add = 1;
    else if (g.id === 'special') add = cust.special ? 1 : 0;
    if (g.id === 'dagar') { g.k = W.dagar.length; add = 0; }
    g.k += add;
    if (g.k >= d.n) {
      g.k = d.n; g.done = t;
      const pris = WISH_PRIZE[i] || 'glue';
      if (pris === 'rare') S.rare++; else S.glue++;
      W.nya.push(g.id);
    }
  });
}

// ---------- gatan ----------
export const nextShop = () => SHOPS[S.shopIdx] || null;
export const shopReady = () => { const s = nextShop(); return !!s && S.shopProg >= s.need; };
// Renoveringen betalas i delar, en per ungefär åtta lagningar, så att mynten har något att göra hela vägen. Summan är
// butikens pris. Reservdelarna behövs till den sista delen, som öppnar butiken.
export const delar = (s) => Math.max(1, Math.round(s.need / 8));
export const delKrav = (s, j) => Math.ceil(s.need * j / delar(s));
const betalt = (s, j) => (j >= delar(s) ? s.cost : Math.round(s.cost * j / delar(s) / 5) * 5);
// hur många delar som går att betala nu (alla som är redo tas i ett tryck)
function delRedo() {
  const s = nextShop(); if (!s) return 0;
  const n = delar(s), k = S.shopSteg | 0; let j = k;
  while (j < n && S.shopProg >= delKrav(s, j + 1) && S.coins >= betalt(s, j + 1) - betalt(s, k) && (j + 1 < n || S.rare >= s.rare)) j++;
  return j - k;
}
// nästa tryck: priset, om den sista delen ingår, och hur många lagningar som saknas till nästa del
export function nastaDel() {
  const s = nextShop(); if (!s) return null;
  const k = S.shopSteg | 0, j = k + Math.max(1, delRedo());
  return { j, av: delar(s), kost: betalt(s, j) - betalt(s, k), sista: j >= delar(s), kvar: Math.max(0, delKrav(s, k + 1) - S.shopProg) };
}
export const canRenovate = () => delRedo() > 0;
export function renovate() {
  const s = nextShop();
  if (!s || !canRenovate()) return null;
  const d = nastaDel();
  S.coins -= d.kost;
  if (!d.sista) { S.shopSteg = d.j; persist(); return { etapp: d.j, av: d.av, sh: s }; }
  S.rare -= s.rare; S.open[s.id] = 1; S.shopIdx++; S.shopProg = 0; S.shopSteg = 0;
  wishCount('butik');
  persist();
  return s;
}
// allt som mynten räcker till är köpt: butikerna, verktygen och inredningen
export const allBought = () => allOpen() && TOOLS.every((t) => hasTool(t.id)) && DECOR.every((d) => d.iap || S.decor[d.id]);
export const allOpen = () => S.shopIdx >= SHOPS.length;

// ---------- sviten (dagar i rad med minst en lagning). Förlåtande: ett frysskydd i veckan ----------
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
// frysskyddet: används det redan den här veckan?
export const freezeLeft = () => S.streak.freeze !== weekOf(today());

// ---------- dagens belöning: sju kort, ett per dag man spelar ----------
export const giftReady = () => S.gift.last !== today();
// 20 % extra mynt från tredje dagen man spelar. Räknar alla dagar, så en missad dag tar inget.
export const giftBonus = () => S.days.length >= 3;
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1;
  const bonus = giftBonus() && g.coins ? Math.round(g.coins * 0.2) : 0;
  S.coins += (g.coins || 0) + bonus; S.glue += g.glue || 0; S.rare += g.rare || 0;
  S.gift.i++; S.gift.last = today();
  persist();
  return { ...g, day, bonus };
}

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  verktygslada: { once: true, usd: '$3.99', sek: '49 kr', icon: 'toolbox' },
  arbetsbank: { once: true, usd: '$1.99', sek: '29 kr', icon: 'bench' },
  startpaket: { once: true, usd: '$1.99', sek: '22 kr', icon: 'crate' },
  // 1.3 (expansionen E4): köpen till Stationen och inredningen, ett litet och ett stort
  guldlim5: { usd: '$0.99', sek: '10 kr', icon: 'glue' },
  stationspaket: { once: true, usd: '$2.99', sek: '39 kr', icon: 'crate', nytt: 1 },
  lyxinredning: { once: true, usd: '$1.99', sek: '29 kr', icon: 'workshop', nytt: 1 },
  allt: { once: true, usd: '$19.99', sek: '249 kr', icon: 'toolbox', nytt: 1 },
};
export const ORDER = ['startpaket', 'verktygslada', 'arbetsbank', 'lyxinredning', 'allt', 'stationspaket', 'guldlim5'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) { kop.own.verktygslada = true; kop.own.arbetsbank = true; }
export const owns = (k) => !!kop.own[k];
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p || (p.once && kop.own[k])) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'startpaket') { S.coins += 500; S.glue += 3; S.rare += 1; persist(); }
  if (k === 'guldlim5') { S.glue += 5; persist(); }
  if (k === 'stationspaket') { S.coins += 1000; S.rare += 3; S.decor.tagbana = 1; persist(); }
  if (k === 'lyxinredning') { S.decor.tapet_sammet = 1; S.decor.akvarium = 1; S.decor.globlampa = 1; S.decor.tapet = 'tapet_sammet'; persist(); }
  if (k === 'allt') { S.coins += 3000; S.rare += 6; S.glue += 10; S.decor.tagbana = 1; S.decor.tapet_sammet = 1; S.decor.akvarium = 1; S.decor.globlampa = 1; persist(); }
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
// Startpaketets låda står på disken tills det köps eller spelaren säger «Inte nu». Ingen nedräkning: det säljs alltid i butiken
export const offerOn = () => !!S.offer && !S.offerNej && !kop.own.startpaket;
