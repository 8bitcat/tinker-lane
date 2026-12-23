// Provar att varje ljud och låt i audio/ går att avkoda (WebAudio) och att spelet spelar upp dem utan fel.
//   node tools/ljudprov.mjs [webkit|chromium]
// WebKit är närmast iPhonens WKWebView. Skriver ut längd och toppnivå per fil; avslutar med 1 vid fel.
import * as pw from 'playwright';
import { startServer } from './serve.mjs';
const MOTOR = process.argv[2] || 'webkit';
const PORT = 9400 + Math.floor(Math.random() * 200);
const srv = await startServer(PORT);
// «chrome» = datorns Google Chrome (har AAC-avkodaren, som Playwrights egen Chromium saknar)
const br = MOTOR === 'chrome' ? await pw.chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }) : await pw[MOTOR].launch();
const pg = await br.newPage();
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/index.html`);
await pg.waitForTimeout(1500);
const res = await pg.evaluate(async () => {
  const { _sound } = await import('./js/sound.js');
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const ut = [];
  for (const [mapp, lista] of [['sfx', _sound.SFX], ['music', _sound.MUSIC]]) for (const n of lista) {
    const p = `audio/${mapp}/${n}.m4a`;
    try {
      const r = await fetch(p); if (!r.ok) { ut.push({ p, fel: 'HTTP ' + r.status }); continue; }
      const b = await ac.decodeAudioData(await r.arrayBuffer());
      let topp = 0; const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 7) topp = Math.max(topp, Math.abs(d[i]));
      ut.push({ p, s: +b.duration.toFixed(2), topp: +topp.toFixed(2) });
    } catch (e) { ut.push({ p, fel: String(e && e.message || e) }); }
  }
  return ut;
});
let dåliga = 0;
for (const r of res) {
  const ok = !r.fel && r.s > 0.03 && r.topp > 0.05;
  if (!ok) dåliga++;
  console.log(`${ok ? '✓' : '✗'} ${r.p.padEnd(28)} ${r.fel || `${r.s} s  topp ${r.topp}`}`);
}
await br.close(); srv.close();
console.log(dåliga || fel.length ? `FEL: ${dåliga} filer, sidfel: ${fel.join(' | ') || 'inga'}` : `inga fel (${res.length} filer, ${MOTOR})`);
process.exit(dåliga || fel.length ? 1 : 0);
