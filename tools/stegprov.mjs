// Stegprov: lägger varje sak på bänken (alla verktyg ägs) och tar en bild av varje steg med handen som visar
// handgreppet. Bilder i shots/steg-<sak>-<n>-<steg>.png.   node tools/stegprov.mjs [sak,sak] [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const bara = (process.argv[2] || '').split(',').filter(Boolean), lang = process.argv[3] || 'sv', riktigt = process.argv.includes('--drag');
const PORT = 21000 + Math.floor(Math.random() * 9000);
const srv = await startServer(PORT);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch`);
await pg.waitForTimeout(800);
const saker = bara.length ? bara : ['klocka', 'fickur', 'tag', 'kamera', 'kompass', 'cykellampa', 'lykta', 'speldosa', 'fiol', 'nalle', 'paraply', 'radio', 'tekopp', 'vas', 'snoglob', 'julgransfot'];
await pg.evaluate(() => { const t = window.__tl; t.S.seen.guide = 99; for (const v of ['hammare', 'stamgaffel', 'symaskin', 'lodkolv', 'guldlim']) t.S.tools[v] = 1; t.S.glue = 20; t.persist(); });
for (const sak of saker) {
  await pg.evaluate((sak) => { const t = window.__tl; t.G.modal = null; t.S.served = 0; t.S.queue = [{ p: 'otto', item: sak, v: 9, again: true }]; t.W.phase = 'idle'; t.W.cust = null; t.W.t = 1; }, sak);
  for (let i = 0; i < 40; i++) { const ph = await pg.evaluate(() => window.__tl.W.phase); if (ph === 'talk') break; await pg.waitForTimeout(100); }
  await pg.evaluate(() => window.__tl._w.take());
  let n = 0;
  for (let i = 0; i < 20; i++) {
    const s = await pg.evaluate(() => window.__tl.stepNow()?.t);
    if (!s) break;
    await pg.waitForTimeout(2700);
    await pg.screenshot({ path: `shots/steg-${sak}-${++n}-${s}.png` });
    if (!riktigt) { await pg.evaluate(() => window.__tl.skip()); await pg.waitForTimeout(150); continue; }
    // riktiga fingerdrag tills steget är klart (högst 25 drag)
    for (let d = 0; d < 25; d++) {
      const g = await pg.evaluate(() => { const t = window.__tl, v = t.repair()?.view, s = t.stepNow(); if (!s || !v) return null; return { i: t.repair().i, t: s.t, v, g: t.plan(), k: t.V.S / devicePixelRatio }; });
      if (!g || g.t !== s || !g.g) break;
      const C = ([x, y]) => [(g.v.x + x * g.v.z) * g.k, (g.v.y + y * g.v.z) * g.k];
      if (g.g.taps) { for (const tp of g.g.taps) { const [x, y] = C(tp); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.waitForTimeout(60); await pg.mouse.up(); await pg.waitForTimeout(80); } }
      else if (g.g.pts.length) {
        const [x0, y0] = C(g.g.pts[0]); await pg.mouse.move(x0, y0); await pg.mouse.down(); await pg.waitForTimeout(50);
        for (const q of g.g.pts.slice(1)) { const [x, y] = C(q); await pg.mouse.move(x, y, { steps: 4 }); await pg.waitForTimeout(16); }
        if (g.g.hold) await pg.waitForTimeout(g.g.hold);
        await pg.mouse.up(); await pg.waitForTimeout(120);
      } else await pg.waitForTimeout(g.g.hold || 300);
      const now = await pg.evaluate(() => window.__tl.stepNow()?.t ?? null);
      const idx = await pg.evaluate(() => window.__tl.repair()?.i);
      if (idx !== g.i) break;
      if (d === 24) { fel.push(`${sak}: steget ${s} gick inte att klara med fingret`); await pg.evaluate(() => window.__tl.skip()); }
    }
  }
  await pg.waitForTimeout(900);
  await pg.screenshot({ path: `shots/steg-${sak}-${++n}-lagad.png` });
  await pg.evaluate(() => window.__tl._w.giveBack());
  await pg.waitForTimeout(300);
  console.log(sak, n - 1, 'steg');
}
fs.writeFileSync('shots/steg-fel.txt', fel.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
