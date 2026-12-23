// Bilder av alla skärmar och rutor, för att jämföra grafiken med Drömgården-stilen (grafikstilar/dromgarden/bilder).
//   node tools/stilbilder.mjs [lang]   → shots/stil-<namn>.png
import { chromium } from 'playwright';
import fs from 'fs';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
fs.mkdirSync('shots', { recursive: true });
await pg.route((u) => !u.href.startsWith(`http://127.0.0.1:${PORT}/`), (r) => r.abort('internetdisconnected'));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch`);
await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 15000 });
// lite framsteg så att gatan och butiken har något att visa
await pg.evaluate(() => { const { S } = window.__tl; S.coins = 640; S.repaired = 9; S.seen = { ...S.seen, guide: 9 }; window.__tl.persist(); });
const bild = async (namn, f, arg) => { await pg.evaluate(f, arg); await pg.waitForTimeout(900); await pg.screenshot({ path: `shots/stil-${namn}.png` }); };
await bild('verkstad', () => { const G = window.__tl.G; G.go('workshop'); });
await bild('gatan', () => { const G = window.__tl.G; G.go('lane'); });
await bild('butik', () => { const G = window.__tl.G; G.go('shop'); });
await bild('mer', () => { const G = window.__tl.G; G.go('more'); });
for (const m of ['gift', 'dayend', 'friends', 'cards', 'guide', 'offer', 'notis']) await bild('ruta-' + m, (k) => { const G = window.__tl.G; G.go('workshop'); G.modal = null; G.show(k, k === 'dayend' ? { coins: 120, fixed: 3 } : null); }, m);
console.log(`sidfel: ${fel.length ? fel.join(' | ') : 'inga'}`);
await br.close(); srv.close?.();
