// Tinker Lane – start, huvudloop och spelets flöde: lagad sak → betalning → dagens slut → erbjudanden,
// notisfrågan och betygsfrågan i tur och ordning (aldrig mitt i en lagning).
import { cv, ctx, resize, V, setSnow } from './gfx.js';
import { initInput, begin, end, scrollTo } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import { isWinter, canRenovate, renovate, buyTool, dayOver, S, isNew, persist, markDay, markSession, touch, bumpStreak, closeDay, owns, allBought, farSalja, ensureQueue, capacity, toolOf, wishes, wishDef, wishesDone } from './state.js';
import { PEOPLE, WISH_PRIZE } from './data.js';
import { drawScreen, drawModal, productName, toolName } from './screens.js';
import { W, _w } from './workshop.js';
import { repair, stepNow, _skip, _plan } from './steps.js';
import { unlock, music, ambience, play } from './sound.js';
import { startShop } from './shop.js';
import { startGC } from './gamecenter.js';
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
  if (allBought()) window.balans8?.ingetAttKopa();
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
  // en komplett samling (1.3): priset och pokalen
  for (const col of res.coll || []) {
    G.st8('samling_' + col.id);
    const p = col.prize, delar = [p.coins && L(['{0} coins', '{0} mynt'], p.coins), p.rare && (p.rare === 1 ? L(['a rare spare part', 'en sällsynt reservdel']) : L(['{0} rare spare parts', '{0} sällsynta reservdelar'], p.rare)), p.glue && (p.glue === 1 ? L(['a tube of gold glue', 'en tub guldlim']) : L(['{0} tubes of gold glue', '{0} tuber guldlim'], p.glue))].filter(Boolean);
    G.show('reward', { icon: 'rare', title: L(['{0} complete!', '{0} klar!'], L(col.name)), body: L(['You have mended every thing in the collection. You get {0}, and a trophy for your shelf.', 'Du har lagat varje sak i samlingen. Du får {0} och en pokal till hyllan.'], delar.join(', ')) });
    happyMoment('samling', S.days.length);
  }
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
  if (!S.seen['need_' + t]) { S.seen['need_' + t] = 1; persist(); G.show('toolneed', { tool: t, who: L(PEOPLE[cust.p].name), salj: !owns('verktygslada') && !owns('allt') && (t === 'symaskin' || t === 'lodkolv') && farSalja() }); }
  else say1(L(['{0} will come back when you have the {1}.', '{0} kommer tillbaka när du har {1}.'], L(PEOPLE[cust.p].name), toolName(t).toLowerCase()));
};
// stäng dagen: kvällsvyn, och efter den erbjudanden och frågor
G.onCloseDay = () => {
  const d = { day: S.day, served: S.served, earned: W.earned, left: (S.queue || []).length }, fraga = S.day === 1 && canAsk();
  // Startpaketet från tredje sessionen, som en låda på disken. Extra arbetsbänk får synas i kvällsrutan när inget annat erbjuds i passet
  const start = !fraga && (S.sessions >= 3 || S.day >= 2) && !owns('startpaket') && !S.offer && farSalja(true);
  d.pitch = !start && !fraga && d.left > 0 && !owns('arbetsbank') && !owns('allt') && farSalja();
  closeDay();
  W.earned = 0;
  G.st8('dag_' + Math.min(d.day, 14));
  G.show('dayend', d);
  // notisfrågan efter första dagen (spelets egen ruta först, sedan Apples)
  if (fraga) G.show('notis');
  else if (start) { S.offer = Date.now(); persist(); G.show('offer'); G.st8('startpaket_visad'); }
};
G.onNewDay = () => { ensureQueue(); music('verkstad'); };
G.onRenovated = (sh) => {
  window.balans8?.niva(S.shopIdx);
  G.show('reward', { shop: sh, title: L(['{0} is open!', '{0} har öppnat!'], L(sh.name)), body: L(sh.about) + ' ' + L(['New villagers will come to your workshop.', 'Nya bybor kommer till din verkstad.']) });
  happyMoment('butik', S.days.length);
  wishCheck();
};
const KOP_EXTRA = {
  guldlim5: ['Five tubes of gold glue are on your counter.', 'Fem tuber guldlim ligger på disken.'],
  stationspaket: ['1,000 coins, 3 rare spare parts and a model railway for your shelf.', '1 000 mynt, 3 sällsynta reservdelar och en modelljärnväg till hyllan.'],
  lyxinredning: ['Velvet wallpaper, an aquarium and a globe lamp are in your workshop.', 'Sammetstapet, akvarium och globlampa finns i din verkstad.'],
  allt: ['Everything is yours: the Toolbox, the Extra Workbench, all the decor, 3,000 coins, 6 rare spare parts and 10 tubes of gold glue.', 'Allt är ditt: Verktygslådan, extra arbetsbänken, all inredning, 3 000 mynt, 6 sällsynta reservdelar och 10 tuber guldlim.'],
};
G.onBought = (k) => {
  G.show('reward', { icon: k === 'verktygslada' || k === 'allt' ? 'toolbox' : k === 'arbetsbank' ? 'bench' : k === 'guldlim5' ? 'glue' : 'crate', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) + (k === 'arbetsbank' || k === 'allt' ? ' ' + L(['You can now help {0} customers a day.', 'Nu hinner du med {0} kunder om dagen.'], capacity()) : '') + (KOP_EXTRA[k] ? ' ' + L(KOP_EXTRA[k]) : '') });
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
  startGC();
  startNotify(() => { if (G.screen !== 'workshop' && W.phase !== 'fix') G.go('workshop'); });
  setTimeout(() => G.gavor?.(), 5000);
  // nyheterna i 1.3 (expansionen E6): en ruta en gång för den som spelat förut, och «Nytt» på gatan tills den öppnats
  if (!S.seen.nytt13) { S.seen.nytt13 = 1; if (!isNew && S.repaired > 0) { S.seen.nyttGata = 1; setTimeout(() => { if (!G.modal) { G.show('nyheter'); G.st8('nyheter_visad'); } }, 2500); } persist(); }
  if (isNew) G.st8('intro_start');
  // djuplänk tinkerlane://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => {
      // tinkerlane://station (händelsen «Stationen öppnar») visar Stationen på gatan, när spelaren är förbi guiden
      if (/^tinkerlane:\/\/station/.test(e?.url || '')) { if (S.seen.guide >= 99 && W.phase !== 'fix') { G.go('lane'); scrollTo('lane', 0); G.st8('event_station'); } return; }
      const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
  void toolOf;
}
boot();

let last = performance.now();
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000) * (window.__fart || FART); last = now; G.t += dt; window.balans8?.tick(Math.min(0.1, dt));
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
