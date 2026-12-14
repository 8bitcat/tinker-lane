// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server tinkerlane.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: dagens is nästa dag vid den tid man brukar spela (texterna
//   roterar), en räddning för lyktsviten på kvällen, och en sista efter 3 och 7 dagar. Högst 2 per dag,
//   aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första vinsten: först spelets egen ruta (screens.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis har lagt dagens is».
import { L, LANG } from './i18n.js';
import { S, streakNow, today } from './state.js';
import { vanner } from './vanner.js';
import { nick, wins, nextPond } from './state.js';
import { PONDS, TEAMS } from './data.js';

const KEY = 'tinkerlane.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 401, streak: 402, back3: 403, back7: 404 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ['The ice on Mistmere has frozen over. Today\'s challenge is waiting.', 'Isen på Dimdammen har frusit till. Dagens utmaning väntar.'],
  ['Fresh ice on the pond! Can you get closer to the button than yesterday?', 'Ny is på dammen! Kommer du närmare mitten än i går?'],
  ['The lanterns are lit along the ice. Reedbank need their skip.', 'Lyktorna är tända längs isen. Reedbank behöver sin lagledare.'],
  ['Pip has polished the stones twice. Time for a match?', 'Pip har putsat stenarna två gånger. Dags för en match?'],
  ['Snow overnight, so the brooms are out. Today\'s ice is ready.', 'Det snöade i natt, så borstarna är framme. Dagens is är klar.'],
  ['A guard stone stands in front of the house. Can you curl around it?', 'En vaktsten står framför boet. Kan du skruva runt den?'],
  ['The frogs are warming up on the snowbank. Your move, skip.', 'Grodorna värmer upp på snövallen. Ditt drag, lagledare.'],
  ['The Moonice Cup is still out there. One match closer today?', 'Månisens pokal väntar fortfarande. En match närmare i dag?'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], solved = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(solved ? 1 : 0, 20, 15), body: L(['Your lantern streak of {0} days goes out tonight. One quick throw on the daily ice is enough.', 'Din lyktsvit på {0} dagar slocknar i kväll. Ett snabbt kast på dagens is räcker.'], sn) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length]) });
  const rival = TEAMS[PONDS[nextPond()].team].name;
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: L(['{0} want a rematch. A few stones to the cup!', '{0} vill ha revansch. Några stenar kvar till pokalen!'], rival) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: L(['The pond has frozen solid while you were away. Reedbank are waiting on the ice.', 'Dammen har frusit till ordentligt medan du var borta. Reedbank väntar på isen.']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Tinker Lane'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: 'dagens' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: wins(), streak: streakNow(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', () => { st8('notis_oppnad'); onOpen?.('dagens'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'dagens'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
