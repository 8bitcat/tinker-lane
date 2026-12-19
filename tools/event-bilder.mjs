// Bilderna till In-App Eventet «Vinterveckan» (asc/asc-event.mjs bilder vinter26 app/store/event/vinter26):
// gatan i snö och verkstaden med snöglob och vinterlykta. Ingen text i bilden (App Store skriver händelsens namn själv),
// samma på alla språk. Ritat av spelet självt i 1× och förstorat med heltal utan utjämning.
//   node tools/event-bilder.mjs [--rå]   (--rå: bara råbilder till scratch för att välja utsnitt)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
import path from 'node:path';

const RA = process.argv.includes('--rå');
const UT = RA ? process.env.RA_UT : 'app/store/event/vinter26';
fs.mkdirSync(UT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch();
const fel = [];
async function sida(w, h) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  pg.on('pageerror', (e) => fel.push(e.message));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  await pg.addInitScript(() => {
    localStorage.setItem('tinkerlane.save', JSON.stringify({ v: 1, day: 9, coins: 412, glue: 2, rare: 2, guide: 99, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1, stamgaffel: 1, guldlim: 1, lodkolv: 1 }, repaired: 27, shopIdx: 3, shopProg: 6, open: { bageri: 1, bokhandel: 1, blomster: 1 }, decor: { krukor: 1, katt: 1, lampa: 1 }, winterN: 5, winterPrize: 1, nick: 'Copper Kettle', seen: { guide: 99, special: 1, notis: 1, streak: 1 } }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&dag=2026-12-22`);
  await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 20000 });
  await pg.evaluate(() => { const t = window.__tl; t.G.modal = null; });
  await pg.waitForTimeout(500);
  return pg;
}
const pg = await sida(216, 384);
const ev = (f, a) => pg.evaluate(f, a);
// verkstaden: en vinterkund med snöglob, saken på bänken
await ev(() => { const t = window.__tl; t.G.go('workshop'); t.S.queue = [{ p: 'maja', item: 'snoglob', v: 0, winter: true }, { p: 'lina', item: 'tag', v: 0, special: true }]; t.W.phase = 'idle'; t.W.cust = null; t.W.t = 1; });
await pg.waitForFunction(() => window.__tl.W.phase === 'talk', null, { timeout: 10000 });
await ev(() => window.__tl._w.take());
await ev(() => { const r = window.__tl.repair(); r.idle = 0; r.first = false; });
await pg.waitForTimeout(700);
const ra = await pg.screenshot();
if (RA) fs.writeFileSync(path.join(UT, 'ra-glob.png'), ra);
await ev(() => window.__tl.G.go('lane')); await pg.waitForTimeout(1500);
const gata = await pg.screenshot();
// sätt ihop: utsnitt ur 1×-bilden, förstorade med heltal, mot en snönatt med platta band (ingen gradient)
const komp = await br.newPage({ viewport: { width: 400, height: 400 } });
const ut = await komp.evaluate(async ([a, g]) => {
  const ladda = (b) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b; });
  const A = await ladda(a), Gt = await ladda(g);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const duk = (W, H, k, rita) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; rita(x);
    const big = document.createElement('canvas'); big.width = W * k; big.height = H * k; const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false;
    bx.drawImage(c, 0, 0, W * k, H * k); return big.toDataURL('image/jpeg', 0.93).split(',')[1];
  };
  const natt = (x, W, H) => {
    x.fillStyle = '#183a4a'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1f4858'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 3);
  };
  const sno = (x, W, H, n) => { for (let i = 0; i < n; i++) { const big = r() < 0.2; x.fillStyle = big ? '#fff8ec' : '#cfe6ee'; x.fillRect(Math.floor(r() * W), Math.floor(r() * H), big ? 2 : 1, big ? 2 : 1); } };
  const ram = (x, X, Y, W, H) => { x.fillStyle = '#2a1c1e'; x.fillRect(X - 2, Y - 2, W + 4, H + 4); x.fillStyle = '#7a4a2a'; x.fillRect(X - 1, Y - 1, W + 2, H + 2); };
  // kortet 320×180 ×6: verkstaden med vinterlyktan i fönstret till vänster, snöglobben på bänken till höger, snö i kvällen
  const kort = duk(320, 180, 6, (x) => {
    natt(x, 320, 180); sno(x, 320, 160, 170);
    ram(x, 10, 38, 216, 97); x.drawImage(A, 0, 25, 216, 97, 10, 38, 216, 97);
    ram(x, 234, 40, 78, 93); x.drawImage(A, 69, 168, 78, 93, 234, 40, 78, 93);
    x.fillStyle = '#e6eef0'; x.fillRect(0, 160, 320, 20); x.fillStyle = '#cfe6ee'; for (let i = 0; i < 320; i += 7) x.fillRect(i, 163 + (i % 3), 3, 1);
  });
  // sidan 108×192 ×10: fönstret med lyktan överst, snöglobben på bänken under
  const sida = duk(108, 192, 10, (x) => {
    natt(x, 108, 192); sno(x, 108, 192, 80);
    ram(x, 4, 5, 100, 88); x.drawImage(A, 108, 32, 100, 88, 4, 5, 100, 88);
    ram(x, 4, 98, 100, 92); x.drawImage(A, 58, 168, 100, 92, 4, 98, 100, 92);
  });
  return { kort, sida };
}, [ra.toString('base64'), gata.toString('base64')]);
fs.writeFileSync(path.join(UT, 'kort.jpg'), Buffer.from(ut.kort, 'base64'));
fs.writeFileSync(path.join(UT, 'sida.jpg'), Buffer.from(ut.sida, 'base64'));
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
