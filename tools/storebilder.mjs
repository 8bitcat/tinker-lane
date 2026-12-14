// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
// Bilderna: 1 en bybo berättar, 2 skruva upp väckarklockan, 3 guldfog i tekoppen, 4 gatan, 5 lagad radio, 6 tack-korten.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  // en spelare en bit in: tre butiker öppna, flera verktyg, en svit och dagens gåva redan tagen
  await pg.addInitScript(() => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const cards = [['elsa', 0], ['otto', 0], ['holm', 0], ['elsa', 1], ['berg', 0], ['otto', 1], ['lina', 0], ['holm', 1], ['berg', 1], ['maja', 0]].map(([p, v]) => ({ p, v }));
    localStorage.setItem('tinkerlane.save', JSON.stringify({ v: 1, day: 9, coins: 412, glue: 2, rare: 2, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1, stamgaffel: 1, guldlim: 1 }, repaired: 27, shopIdx: 3, shopProg: 6, open: { bageri: 1, bokhandel: 1, blommor: 1 }, visits: { elsa: 2, otto: 2, holm: 2, berg: 2, lina: 1, maja: 1 }, cards, queue: [], served: 1, waiting: [], special: idag, gift: { i: 3, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' }, days: [idag], sessions: 7, lastSeen: Date.now(), nick: 'Brassy Wren', seen: { guide: 99 }, offer: 1, lit: 27 }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(600);
  const ev = (f, a) => pg.evaluate(f, a);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => { const t = window.__tl; t.G.modal = null; t.G.go('shop'); });
    await pg.waitForTimeout(900); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  // en kund till disken med en viss sak; väntar tills hon berättar
  const kund = async (p, item, v) => {
    await ev(([p, item, v]) => { const t = window.__tl; t.G.modal = null; t.G.go('workshop'); t.S.served = 1; t.S.queue = [{ p, item, v }, { p: 'lina', item: 'tag', v: 9, again: true }, { p: 'maja', item: 'kompass', v: 9, again: true }]; t.W.phase = 'idle'; t.W.cust = null; t.W.t = 1; }, [p, item, v]);
    await pg.waitForFunction(() => window.__tl.W.phase === 'talk', null, { timeout: 10000 });
  };
  const handgrepp = (n) => ev((n) => { for (let i = 0; i < n; i++) window.__tl.skip(); const r = window.__tl.repair(); r.idle = 0; }, n);

  // 1. Mormor Elsa berättar om speldosan
  await kund('elsa', 'speldosa', 2);
  await bild(2600);
  // 2. väckarklockan på bänken: två skruvar ute
  await kund('otto', 'klocka', 2);
  await ev(() => window.__tl._w.take());
  await ev(() => { const s = window.__tl.stepNow(); s.screws[0].out = true; s.screws[1].out = true; window.__tl.repair().idle = 0; });
  await bild(700);
  // 3. guldfog i Fru Holms tekopp, halvvägs längs sprickan
  await kund('holm', 'tekopp', 2);
  await ev(() => window.__tl._w.take());
  await handgrepp(1);
  await ev(() => { const s = window.__tl.stepNow(); if (s?.dots) s.k = Math.floor(s.dots.length * 0.55); window.__tl.repair().idle = 0; });
  await bild(500);
  // 4. gatan med tre öppna butiker
  await ev(() => { const t = window.__tl; t.W.phase = 'idle'; t.W.cust = null; t.G.go('lane'); });
  await bild(1200);
  // 5. den lagade radion spelar igen
  await kund('berg', 'radio', 2);
  await ev(() => { window.__tl.S.tools.lodkolv = 1; window.__tl._w.take(); });
  await handgrepp(10);
  await bild(1400);
  // 6. tack-korten
  await ev(() => { const t = window.__tl; t.G.modal = null; t.G.go('more'); t.G.show('cards'); });
  await bild(900);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
