// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server tinkerlane.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: nya kunder nästa dag vid den tid man brukar spela (texterna
//   roterar), en räddning för verkstadslampan (sviten) på kvällen, och en sista efter 3 och 7 dagar. Högst 2 per dag,
//   aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första dagens slut: först spelets egen ruta (screens.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis har öppnat en ny butik».
import { L, LANG } from './i18n.js';
import { S, streakNow, today, nick, gataNu } from './state.js';
import { vanner } from './vanner.js';
import { PEOPLE, SHOPS } from './data.js';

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
  ['The bell over the door just rang. Someone has brought you something broken.', 'Klockan över dörren plingade nyss. Någon har kommit med något trasigt.'],
  ['Rain on the windows and a queue at the counter. The workshop is waiting.', 'Regn på rutorna och kö vid disken. Verkstaden väntar.'],
  ['A new day on the lane. Three villagers are waiting with things to mend.', 'En ny dag på gatan. Tre bybor väntar med saker att laga.'],
  ['Someone left a parcel on the doorstep. It rattles a little.', 'Någon har lämnat ett paket på trappan. Det skramlar lite.'],
  ['The workshop lamp is warm and the kettle is on. Time to open up?', 'Verkstadslampan är varm och vattnet kokar. Dags att öppna?'],
  ['Today\'s special order has a gold tag. It pays in rare parts.', 'Dagens specialbeställning har guldetikett. Den betalar med sällsynta delar.'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], solved = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(solved ? 1 : 0, 20, 15), body: L(['Your workshop lamp has burned for {0} days. Mend one thing tonight to keep it lit.', 'Verkstadslampan har lyst i {0} dagar. Laga en sak i kväll så slocknar den inte.'], sn) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length]) });
  const who = S.waiting?.[0] ? L(PEOPLE[S.waiting[0].p]?.name || ['A villager', 'En bybo']) : L(['A villager', 'En bybo']);
  const sh = SHOPS[S.shopIdx];
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: sh ? L(['{0} is still waiting for you. A few more repairs and {1} can open on the lane.', '{0} väntar fortfarande på dig. Några lagningar till så kan {1} öppna på gatan.'], who, L(sh.name)) : L(['{0} is still waiting at the workshop door.', '{0} väntar fortfarande vid verkstadsdörren.'], who) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: L(['The rain has stopped on Tinker Lane, and the villagers have saved up broken things for you.', 'Regnet har slutat på Tinker Lane, och byborna har sparat ihop trasiga saker åt dig.']) });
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
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: 'verkstad' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: S.shopIdx | 0, streak: streakNow(), gata: gataNu(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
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
