// Tinker Lane – start och huvudloop.
import { cv, ctx, V, resize, PAL, rect, spr } from './gfx.js';
import { text } from './font.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import { S, isNew, persist, markDay, bumpStreak, chestStep, wins, champion, pondPrize, giveStone, giveSweeper, owns, today, streakNow, offerLeft } from './state.js';
import { PONDS, TEAMS } from './data.js';
import { drawHome, drawModal, goHome, playNext, playDaily, productName } from './screens.js';
import { drawMatch, startMatch, currentMatch, starsFor } from './match.js';
import { dailyChallenge } from './daily.js';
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

G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(vanner.delaLank(), k); G.st8('bjud_in'); };

// när en match eller dagens is är slut: belöningar, erbjudanden, notisfrågan och betygsfrågan i tur och ordning
G.onMatchOver = (o) => {
  markDay();
  const st = bumpStreak();
  if (o.daily) {
    const t = today(), prev = S.daily[t];
    const best = prev?.best != null && (o.best == null || prev.best < o.best) ? prev.best : o.best;
    const firstToday = !prev?.done;
    S.daily[t] = { done: true, best, stars: starsFor(best), tries: (prev?.tries || 0) + o.tries };
    persist();
    if (firstToday) { chestStep(1); G.st8('dagens_klar'); }
    vanner.rapportera({ dag: new Date().toISOString().slice(0, 10), stjarnor: S.daily[t].stars, tips: best == null ? 99 : Math.min(98, Math.round(best)), ledtradar: S.daily[t].tries, streak: streakNow(), rang: wins() });
    goHome();
    G.show('daily', { ch: o.ch, rec: S.daily[t] });
    if (st.milestone) G.show('reward', { icon: 'flame', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['The lantern burns bright. Keep it lit!', 'Lyktan lyser klart. Håll den tänd!']) });
    if (o.stars === 3) happyMoment('tre_stjarnor', S.days.length);
    return;
  }
  S.matches++;
  const first = o.win && !S.wins[o.pondIdx];
  const firstWinEver = o.win && wins() === 0;
  if (o.win) S.wins[o.pondIdx] = 1;
  persist();
  const chests = chestStep(1);
  G.st8('match_klar');
  if (firstWinEver) G.st8('forsta_vinst');
  if (first) G.st8('damm_' + (o.pondIdx + 1));
  goHome();
  G.show('result', { ...o, first });
  if (first) {
    const prize = pondPrize(o.pondIdx);
    // priset räknas fram före vinsten markerades? pondPrize tittar bara på ägda saker, så det går bra här
    if (prize?.kind === 'stone') { giveStone(prize.item.id); G.show('reward', { stone: prize.item.id, title: L(prize.item.name), body: L(['A new stone for Reedbank!', 'En ny sten till Reedbank!']) + ' ' + L(prize.item.about) }); }
    else if (prize?.kind === 'sweeper') { giveSweeper(prize.item.id); G.show('reward', { sweeper: prize.item.id, title: L(prize.item.name), body: L(['A new sweeper frog joins Reedbank!', 'En ny sopargroda börjar i Reedbank!']) + ' ' + L(prize.item.about) }); }
    if (champion()) { play('pokal'); G.show('reward', { cup: true, title: L(['The Moonice Cup!', 'Månisens pokal!']), body: L(['Reedbank, the worst team in the league, are champions of the Pond League!', 'Reedbank, ligans sämsta lag, är mästare i Damm-ligan!']) }); G.st8('mastare'); }
    else if (o.pondIdx + 1 < PONDS.length) G.show('reward', { icon: 'league', title: L(['{0} is open!', '{0} är öppen!'], L(PONDS[o.pondIdx + 1].name)), body: L(['Next up: {0}. New ice, new trap.', 'Nästa: {0}. Ny is, ny fälla.'], TEAMS[PONDS[o.pondIdx + 1].team].name) });
  }
  if (chests) G.show('chest');
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'flame', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['The lantern burns bright. Keep it lit!', 'Lyktan lyser klart. Håll den tänd!']) }); }
  // erbjudanden: Klubbstartpaketet efter tredje matchen (72 timmar), Hela klubbhuset när fjärde dammen öppnas
  if (S.matches === 3 && !owns('klubbstart') && !S.offer) { S.offer = Date.now(); persist(); G.show('offer'); }
  else if (first && o.pondIdx === 2 && !owns('klubbhuset') && !S.seen.offerHus) { S.seen.offerHus = 1; persist(); G.show('shop', { mark: 'klubbhuset', pitch: L(['Four ponds conquered! The whole clubhouse is open to you.', 'Fyra dammar öppna! Hela klubbhuset står öppet för dig.']) }); }
  if (firstWinEver && canAsk()) G.show('notis');
  // betygsfrågan: bara i ett glatt ögonblick (ny damm vunnen eller pokalen), aldrig för en ny spelare
  if (first && !firstWinEver && !G.queue.some((q) => q[0] === 'shop' || q[0] === 'offer')) happyMoment(champion() ? 'pokal' : 'damm', S.days.length);
};
G.onScreen = () => {};

// ---------- start ----------
let ready = false;
resize(); initInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) music(G.screen === 'match' ? 'match' : 'meny'); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);

function boot() {
  ready = true;
  markDay();
  startShop((k) => { if (k) G.show('reward', { icon: 'check', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); });
  startNotify((djup) => { if (G.screen !== 'match') { if (djup === 'dagens') playDaily(); } });
  ambience('amb_damm');
  // första starten går rakt in i första matchen (ingen inloggning, inga frågor)
  if (isNew && !S.seen.first) { S.seen.first = 1; persist(); G.st8('intro_start'); startMatch(0); }
  // djuplänk tinkerlane://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
}
boot();

let last = performance.now();
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  // window.__fart: granskningsfilmen kan köra fortare
  const dt = Math.min(0.1, (now - last) / 1000) * (window.__fart || FART); last = now; G.t += dt;
  ctx.imageSmoothingEnabled = false;
  begin();
  if (G.screen === 'match') drawMatch(ctx, dt); else drawHome(ctx);
  if (G.modal) drawModal(ctx);
  drawToast(ctx);
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__pp = { G, S, V, currentMatch, startMatch, persist, playDaily, dailyChallenge, get ready() { return ready; } };
