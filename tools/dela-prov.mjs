// Prov av delningen och «Fler spel» (tornet 15 dec): delningen ska ge https://apps.apple.com/app/id6846817380 med
// kompiskoden i texten, Fler spel ska visa listan från appar.8bitcat.io (utan Tinker Lane) och reservlistan utan nät.
//   node tools/dela-prov.mjs      → shots/dela-fler-spel.png, shots/dela-fler-spel-utan-nat.png
import { chromium } from 'playwright';
import fs from 'fs';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
const fel = [];
const sida = async (utanNat) => {
  const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => fel.push(e.message));
  pg.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy/i.test(m.text())) fel.push(m.text()); });
  const hamtat = [];
  pg.on('request', (r) => { if (r.url().includes('appar.8bitcat.io')) hamtat.push(r.url()); });
  if (utanNat) await pg.route((u) => !u.href.startsWith(`http://127.0.0.1:${PORT}/`), (r) => r.abort('internetdisconnected'));
  await pg.addInitScript(() => { window.__delat = []; navigator.share = async (d) => { window.__delat.push(d); }; });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
  await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 15000 });
  return { pg, hamtat };
};

// 1. delningen
const { pg, hamtat } = await sida(false);
await pg.evaluate(async () => { const m = await import('/js/share.js'); await m.shareInvite('123456'); });
const delat = await pg.evaluate(() => window.__delat);
const d = delat[0] || {};
const delaOk = d.url === 'https://apps.apple.com/app/id6846817380' && /123456/.test(d.text || '') && !/8bitcat\.(io|github)/.test((d.text || '') + d.url);
console.log(`dela: ${JSON.stringify(d)} → ${delaOk ? 'OK' : 'FEL'}`);

// 2. Fler spel med nät
await pg.evaluate(() => { const G = window.__tl.G; G.screen = 'more'; G.show('more'); });
await pg.waitForTimeout(4000);
await pg.screenshot({ path: 'shots/dela-fler-spel.png' });
const nyckel = await pg.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('flerspel8:')).map((k) => JSON.parse(localStorage.getItem(k)).appar));
const lista = nyckel[0] || [];
const narOk = hamtat.length > 0 && lista.length > 0 && !lista.some((a) => a.bundle === 'io.eightbitcat.tinkerlane');
console.log(`fler spel (nät): hämtat ${hamtat[0] || '–'} · ${lista.length} spel: ${lista.map((a) => a.namn).join(', ')} → ${narOk ? 'OK' : 'FEL'}`);

// 3. Fler spel utan nät (ny sida, tom lagring) → reservlistan
const u = await sida(true);
await u.pg.evaluate(() => { const G = window.__tl.G; G.screen = 'more'; G.show('more'); });
await u.pg.waitForTimeout(6500);
await u.pg.screenshot({ path: 'shots/dela-fler-spel-utan-nat.png' });
const reservOk = await u.pg.evaluate(async () => { const m = await import('/js/data.js'); const r = await window.flerspel8.hamta({ app: 'tinkerlane', bundle: 'io.eightbitcat.tinkerlane', reserv: m.MORE.map((g) => ({ id: g.id, namn: g.sv })) }); return r.length === m.MORE.length; });
console.log(`fler spel (utan nät): reservlistan ${reservOk ? 'OK' : 'FEL'}`);

console.log(`sidfel: ${fel.length ? fel.join(' | ') : 'inga'}`);
await br.close(); srv.close?.();
process.exit(delaOk && narOk && reservOk && !fel.length ? 0 : 1);
