// Spelprov: spelar flera dagar i verkstaden med riktiga klick på knapparna (steg hoppas över med __tl.skip,
// utom skruv och putsa som görs med riktiga drag). Skärmbilder i shots/spel-*.png, alla konsolfel skrivs ut.
//   node tools/spelprov.mjs [dagar] [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const dagar = +(process.argv[2] || 3), lang = process.argv[3] || 'sv';
const PORT = 21000 + Math.floor(Math.random() * 9000);
const srv = await startServer(PORT);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
let dag = 0;
const url = (d) => `http://127.0.0.1:${PORT}/?lang=${lang}&notch&fart=3&dag=2026-12-${String(14 + d).padStart(2, '0')}`;
await pg.goto(url(0));
await pg.waitForTimeout(800);
const k = await pg.evaluate(() => { const V = window.__tl.V; return { s: V.S / devicePixelRatio }; });
const css = (x, y) => [x * k.s, y * k.s];
const klick = async (r) => { const [x, y] = css(r.x + r.w / 2, r.y + r.h / 2); await pg.mouse.click(x, y); };
const st = () => pg.evaluate(() => { const t = window.__tl; return { phase: t.W.phase, modal: t.G.modal?.id || t.G.modal?.kind || (t.G.modal ? 'ja' : null), btn: t.W.btn, step: t.stepNow()?.t, box: t.W.box, day: t.S.day, coins: t.S.coins, rep: t.S.repaired, guide: t.S.seen.guide, block: t.G.tipBlock, q: t.S.queue?.length, served: t.S.served }; });
let n = 0, bild = 0, t0 = Date.now(), sett = new Set();
const shot = async (namn) => { bild++; await pg.screenshot({ path: `shots/spel-${String(bild).padStart(2, '0')}-${namn}.png` }); };
while (Date.now() - t0 < 200000) {
  const s = await st();
  if (s.modal) {
    if (!sett.has('m' + s.modal)) { sett.add('m' + s.modal); await shot('ruta-' + s.modal); }
    await pg.evaluate(() => { window.__tl.G.modal = null; });
    if (s.modal === 'dayend' || s.modal === 'notis' || s.modal === 'offer') { /* stängd */ }
    continue;
  }
  if (s.block) { await pg.evaluate(() => { window.__tl.S.seen.guide++; }); await pg.waitForTimeout(100); continue; }
  if (s.phase === 'talk' && s.btn) {
    await pg.waitForTimeout(500);
    if (!sett.has('talk' + s.day)) { sett.add('talk' + s.day); await shot('prat-dag' + s.day); }
    await klick(s.btn); await pg.waitForTimeout(250); continue;
  }
  if (s.phase === 'fix' && s.step) {
    if (!sett.has('s' + s.step)) { sett.add('s' + s.step); await pg.waitForTimeout(2600); await shot('steg-' + s.step); }
    if (s.step === 'skruv' || s.step === 'putsa') {
      const info = await pg.evaluate(() => { const r = window.__tl.repair(), q = window.__tl.stepNow(), v = r.view; const ox = Math.round((v.w - 96) / 2), oy = 6; return { v, ox, oy, t: q.t, pts: q.t === 'skruv' ? q.screws.filter((z) => !z.out).map((z) => [z.x, z.y]) : q.spots.filter((z) => z.hp > 0).map((z) => [z.x, z.y]) }; });
      const p = info.pts[0];
      if (p) {
        const z = info.v.z, cx = info.v.x + (info.ox + p[0]) * z, cy = info.v.y + (info.oy + p[1]) * z;
        const [x0, y0] = css(cx, cy); await pg.mouse.move(x0 + 8, y0); await pg.mouse.down();
        for (let a = 0; a < Math.PI * 8; a += 0.35) { const r = (info.t === 'skruv' ? 7 : 5) * z; const [x, y] = css(cx + Math.cos(a) * r, cy + Math.sin(a) * r); await pg.mouse.move(x, y); }
        await pg.mouse.up();
        n++;
        if (n % 12 === 0) await pg.evaluate(() => window.__tl.skip());  // om dragen inte räcker
      }
      await pg.waitForTimeout(80); continue;
    }
    await pg.evaluate(() => window.__tl.skip()); await pg.waitForTimeout(120); continue;
  }
  if (s.phase === 'done' && s.btn && s.btn.y) {
    await pg.waitForTimeout(800);
    const s2 = await st(); if (s2.phase !== 'done') continue;
    if (!sett.has('klar' + s.day)) { sett.add('klar' + s.day); await shot('lagad-dag' + s.day); }
    await klick(s2.btn); await pg.waitForTimeout(300); continue;
  }
  if (s.phase === 'idle' && await pg.evaluate(() => window.__tl.dayOver())) {
    if (!sett.has('slut' + s.day)) { sett.add('slut' + s.day); await shot('dagslut-' + s.day); }
    // klicka «Stäng för kvällen»
    await pg.evaluate(() => window.__tl.G.onCloseDay());
    await pg.waitForTimeout(300);
    dag++; console.log('dag klar', s.day, 'mynt', s.coins, 'lagat', s.rep);
    if (dag >= dagar) break;
    const köpt = await pg.evaluate(() => { const t = window.__tl; t.G.modal = null; const ut = []; while (t.canRenovate()) { const sh = t.renovate(); if (sh.etapp) { ut.push(`${sh.sh.id} del ${sh.etapp}`); continue; } t.G.onRenovated(sh); ut.push(sh.id); } for (const v of ['hammare', 'stamgaffel', 'symaskin']) if (t.buyTool(v)) ut.push(v); t.persist(); return ut; });
    if (köpt.length) console.log('  köpt/öppnat:', köpt.join(', '));
    await pg.goto(url(dag)); await pg.waitForTimeout(900);
    continue;
  }
  await pg.waitForTimeout(150);
}
for (const tab of ['lane', 'shop', 'more']) { await pg.evaluate((x) => { window.__tl.G.modal = null; window.__tl.G.go?.(x) ?? (window.__tl.G.screen = x); }, tab); await pg.waitForTimeout(500); await shot('flik-' + tab); }
console.log(JSON.stringify(await st()));
fs.writeFileSync('shots/spel-fel.txt', fel.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
