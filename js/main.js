// Tinker Lane – start, huvudloop och spelets flöde: lagad sak → betalning → dagens slut → erbjudanden,
// notisfrågan och betygsfrågan i tur och ordning (aldrig mitt i en lagning).
import { cv, ctx, resize, V, setSnow } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import { isWinter, canRenovate, renovate, buyTool, dayOver, S, isNew, persist, markDay, markSession, touch, bumpStreak, closeDay, owns, offerLeft, ensureQueue, capacity, toolOf, wishes, wishDef, wishesDone } from './state.js';
import { PEOPLE, WISH_PRIZE } from './data.js';
import { drawScreen, drawModal, productName, toolName } from './screens.js';
import { W, _w } from './workshop.js';
import { repair, stepNow, _skip, _plan } from './steps.js';
import { unlock, music, ambience, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';

try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.screen = 'workshop';
G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(k); G.st8('bjud_in'); };

// en sak är lagad (innan den lämnas tillbaka)
G.onFixed = () => {
  if (S.repaired === 0) G.st8('forsta_lagning');
};
// kunden har betalat
G.onPaid = (cust, res) => {
  const st = bumpStreak();
  markDay();
  G.st8(S.repaired === 1 ? 'intro_klar' : 'lagning_klar');
  if (S.repaired === 1) G.st8('forsta_vinst');
  if (cust.winter) G.st8('vinter_sak');
  if (res.winterPrize) { G.st8('vinter_pris'); G.show('reward', { icon: 'rare', title: L(['Winter week', 'Vinterveckan']), body: L(['Five winter things mended! You get a rare spare part, two tubes of gold glue and the winter lantern for your window.', 'Fem vintersaker lagade! Du får en sällsynt reservdel, två tuber guldlim och vinterlyktan till fönstret.']) }); }
  if (res.rare) G.show('reward', { icon: 'rare', title: L(['Special order done!', 'Specialbeställningen klar!']), body: L(['{0} gives you a rare spare part. Rare parts open the bigger shops on the lane.', '{0} ger dig en sällsynt reservdel. Sällsynta delar öppnar de större butikerna på gatan.'], L(PEOPLE[cust.p].name)) });
  // sviten förklaras första gången lågan tänds en andra dag (rapporten m16)
  if (!st.milestone && !S.seen.streakInfo && S.days.length >= 2 && st.n >= 1) { S.seen.streakInfo = 1; persist(); G.show('streak', { first: true }); G.st8('svit_forklarad'); }
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'flame', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['The workshop lamp burns bright. Keep it lit!', 'Verkstadslampan lyser klart. Håll den tänd!']) }); }
  if (res.story && (S.visits[cust.p] | 0) === 3) happyMoment('berattelse', S.days.length);
  if (res.stars) G.st8('stjarnor_' + res.stars);
  if (res.tip) G.st8('dricks');
  wishCheck();
  vanner.rapportera({ dag: new Date().toISOString().slice(0, 10), stjarnor: S.served, tips: 0, ledtradar: S.repaired, streak: st.n, rang: S.shopIdx });
};
G.onCustomerGone = () => {};
// veckans önskemål: priset för ett uppfyllt önskemål, och rutan första gången i veckan (från dag 3, efter guiden)
function wishCheck() {
  const W = wishes();
  while (W.nya.length) {
    const id = W.nya.shift(), i = W.g.findIndex((g) => g.id === id), def = wishDef(id), rare = WISH_PRIZE[i] === 'rare';
    G.st8('onskan_' + id);
    G.show('reward', { icon: rare ? 'rare' : 'glue', title: L(['Wish granted!', 'Önskemålet uppfyllt!']), body: L(def.text, def.n) + ': ' + (rare ? L(['a rare spare part for you.', 'en sällsynt reservdel till dig.']) : L(['a tube of gold glue for you.', 'en tub guldlim till dig.'])) });
    if (wishesDone() === 3) G.st8('onskan_alla');
  }
  if (!W.visad && S.day >= 3 && ((S.seen.guide | 0) === 99 || S.repaired >= 6)) { W.visad = 1; G.show('wishes'); G.st8('onskan_visad'); }
  persist();
}
G.wishCheck = wishCheck;
// gåvor från kompisar (rapportens s7): hämtas vid start och när kompislistan uppdateras, och läggs i lådan direkt
let gavorT = -99;
G.gavor = async () => {
  if (G.t - gavorT < 30) return; gavorT = G.t;
  const r = await vanner.hamtaGavor();
  if (!r || !r.antal) return;
  S.glue += r.antal; persist();
  G.st8('gava_fran_kompis');
  const namn = [...new Set(r.fran)].slice(0, 3).join(', ');
  G.show('reward', { icon: 'glue', title: L(['A gift from a friend', 'En gåva från en kompis']), body: r.antal === 1 ? L(['{0} left a tube of gold glue on your counter.', '{0} lämnade en tub guldlim på din disk.'], namn) : L(['{0} left {1} tubes of gold glue on your counter.', '{0} lämnade {1} tuber guldlim på din disk.'], namn, r.antal) });
};
// en kund med en sak som kräver ett verktyg man inte har
G.onNeedTool = (cust, miss) => {
  const t = miss[0];
  G.st8('verktyg_saknas');
  if (!S.seen['need_' + t]) { S.seen['need_' + t] = 1; persist(); G.show('toolneed', { tool: t, who: L(PEOPLE[cust.p].name) }); }
  else say1(L(['{0} will come back when you have the {1}.', '{0} kommer tillbaka när du har {1}.'], L(PEOPLE[cust.p].name), toolName(t).toLowerCase()));
};
// stäng dagen: kvällsvyn, och efter den erbjudanden och frågor
G.onCloseDay = () => {
  const d = { day: S.day, served: S.served, earned: W.earned, left: (S.queue || []).length };
  closeDay();
  W.earned = 0;
  G.st8('dag_' + Math.min(d.day, 14));
  G.show('dayend', d);
  // notisfrågan efter första dagen (spelets egen ruta först, sedan Apples)
  if (d.day === 1 && canAsk()) G.show('notis');
  // Startpaketet från tredje sessionen, som en låda på disken i 72 timmar
  else if ((S.sessions >= 3 || d.day >= 2) && !owns('startpaket') && !S.offer) { S.offer = Date.now(); persist(); G.show('offer'); G.st8('startpaket_visad'); }
};
G.onNewDay = () => { ensureQueue(); music('verkstad'); };
G.onRenovated = (sh) => {
  G.show('reward', { shop: sh, title: L(['{0} is open!', '{0} har öppnat!'], L(sh.name)), body: L(sh.about) + ' ' + L(['New villagers will come to your workshop.', 'Nya bybor kommer till din verkstad.']) });
  happyMoment('butik', S.days.length);
  wishCheck();
};
G.onBought = (k) => {
  G.show('reward', { icon: k === 'verktygslada' ? 'toolbox' : k === 'arbetsbank' ? 'bench' : 'crate', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) + (k === 'arbetsbank' ? ' ' + L(['You can now help {0} customers a day.', 'Nu hinner du med {0} kunder om dagen.'], capacity()) : '') });
};
G.onScreen = (s) => {
  music(s === 'lane' ? 'gatan' : 'verkstad');
  // mätningen: varifrån butiken öppnas (flik, verktyg, skylt, kvall, lim)
  if (s === 'shop') { G.st8('butik_oppnad'); G.st8('butik_fran_' + (G.data?.from || 'annat')); }
};

// ---------- start ----------
let ready = false;
resize(); initInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) { music(G.screen === 'lane' ? 'gatan' : 'verkstad'); ambience('amb_regn'); } window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { markSession(); markDay(); } else { touch(); persist(); } });

function boot() {
  ready = true;
  setSnow(isWinter());
  markSession(); markDay();
  ensureQueue();
  startShop((k) => { if (k) G.onBought(k); });
  startNotify(() => { if (G.screen !== 'workshop' && W.phase !== 'fix') G.go('workshop'); });
  setTimeout(() => G.gavor?.(), 5000);
  if (isNew) G.st8('intro_start');
  // djuplänk tinkerlane://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
  void offerLeft; void toolOf;
}
boot();

let last = performance.now();
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000) * (window.__fart || FART); last = now; G.t += dt;
  ctx.imageSmoothingEnabled = false;
  begin();
  drawScreen(ctx, G.modal ? 0 : dt);
  if (G.modal) drawModal(ctx);
  drawToast(ctx);
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__tl = { G, S, V, W, dayOver, canRenovate, renovate, buyTool, _w, repair, stepNow, skip: _skip, plan: _plan, persist, get ready() { return ready; } };
