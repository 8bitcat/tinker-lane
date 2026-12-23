// Prestationsbilderna för Game Center (1024×1024 PNG utan alfa), ritade med spelets egen kod i Drömgården-stilen:
// en sak, en husfasad eller en ikon från spelet i en mässingsring mot den regnblå gatan. Logisk bild 128×128 som
// förstoras ×8 utan utjämning (heltal, inga blandade pixelstorlekar). Ingen text, så samma bild passar alla språk.
//   node tools/gc-bilder.mjs [port]     → app/store/gamecenter/<id>.png  (+ shots/gc-ark.png med alla)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const port = +(process.argv[2] || 27997);
const srv = await startServer(port);
const UT = 'app/store/gamecenter';
fs.mkdirSync(UT, { recursive: true });
const BILDER = {
  first_fix: { item: 'klocka' }, fix_25: { item: 'fickur' }, fix_100: { item: 'radio' }, fix_250: { item: 'grammofon' },
  bakery: { shop: 'bageri' }, lighthouse: { shop: 'fyren' }, harbour_all: { shop: 'krog' }, station: { shop: 'station' }, station_all: { shop: 'hotell' },
  stars_10: { stars: 3 }, coll_1: { trophies: ['pokal_gatan'] }, coll_all: { trophies: ['pokal_gatan', 'pokal_vind', 'pokal_hamnen', 'pokal_stationen'] },
  streak_7: { icon: 'flame' }, decor_5: { item: 'spelur' },
};
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 400, height: 800 } });
await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${port}/?lang=en&dag=2026-11-20`);
await pg.waitForFunction(() => window.__tl?.ready);
const ut = await pg.evaluate(async (BILDER) => {
  const { PAL, rect, disc, icon } = await import('/js/gfx.js');
  const { ITEMS } = await import('/js/items.js');
  const { facade } = await import('/js/screens.js');
  const { trophyIcon, pstar } = await import('/js/workshop.js'), { ring, poly, ramp5 } = await import('/js/rita.js'), { selout, ellipse } = await import('/js/gfx.js');
  const { SHOPS } = await import('/js/data.js');
  const res = {};
  for (const [id, d] of Object.entries(BILDER)) {
    const c0 = document.createElement('canvas'); c0.width = c0.height = 128;
    const c = c0.getContext('2d'); c.imageSmoothingEnabled = false;
    // bakgrund: trä, mässingsring med mörk kant, regnblå gata med tända fönster inuti
    const W0 = ramp5('#8a5232'); rect(c, 0, 0, 128, 128, W0[2]);
    for (let y = 0; y < 128; y += 16) { rect(c, 0, y, 128, 1, W0[4]); rect(c, 0, y + 1, 128, 1, W0[1]); rect(c, (y * 5) % 97 + 9, y + 7, 14, 1, W0[3]); }
    ellipse(c, 64, 66, 62, 62, 'rgba(30,16,14,0.35)');
    // kvällsgatan inuti ringen: himmel, hustak med tända fönster, gräs och kullersten
    c.save(); c.beginPath(); c.arc(64, 64, 55, 0, 7); c.clip();
    ['#22365a', '#2c426a', '#38507a', '#4a6088'].forEach((f, i) => rect(c, 0, i * 22, 128, 100, f));
    for (let x = 4, i = 0; x < 128; x += 19, i++) { const h = 22 + (i * 7) % 13; rect(c, x, 98 - h, 18, h, '#2a3f64'); for (let j = 0; j < 9; j++) rect(c, x + j, 97 - h - j, 18 - j * 2, 1, '#2a3f64'); rect(c, x + 5, 103 - h, 3, 4, PAL.lamp1); }
    rect(c, 0, 94, 128, 8, '#4a7858'); rect(c, 0, 94, 128, 1, '#6a9a70'); rect(c, 0, 101, 128, 27, '#53627a'); for (let y = 102, r = 0; y < 124; y += 5, r++) for (let x = (r % 2) * 5; x < 128; x += 10) { rect(c, x, y, 9, 4, '#6c7c90'); rect(c, x + 1, y, 7, 1, '#8494a6'); }
    c.restore(); ring(c, 64, 64, 61, 55, '#e2b04c');
    if (d.item) {
      const it = ITEMS[d.item], k = document.createElement('canvas'); k.width = k.height = 96;
      const g = k.getContext('2d'); g.imageSmoothingEnabled = false;
      it.body(g, { fixed: true }, 0, 0, 1.2); if (it.cover) it.cover(g, { fixed: true }, 0, 0, 1.2); if (it.needle) it.needle(g, {}, 0, 0, -Math.PI / 2);
      selout(k); ellipse(c, 64, 107, 34, 4, 'rgba(20,24,40,0.4)'); c.drawImage(k, 16, 16);
    } else if (d.shop) {
      const sh = SHOPS.find((s) => s.id === d.shop);
      facade(c, sh, 16, 30, 96, 70, 'open', 1);
    } else if (d.stars) {
      for (let i = 0; i < 3; i++) { const s = document.createElement('canvas'); s.width = s.height = 16; const g = s.getContext('2d'); g.imageSmoothingEnabled = false; pstar(g, 1, 1, true); c.drawImage(s, 0, 0, 16, 16, 18 + i * 32, i === 1 ? 40 : 52, 32, 32); }
    } else if (d.trophies) {
      const s = document.createElement('canvas'); s.width = s.height = 32; const g = s.getContext('2d'); g.imageSmoothingEnabled = false;
      const n = d.trophies.length, sc = n === 1 ? 4 : 2;
      d.trophies.forEach((t, i) => { g.clearRect(0, 0, 32, 32); trophyIcon(g, t, 16, 16); const w = 32 * sc; const x = n === 1 ? 64 - w / 2 : 64 - w / 2 - 24 + (i % 2) * 48; const y = n === 1 ? 64 - w / 2 + 4 : 64 - w / 2 - 22 + Math.floor(i / 2) * 46; c.drawImage(s, 0, 0, 32, 32, x, y, w, w); });
    } else if (d.icon) {
      const s = document.createElement('canvas'); s.width = s.height = 22; const g = s.getContext('2d'); g.imageSmoothingEnabled = false;
      icon(g, d.icon, 3, 3); c.drawImage(s, 0, 0, 22, 22, 20, 18, 88, 88);
    }
    const big = document.createElement('canvas'); big.width = big.height = 1024;
    const bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.fillStyle = PAL.wood3; bg.fillRect(0, 0, 1024, 1024);
    bg.drawImage(c0, 0, 0, 1024, 1024);
    res[id] = big.toDataURL('image/png');
  }
  return res;
}, BILDER);
for (const [id, url] of Object.entries(ut)) fs.writeFileSync(`${UT}/${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
console.log(Object.keys(ut).length, 'bilder i', UT);
await b.close(); srv.close();
