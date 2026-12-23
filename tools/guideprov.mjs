// Guideprov: en helt ny spelare går igenom guidens fem steg med riktiga tryck (grundregel 1c) och kollar att
// varje steg visas, att tryck utanför den utpekade knappen inte gör något och att guide_klar skickas.
// Skärmbilder i shots/guide-*.png.   node tools/guideprov.mjs [lang] [port]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const lang = process.argv[2] || 'sv', port = +(process.argv[3] || 9193);
const srv = await startServer(port);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [], h8 = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
await pg.route('**/tinkerlane.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => { try { const d = JSON.parse(r.request().postData() || '{}'); for (const x of d.h || d.handelser || []) h8.push(x); } catch { /* ok */ } r.fulfill({ status: 204, body: '' }); });
await pg.addInitScript(() => { window.__prov = 1; window.__h8 = []; const orig = () => window.stats8; Object.defineProperty(window, '__spy', { value: 1 }); setInterval(() => { const s = orig(); if (s && !s.__spy) { const h = s.h.bind(s); s.h = (n) => { window.__h8.push(n); return h(n); }; s.__spy = 1; } }, 20); });
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch&fart=2`);
await pg.waitForTimeout(900);
const k = await pg.evaluate(() => window.__tl.V.S / devicePixelRatio);
const tap = async (r) => { await pg.mouse.click((r.x + r.w / 2) * k, (r.y + r.h / 2) * k); await pg.waitForTimeout(250); };
const st = () => pg.evaluate(() => { const t = window.__tl; return { phase: t.W.phase, modal: t.G.modal, btn: t.W.btn, guide: t.S.seen.guide | 0, rep: t.S.repaired, screen: t.G.screen, V: { W: t.V.W, H: t.V.H, cx: t.V.cx, cw: t.V.cw, top: t.V.top, bot: t.V.bot } }; });
const vanta = async (f, ms = 15000) => { const t0 = Date.now(); for (;;) { const s = await st(); if (f(s)) return s; if (Date.now() - t0 > ms) throw new Error('väntade för länge: ' + JSON.stringify(s)); await pg.waitForTimeout(120); } };
const ok = [], shot = (n) => pg.screenshot({ path: `shots/guide-${n}.png` });
const koll = (v, t) => { ok.push((v ? '✓ ' : '✗ ') + t); if (!v) fel.push('FEL: ' + t); };

// steg 1: Ta emot
let s = await vanta((q) => q.phase === 'talk' && q.btn);
await pg.waitForTimeout(400); await shot('1-ta-emot');
koll(s.guide === 0, 'steg 1 visas (räknaren 0)');
await pg.mouse.click(10 * k, (s.V.top + 60) * k); await pg.waitForTimeout(300);   // tryck utanför: ska inte göra något
koll((await st()).phase === 'talk', 'tryck utanför knappen gör inget');
await tap(s.btn);
s = await vanta((q) => q.phase === 'fix');
await pg.waitForTimeout(800); await shot('2-laga');
koll(s.guide === 1, 'steg 2 visas när lagningen börjar');
// laga: hoppa över stegen (handgreppen provas i stegprov.mjs)
for (let i = 0; i < 12 && (await st()).phase === 'fix'; i++) { await pg.evaluate(() => window.__tl.skip()); await pg.waitForTimeout(250); }
s = await vanta((q) => q.phase === 'done' && q.btn);
await pg.waitForTimeout(900); await shot('3-lamna-tillbaka');
koll(s.guide === 2, 'steg 3 visas (Lämna tillbaka)');
await tap((await st()).btn);
// rutor efter betalningen (belöning) stängs
for (let i = 0; i < 6; i++) { const q = await st(); if (!q.modal) break; await pg.evaluate(() => window.__tl.G.close()); await pg.waitForTimeout(200); }
s = await vanta((q) => q.guide === 3 && q.phase === 'idle');
await pg.waitForTimeout(1200); await shot('4-gatan');
koll((await st()).phase === 'idle', 'nästa kund väntar medan steg 4 visas');
const tw = s.V.cw / 4, laneTab = { x: s.V.cx + tw + 2, y: s.V.H - s.V.bot - 29, w: tw - 4, h: 26 };
await tap({ x: s.V.cx + 3 * tw + 2, y: laneTab.y, w: tw - 4, h: 26 });   // Mer: ska inte gå
koll((await st()).screen === 'workshop', 'fliken Mer går inte att trycka på under steg 4');
await tap(laneTab);
s = await vanta((q) => q.screen === 'lane');
koll(s.guide === 4, 'Gatan öppnad → steg 5');
await pg.waitForTimeout(3600); await shot('5-gava');
const gift = { x: s.V.cx + s.V.cw - 26, y: s.V.top + 2, w: 20, h: 20 };
await tap(gift);
s = await st();
koll(s.modal === 'gift', 'gåvan öppnas');
koll(s.guide === 99, 'guiden är klar (99)');
await shot('6-klar');
const hh = await pg.evaluate(() => window.__h8);
koll(hh.includes('guide_klar'), 'guide_klar skickas');
console.log(ok.join('\n'));
console.log('händelser:', hh.join(' '));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close?.();
process.exit(fel.length ? 1 : 0);
