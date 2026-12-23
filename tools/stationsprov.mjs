// Stationsprov (1.3): en spelare som kommit långt (hela hamnen öppen) ser nyhetsrutan, Stationen på gatan, boken med
// samlingarna och butiken med de nya köpen. Sedan lagas Stationens saker så att samlingen blir komplett.
// Skärmbilder i shots/sta-*.png, alla konsolfel skrivs ut.   node tools/stationsprov.mjs [lang] [port]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const lang = process.argv[2] || 'sv', port = +(process.argv[3] || 8995);
const srv = await startServer(port);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
const SHOPS = ['bageri', 'bokhandel', 'blommor', 'kafe', 'klocktorn', 'musik', 'posten', 'fyren', 'sjobod', 'fisk', 'segel', 'tull', 'varv', 'krog'];
const save = {
  v: 1, day: 40, coins: 6000, glue: 4, rare: 6, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1, stamgaffel: 1, symaskin: 1, lodkolv: 1, guldlim: 1 },
  repaired: 260, shopIdx: 14, shopProg: 34, open: Object.fromEntries(SHOPS.map((s) => [s, 1])), visits: {}, cards: [], queue: null, served: 0, waiting: [],
  special: '2026-12-20', gift: { i: 9, last: '2026-12-20' }, streak: { n: 4, last: '2026-12-19', best: 9, freeze: '' }, days: ['2026-12-18', '2026-12-19'], sessions: 30,
  lastSeen: 1, nick: 'Brass Tinker', seen: { guide: 99, streakInfo: 1, special: 1 }, offer: 1, t0: 1, teaseDay: 0, lit: 50, decor: { vaggur: 1 },
  best: { klocka: 3, fickur: 2, tag: 3, kamera: 3, kompass: 3, cykellampa: 2, lykta: 3, speldosa: 3, fiol: 3, nalle: 3, paraply: 3, radio: 3, tekopp: 3, vas: 2, skeppsklocka: 3, sextant: 3, fyrlykta: 3, spelur: 2, skrivmaskin: 3 },
  wish: null,
};
await pg.addInitScript((s) => { if (!localStorage.getItem('tinkerlane.save')) localStorage.setItem('tinkerlane.save', s); }, JSON.stringify(save));
const u = `http://127.0.0.1:${port}/?lang=${lang}&notch&dag=2026-12-20&testkop=1`;
await pg.goto(u);
await pg.waitForFunction(() => window.__tl?.ready);
await pg.waitForTimeout(3200);
const G = () => pg.evaluate(() => ({ modal: window.__tl.G.modal?.name || window.__tl.G.modal || null, screen: window.__tl.G.screen }));
await pg.screenshot({ path: `shots/sta-1-nyheter-${lang}.png` });
console.log('efter start:', JSON.stringify(await G()));
// tryck på «Visa Stationen» (knappen längst ner i rutan): hitta den via ritade träffytor
const hits = await pg.evaluate(() => (window.__tl.hits ? window.__tl.hits() : null));
void hits;
await pg.mouse.click(196, 600);
await pg.waitForTimeout(900);
console.log('efter knappen:', JSON.stringify(await G()));
await pg.screenshot({ path: `shots/sta-2-gatan-${lang}.png` });
// öppna Stationshuset
await pg.evaluate(() => { const t = window.__tl; t.canRenovate() && t.renovate(); t.persist(); });
await pg.waitForTimeout(3000);
await pg.screenshot({ path: `shots/sta-3-station-oppen-${lang}.png` });
// laga Stationens saker (finishRepair direkt) så att samlingen blir komplett, och se belöningen
const res = await pg.evaluate(async () => {
  const m = await import('/js/state.js');
  const out = [];
  for (const it of ['stationsur', 'lokmodell', 'gubbelada', 'projektor']) { m.S.mended[it] = 1; }
  const cust = { p: 'edvin', item: 'teleskop', v: 0, again: true };
  m.S.queue = [cust];
  const r = m.finishRepair(cust, 3);
  out.push(r.coll.map((c) => c.id));
  window.__tl.G.onPaid(cust, r);
  return out;
});
console.log('samling klar:', JSON.stringify(res));
await pg.waitForTimeout(800);
await pg.screenshot({ path: `shots/sta-4-samling-${lang}.png` });
await pg.evaluate(() => { const G = window.__tl.G; while (G.modal) G.close(); G.show('book'); });
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/sta-5-bok-${lang}.png` });
await pg.mouse.move(196, 500); await pg.mouse.down(); await pg.mouse.move(196, 160, { steps: 8 }); await pg.mouse.up();
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/sta-6-bok2-${lang}.png` });
await pg.evaluate(() => { const G = window.__tl.G; while (G.modal) G.close(); G.go('shop', { mark: 'stationspaket' }); });
await pg.waitForTimeout(900);
await pg.screenshot({ path: `shots/sta-7-butik-${lang}.png` });
await pg.evaluate(() => { const G = window.__tl.G; G.go('shop', { mark: 'allt' }); });
await pg.waitForTimeout(900);
await pg.screenshot({ path: `shots/sta-8-butik-allt-${lang}.png` });
// köp Allt (testköp) och titta i verkstaden
await pg.evaluate(async () => { const s = await import('/js/screens.js'); await s.doBuy('allt'); });
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/sta-9-kopt-${lang}.png` });
await pg.evaluate(() => { const G = window.__tl.G; while (G.modal) G.close(); G.go('workshop'); });
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/sta-10-verkstad-${lang}.png` });
const S = await pg.evaluate(() => ({ coins: window.__tl.S.coins, coll: window.__tl.S.coll, decor: window.__tl.S.decor }));
console.log('läge:', JSON.stringify(S));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
process.exit(fel.length ? 1 : 0);
