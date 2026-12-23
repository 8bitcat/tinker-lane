// Bilderna till In-App Eventet «Stationen öppnar» (expansionen 1.3, E5): asc/asc-event.mjs bilder station26 app/store/event/station26
// Stationsgatan med loket och de tända fönstren, och en ny stationssak på bänken. Ingen text i bilden (App Store skriver
// händelsens namn själv), samma på alla språk. Ritat av spelet självt i 1× och förstorat med heltal utan utjämning.
//   node tools/event-station.mjs [--rå]   (--rå: sparar också råbilderna i mappen för att välja utsnitt)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
import path from 'node:path';

const RA = process.argv.includes('--rå');
const UT = 'app/store/event/station26';
fs.mkdirSync(UT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [];
const OPEN = 'bageri bokhandel blommor kafe klocktorn musik posten fyren sjobod fisk segel tull varv krog station leksak hatt biograf observatorium'.split(' ');
const pg = await br.newPage({ viewport: { width: 216, height: 384 }, deviceScaleFactor: 1 });
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.addInitScript((open) => {
  localStorage.setItem('tinkerlane.save', JSON.stringify({ v: 1, day: 40, coins: 2412, glue: 4, rare: 5, guide: 99, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1, stamgaffel: 1, guldlim: 1, lodkolv: 1, symaskin: 1 }, repaired: 160, shopIdx: open.length, shopProg: 12, open: Object.fromEntries(open.map((k) => [k, 1])), decor: { krukor: 1, katt: 1, lampa: 1, tagbana: 1, ljuskrona: 1 }, nick: 'Copper Kettle', seen: { guide: 99, special: 1, notis: 1, streak: 1, nytt13: 1, nyttGata: 2, nyttButik: 1 } }));
}, OPEN);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&dag=2027-01-14`);
await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 20000 });
await pg.evaluate(() => { window.__tl.G.modal = null; });
const ev = (f, a) => pg.evaluate(f, a);
// verkstaden: Edvin med stationsuret, saken på bänken
await ev(() => { const t = window.__tl; t.G.go('workshop'); t.S.queue = [{ p: 'edvin', item: 'stationsur', v: 0 }]; t.W.phase = 'idle'; t.W.cust = null; t.W.t = 1; });
await pg.waitForFunction(() => window.__tl.W.phase === 'talk', null, { timeout: 10000 });
await ev(() => window.__tl._w.take());
await ev(() => { const r = window.__tl.repair(); r.idle = 0; r.first = false; });
await pg.waitForTimeout(700);
const bank = await pg.screenshot();
await ev(() => { window.__tl.G.go('lane'); }); await pg.waitForTimeout(800);
// gatan rullas så att stationshuset och loket syns (SKROLL bildpunkter från toppen)
await ev(async (y) => { (await import('/js/ui.js')).scrollTo('lane', y); }, +process.env.SKROLL || 300);
await pg.waitForTimeout(1500);
const gata = await pg.screenshot();
if (RA) { fs.writeFileSync(path.join(UT, 'ra-bank.png'), bank); fs.writeFileSync(path.join(UT, 'ra-gata.png'), gata); }
const C = JSON.parse(process.env.UTSNITT || '{"kort":{"g":[0,22,216,102],"b":[65,160,80,104]},"sida":{"g":[45,35,100,88],"b":[57,168,100,90]}}');
const komp = await br.newPage({ viewport: { width: 400, height: 400 } });
const ut = await komp.evaluate(async ([a, g, C]) => {
  const ladda = (b) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b; });
  const B = await ladda(a), Gt = await ladda(g);
  const duk = (W, H, k, rita) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; rita(x);
    const big = document.createElement('canvas'); big.width = W * k; big.height = H * k; const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false;
    bx.drawImage(c, 0, 0, W * k, H * k); return big.toDataURL('image/jpeg', 0.93).split(',')[1];
  };
  // kvällshimmel med platta band (ingen gradient) och några stjärnor
  const kvall = (x, W, H) => {
    x.fillStyle = '#3a2440'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#48304e'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 3);
    let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < W * H / 260; i++) { x.fillStyle = r() < 0.25 ? '#fff8ec' : '#f6d050'; x.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1); }
  };
  const ram = (x, X, Y, W, H) => { x.fillStyle = '#2a1c1e'; x.fillRect(X - 2, Y - 2, W + 4, H + 4); x.fillStyle = '#7a4a2a'; x.fillRect(X - 1, Y - 1, W + 2, H + 2); };
  const k = C.kort || { g: [0, 40, 216, 140], b: [58, 168, 78, 93] }, s = C.sida || { g: [4, 40, 100, 88], b: [58, 168, 100, 92] };
  // kortet 320×180 ×6: verkstaden med stationsmästaren Edvin och modelljärnvägen till vänster, stationsuret till höger
  // (utsnitten väljs med UTSNITT; femte värdet 'g' tar gatan i stället för verkstaden. Gatans lappar har text, så standard är verkstaden)
  const kort = duk(320, 180, 6, (x) => {
    kvall(x, 320, 180);
    const gh = Math.min(k.g[3], 160), gy = Math.round((180 - gh) / 2);
    ram(x, 8, gy, k.g[2], gh); x.drawImage(k.g[4] === 'g' ? Gt : B, k.g[0], k.g[1], k.g[2], gh, 8, gy, k.g[2], gh);
    const bx = 8 + k.g[2] + 8, bw = Math.min(k.b[2], 312 - bx), bh = Math.min(k.b[3], 160), by = Math.round((180 - bh) / 2);
    ram(x, bx, by, bw, bh); x.drawImage(B, k.b[0], k.b[1], bw, bh, bx, by, bw, bh);
  });
  // sidan 108×192 ×10: gatan överst, bänken under
  const sida = duk(108, 192, 10, (x) => {
    kvall(x, 108, 192);
    ram(x, 4, 5, 100, 88); x.drawImage(s.g[4] === 'g' ? Gt : B, s.g[0], s.g[1], 100, 88, 4, 5, 100, 88);
    ram(x, 4, 98, 100, 90); x.drawImage(B, s.b[0], s.b[1], 100, 90, 4, 98, 100, 90);
  });
  return { kort, sida };
}, [bank.toString('base64'), gata.toString('base64'), C]);
fs.writeFileSync(path.join(UT, 'kort.jpg'), Buffer.from(ut.kort, 'base64'));
fs.writeFileSync(path.join(UT, 'sida.jpg'), Buffer.from(ut.sida, 'base64'));
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
