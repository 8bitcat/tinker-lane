// Före- och efterbilder till omritningen (OMRITNING.md): varje skärm i 390×844 @3x och ark med alla saker, figurer, ikoner och hus.
//   node tools/omritning.mjs <fore|efter|prov> [filter] [lang]   → tools/out/omritning/<scen>-<fore|efter>.png
// Ritas på grafikkortet och med fyra sidor parallellt (datorn delas med andra) och högst 100 s.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const [lage = 'prov', filter = '', lang = 'sv'] = process.argv.slice(2);
const UT = 'tools/out/omritning'; fs.mkdirSync(UT, { recursive: true });
const port = 21000 + Math.floor(Math.random() * 9000), srv = await startServer(port);
const ALLA = ['bageri', 'bokhandel', 'blommor', 'kafe', 'klocktorn', 'musik', 'posten', 'fyren', 'sjobod', 'fisk', 'segel', 'tull', 'varv', 'krog', 'station', 'leksak', 'hatt', 'biograf', 'observatorium', 'hotell'];
const oppna = (n) => Object.fromEntries(ALLA.slice(0, n).map((s) => [s, 1]));
const spar = (o = {}) => ({
  v: 1, day: 40, coins: 6000, glue: 4, rare: 6, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1, stamgaffel: 1, symaskin: 1, lodkolv: 1, guldlim: 1 },
  repaired: 260, shopIdx: 16, shopProg: 20, open: oppna(16), visits: {}, cards: [{ p: 'elsa', v: 0 }, { p: 'otto', v: 0 }, { p: 'holm', v: 0 }, { p: 'lina', v: 0 }], queue: null, served: 0, waiting: [],
  special: '2027-01-12', gift: { i: 9, last: '2027-01-11' }, streak: { n: 4, last: '2027-01-11', best: 9, freeze: '' }, days: ['2027-01-10', '2027-01-11'], sessions: 30,
  lastSeen: 1, nick: 'Brass Tinker', seen: { guide: 99, streakInfo: 1, special: 1, nytt13: 1, nyttButik: 1 }, offer: 1, t0: 1, teaseDay: 0, lit: 50, decor: {},
  best: { klocka: 3, fickur: 2, tag: 3, kamera: 3, kompass: 3, cykellampa: 2, lykta: 3, speldosa: 3, fiol: 3, nalle: 3, paraply: 3, radio: 3, tekopp: 3, vas: 2, skeppsklocka: 3, sextant: 3 }, mended: {}, wish: null, ...o,
});
const ko = [['elsa', 'klocka'], ['otto', 'tag'], ['lina', 'radio'], ['ivar', 'kompass'], ['svea', 'fyrlykta']].map(([p, item]) => ({ p, item, v: 0, again: true }));
const nytt = spar({ day: 1, coins: 30, glue: 0, rare: 0, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1 }, repaired: 0, shopIdx: 0, shopProg: 0, open: {}, cards: [], best: {}, seen: {}, streak: { n: 0, last: '', best: 0, freeze: '' }, days: [], lit: 0 });
const DEK = { krukor: 1, katt: 1, lampa: 1, skylt: 1, vaggur: 1, ljuskrona: 1, tagbana: 1, akvarium: 1, globlampa: 1, tapet: 'tapet_gron', pokal_gatan: 1 };
const kund = async (pg, item = 'klocka', p = 'elsa') => {
  await pg.evaluate(([item, p, ko]) => {
    const t = window.__tl; t.G.modal = null; t.G.queue = []; t.S.served = 0;
    t.S.queue = [{ p, item, v: 0, again: true }, ...ko.slice(1, 4)]; t.W.phase = 'idle'; t.W.cust = null; t.W.t = 1;
  }, [item, p, ko]);
  await pg.waitForFunction(() => window.__tl.W.phase === 'talk');
  await pg.evaluate(() => { window.__tl.W.typed = 999; }); await pg.waitForTimeout(250);
};
const ta = async (pg, n) => { await pg.evaluate(() => window.__tl._w.take()); for (let i = 0; i < n; i++) { await pg.evaluate(() => window.__tl.skip()); await pg.waitForTimeout(60); } };
const gata = (id) => async (pg) => {
  await pg.evaluate(async (id) => {
    window.__tl.G.go('lane', { scrolled: 1 }); await new Promise((r) => setTimeout(r, 80));
    const u = await import('/js/ui.js'), d = await import('/js/data.js'), n = d.SHOPS.length, i = d.SHOPS.findIndex((s) => s.id === id);
    u.scrollTo('lane', Math.max(0, (n - 1 - i) * 86 + (i < 14 ? 30 : 0) + (i < 8 ? 30 : 0) - 90));
  }, id); await pg.waitForTimeout(400);
};
const rull = (skarm, off) => async (pg) => {
  await pg.evaluate(async ([s, off]) => { window.__tl.G.go(s, { scrolled: 1 }); await new Promise((r) => setTimeout(r, 80)); (await import('/js/ui.js')).scrollTo(s, off); }, [skarm, off]);
  await pg.waitForTimeout(300);
};
const ruta = (m, d) => async (pg) => {
  await pg.evaluate(async ([m, d]) => { const G = window.__tl.G; G.modal = null; G.queue = []; if (d?.shop) d.shop = (await import('/js/data.js')).SHOPS.find((s) => s.id === d.shop); G.show(m, d); }, [m, d]);
  await pg.waitForTimeout(1200);
};
const SCENER = {
  'verkstad-kund': [spar(), (p) => kund(p)],
  'verkstad-ny': [nytt, async (p) => { await p.waitForFunction(() => window.__tl.W.phase === 'talk'); await p.waitForTimeout(900); }],
  'verkstad-lagning': [spar(), async (p) => { await kund(p); await ta(p, 2); await p.waitForTimeout(2600); }],
  'verkstad-radio': [spar(), async (p) => { await kund(p, 'radio', 'lina'); await ta(p, 2); await p.waitForTimeout(400); }],
  'verkstad-lagad': [spar(), async (p) => { await kund(p, 'nalle', 'maja'); await ta(p, 4); await p.waitForTimeout(1500); }],
  'verkstad-inredd': [spar({ decor: DEK }), async (p) => { await kund(p, 'lokmodell', 'edvin'); await ta(p, 1); await p.waitForTimeout(500); }],
  'verkstad-dagslut': [spar(), async (p) => { await p.evaluate(() => { const t = window.__tl; t.S.served = 9; t.S.queue = []; t.W.phase = 'idle'; t.W.cust = null; t.W.earned = 312; }); await p.waitForTimeout(300); }],
  'gatan-byn': [spar(), gata('bokhandel')],
  'gatan-byn2': [spar(), gata('musik')],
  'gatan-fyren': [spar(), gata('fyren')],
  'gatan-hamnen': [spar(), gata('segel')],
  'gatan-stationen': [spar(), gata('hatt')],
  'gatan-stationen2': [spar({ shopIdx: 20, open: oppna(20) }), gata('observatorium')],
  'gatan-ny': [nytt, gata('bageri')],
  'butik-verktyg': [spar({ tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1 } }), rull('shop', 0)],
  'butik-inredning': [spar({ decor: { krukor: 1 } }), rull('shop', 330)],
  'butik-kop': [spar(), rull('shop', 1000)],
  mer: [spar(), rull('more', 0)],
  'mer-ner': [spar(), rull('more', 300)],
  bok: [spar(), ruta('book')], gava: [spar(), ruta('gift')], sviten: [spar(), ruta('streak')], onskemal: [spar(), ruta('wishes')], erbjudande: [spar(), ruta('offer')],
  'verktyg-saknas': [spar(), ruta('toolneed', { tool: 'lodkolv', who: 'Lina', salj: true })],
  kort: [spar(), ruta('cards')],
  kvall: [spar(), ruta('dayend', { day: 40, served: 5, earned: 312, left: 2 })],
  'butik-oppnad': [spar(), ruta('reward', { shop: 'musik', title: 'Musikaffären har öppnat!', body: 'Strängar, horn och ett piano i fönstret.' })],
  guiden: [spar(), ruta('guide')], vanner: [spar(), ruta('friends')], notis: [spar(), ruta('notis')],
};
// arken: spelets ritfunktioner på en egen duk (körs i sidan)
const sakark = async (inne) => {
  const { ITEMS, PARTS } = await import('/js/items.js'), { selout } = await import('/js/gfx.js');
  const ids = Object.keys(ITEMS), N = 6, Z = 2, C = 96 * Z + 8, ut = document.createElement('canvas');
  ut.width = N * C; ut.height = Math.ceil(ids.length / N) * C;
  const u = ut.getContext('2d'); u.fillStyle = '#6a4028'; u.fillRect(0, 0, ut.width, ut.height);
  ids.forEach((id, i) => {
    const k = document.createElement('canvas'); k.width = k.height = 96 * Z; const c = k.getContext('2d'); c.__z = Z;
    const it = ITEMS[id], st = { fixed: !inne, open: inne, parts: {} }, t = inne ? 0 : 1.1;
    it.body(c, st, 0, 0, t);
    if (inne) { it.inner?.(c, st, 0, 0, 0); for (const s of it.steps) if (s.t === 'satt_i') PARTS[s.part](c, s.at[0], s.at[1], false); }
    else { (it.shards || []).forEach((s) => s.draw?.(c, s.at[0], s.at[1])); it.cover?.(c, st, 0, 0, t); }
    it.needle?.(c, st, 0, 0, -1.2);
    selout(k); u.drawImage(k, (i % N) * C + 4, Math.floor(i / N) * C + 4);
  });
  return ut.toDataURL();
};
const ARK = {
  'ark-saker': [sakark, false],
  'ark-insidor': [sakark, true],
  'ark-figurer': [async () => {
    const { person } = await import('/js/people.js'), { PEOPLE_ORDER } = await import('/js/data.js');
    const ids = [...PEOPLE_ORDER, 'me'], N = 7, w = 40, h = 48, k = document.createElement('canvas'); k.width = N * w; k.height = 3 * h + 28;
    const c = k.getContext('2d'); c.fillStyle = '#a46a3a'; c.fillRect(0, 0, k.width, k.height);
    ids.forEach((id, i) => person(c, id, (i % N) * w + 20, Math.floor(i / N) * h + 44, { s: 11, t: 1, mood: ['hm', 'glad', 'hm', 'ledsen'][i % 4] }));
    ids.slice(0, 18).forEach((id, i) => person(c, id, 10 + i * 15, 3 * h + 24, { s: 5, t: 1 }));
    return k.toDataURL();
  }],
  'ark-ikoner': [async () => {
    const { ICONS, icon, selout } = await import('/js/gfx.js'), { toolIcon } = await import('/js/steps.js'), { thumb, ITEMS, PARTS } = await import('/js/items.js');
    const k = document.createElement('canvas'); k.width = 260; k.height = 250; const c = k.getContext('2d'); c.fillStyle = '#c98e52'; c.fillRect(0, 0, 260, 250);
    Object.keys(ICONS).forEach((n, i) => icon(c, n, 6 + (i % 12) * 21, 4 + Math.floor(i / 12) * 21));
    ['mejsel', 'tang', 'olja', 'duk', 'hammare', 'stamgaffel', 'symaskin', 'lodkolv', 'guldlim'].forEach((n, i) => toolIcon(c, n, 6 + i * 21, 72));
    Object.keys(ITEMS).forEach((n, i) => thumb(c, n, 4 + (i % 9) * 28, 92 + Math.floor(i / 9) * 27, 24));
    Object.keys(PARTS).filter((n) => !/strang/.test(n)).forEach((n, i) => { const q = document.createElement('canvas'); q.width = q.height = 30; PARTS[n](q.getContext('2d'), 15, 15, true); selout(q); c.drawImage(q, 2 + (i % 9) * 28, 196 + Math.floor(i / 9) * 27); });
    return k.toDataURL();
  }],
  'ark-hus': [async () => {
    const { facade } = await import('/js/screens.js'), { SHOPS } = await import('/js/data.js');
    const N = 5, w = 116, h = 112, rows = Math.ceil(SHOPS.length / N) + 1, k = document.createElement('canvas'); k.width = N * w; k.height = rows * h;
    const c = k.getContext('2d'); c.fillStyle = '#263850'; c.fillRect(0, 0, k.width, k.height);
    SHOPS.forEach((s, i) => facade(c, s, (i % N) * w + 10, Math.floor(i / N) * h + 34, 96, 70, 'open', 1));
    [0, 4, 7, 14, 18].forEach((q, i) => facade(c, SHOPS[q], i * w + 10, (rows - 1) * h + 34, 96, 70, i % 2 ? 'locked' : 'next', 1, 0.5));
    return k.toDataURL();
  }],
};
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [];
const sida = async (sparning, namn) => {
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true }), pg = await cx.newPage();
  pg.on('pageerror', (e) => fel.push(`${namn}: ${e.message} ${(e.stack || '').split('\n').slice(1, 4).join(' | ')}`));
  await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' })); await pg.route('**/appar.8bitcat.io/**', (r) => r.abort());
  await pg.addInitScript((s) => { localStorage.setItem('tinkerlane.save', s); }, JSON.stringify(sparning));
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch&dag=2027-01-12&testkop=1`);
  await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 8000 }); await pg.waitForTimeout(250);
  return [cx, pg];
};
const t0 = Date.now();
const stopp = setTimeout(async () => { console.log('AVBRUTET efter 100 s', fel.join('\n')); await b.close().catch(() => {}); process.exit(2); }, 100000);
try {
  const jobb = [
    ...Object.entries(ARK).map(([n, [f, a]]) => [n, async () => { const [cx, pg] = await sida(spar(), n); const d = await pg.evaluate(f, a); fs.writeFileSync(`${UT}/${n}-${lage}.png`, Buffer.from(d.split(',')[1], 'base64')); await cx.close(); }]),
    ...Object.entries(SCENER).map(([n, [s, f]]) => [n, async () => { const [cx, pg] = await sida(s, n); await f(pg); await pg.screenshot({ path: `${UT}/${n}-${lage}.png` }); await cx.close(); }]),
  ].filter(([n]) => !filter || new RegExp(filter).test(n));
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobb.shift());) { try { await j[1](); } catch (e) { fel.push(j[0] + ': ' + e.message.split('\n')[0]); } } }));
} finally { clearTimeout(stopp); await b.close(); srv.close(); }
console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s`, fel.length ? '\n' + fel.join('\n') : 'inga fel');
process.exit(fel.length ? 1 : 0);
