// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
// Bilderna (1.2, rapporten p5): en rubrik i spelets färger över en riktig spelbild.
//   1 skruva upp väckarklockan «Laga med fingrarna», 2 en bybo berättar, 3 gatan, 4 guldfog i tekoppen,
//   5 lagad radio, 6 den inredda verkstaden. Datumet är före Vinterveckan, så att bilderna håller hela året.
const RUBRIK = {
  en: ['Mend with your fingers', 'Every thing has a story', 'Light up the whole lane', 'Gold seams for broken china', 'Hear it play again', 'Make the workshop yours'],
  sv: ['Laga med fingrarna', 'Varje sak har en berättelse', 'Tänd hela gatan', 'Guldfogar i trasigt porslin', 'Hör den spela igen', 'Gör verkstaden till din'],
  da: ['Reparér med fingrene', 'Alle ting har en historie', 'Tænd lys i hele gaden', 'Guldfuger i knust porcelæn', 'Hør den spille igen', 'Gør værkstedet til dit'],
  de: ['Reparieren mit den Fingern', 'Jedes Ding hat eine Geschichte', 'Erwecke die ganze Gasse', 'Goldnähte für Porzellan', 'Hör sie wieder spielen', 'Deine eigene Werkstatt'],
  es: ['Repara con los dedos', 'Cada cosa tiene su historia', 'Ilumina toda la calle', 'Vetas de oro en la porcelana', 'Escúchala sonar otra vez', 'Haz tuyo el taller'],
  fi: ['Korjaa sormillasi', 'Jokaisella esineellä on tarina', 'Valaise koko katu', 'Kultasaumat posliiniin', 'Kuule se taas soivan', 'Tee pajasta omasi'],
  fr: ['Répare du bout des doigts', 'Chaque objet a son histoire', 'Rallume toute la ruelle', 'Des joints d’or sur la porcelaine', 'Écoute-la rejouer', 'Un atelier à ton image'],
  it: ['Ripara con le dita', 'Ogni oggetto ha una storia', 'Illumina tutta la via', 'Venature d’oro sulla porcellana', 'Riascoltala suonare', 'Fai tuo il laboratorio'],
  nb: ['Reparer med fingrene', 'Alle ting har en historie', 'Tenn lys i hele gaten', 'Gullfuger i knust porselen', 'Hør den spille igjen', 'Gjør verkstedet til ditt'],
  nl: ['Repareer met je vingers', 'Elk ding heeft een verhaal', 'Verlicht de hele steeg', 'Gouden naden in porselein', 'Hoor het weer spelen', 'Maak de werkplaats van jou'],
  pl: ['Naprawiaj palcami', 'Każda rzecz ma historię', 'Rozświetl całą uliczkę', 'Złote spoiny w porcelanie', 'Usłysz, jak znów gra', 'Urządź swój warsztat'],
  pt: ['Conserte com os dedos', 'Cada coisa tem uma história', 'Ilumine a rua inteira', 'Emendas de ouro na porcelana', 'Ouça tocar de novo', 'Deixe a oficina do seu jeito'],
  cs: ['Opravuj prsty', 'Každá věc má svůj příběh', 'Rozsviť celou uličku', 'Zlaté spoje v porcelánu', 'Slyš ho znovu hrát', 'Zařiď si dílnu po svém'],
  tr: ['Parmaklarınla tamir et', 'Her eşyanın bir hikâyesi var', 'Bütün sokağı aydınlat', 'Kırık porselene altın', 'Yeniden çaldığını duy', 'Atölyeni kendin döşe'],
  id: ['Perbaiki dengan jarimu', 'Setiap benda punya cerita', 'Terangi seluruh gang', 'Sambungan emas di porselen', 'Dengar ia berbunyi lagi', 'Jadikan bengkel milikmu'],
};
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 21000 + Math.floor(Math.random() * 9000);
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad']   // bara 6,9 tum och iPad (Apple skalar ner resten);
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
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
    localStorage.setItem('tinkerlane.save', JSON.stringify({ v: 1, day: 9, coins: 412, glue: 2, rare: 2, tools: { mejsel: 1, tang: 1, olja: 1, duk: 1, hammare: 1, stamgaffel: 1, guldlim: 1 }, repaired: 27, shopIdx: 3, shopProg: 6, open: { bageri: 1, bokhandel: 1, blommor: 1 }, visits: { elsa: 2, otto: 2, holm: 2, berg: 2, lina: 1, maja: 1 }, cards, queue: [], served: 1, waiting: [], special: idag, gift: { i: 3, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' }, days: [idag], sessions: 7, lastSeen: Date.now(), nick: 'Brassy Wren', seen: { guide: 99, nytt13: 1, nyttGata: 2, nyttButik: 1 }, offer: 1, lit: 27 }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&dag=2026-11-20${enh.startsWith('iphone') || IAP ? '&notch' : ''}${IAP ? '&testkop=1' : ''}`);
  await pg.waitForFunction(() => window.__tl?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(600);
  const ev = (f, a) => pg.evaluate(f, a);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => { const t = window.__tl; t.G.modal = null; t.G.go('shop', { mark: 'stationspaket' }); });   // 1.3: köpdelen med de nya köpen (testkop visar dem utan pris från App Store)
    await pg.waitForTimeout(1800); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  // rubriken: en ny sida i samma storlek med texten överst och spelbilden under (platta färger, ingen gradient)
  const komp = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  const bild = async (vanta = 400) => {
    await pg.waitForTimeout(vanta);
    const raw = await pg.screenshot();
    const txt = RUBRIK[lang][n], W0 = E.vp[0], H0 = E.vp[1], band = Math.round(H0 * 0.17), ih = H0 - band - Math.round(H0 * 0.03), iw = Math.round(ih * W0 / H0);
    await komp.setContent(`<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600&display=block" rel="stylesheet">
      <style>html,body{margin:0;font-variant-ligatures:none;font-feature-settings:'liga' 0,'clig' 0;width:${W0}px;height:${H0}px;background:#56321e;overflow:hidden}
      .b{height:${band}px;display:flex;align-items:center;justify-content:center;padding:0 ${Math.round(W0 * 0.06)}px;text-align:center;font:600 ${Math.round(W0 * (enh === 'ipad' ? 0.062 : 0.088))}px/1.08 'Pixelify Sans',monospace;color:#fff8ec;text-shadow:0 3px 0 #2a1c1e}
      .b span{color:#f6d050}
      img{display:block;margin:0 auto;width:${iw}px;height:${ih}px;border:4px solid #2a1c1e;border-radius:${Math.round(W0 * 0.05)}px;image-rendering:auto;box-sizing:border-box}</style></head>
      <body><div class="b"><div>${txt.replace(/fi/g, 'f&#8204;i').replace(/^(\S+)/, '<span>$1</span>')}</div></div><img src="data:image/png;base64,${raw.toString('base64')}"></body></html>`);
    await komp.evaluate(() => document.fonts.ready);
    await komp.waitForTimeout(150);
    await komp.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) });
  };
  // en kund till disken med en viss sak; väntar tills hon berättar
  const kund = async (p, item, v) => {
    await ev(([p, item, v]) => { const t = window.__tl; t.G.modal = null; t.G.go('workshop'); t.S.served = 1; t.S.queue = [{ p, item, v }, { p: 'lina', item: 'tag', v: 0 }, { p: 'maja', item: 'kompass', v: 0, special: true }]; t.W.phase = 'idle'; t.W.cust = null; t.W.t = 1; }, [p, item, v]);
    await pg.waitForFunction(() => window.__tl.W.phase === 'talk', null, { timeout: 10000 });
  };
  const handgrepp = (n) => ev((n) => { for (let i = 0; i < n; i++) window.__tl.skip(); const r = window.__tl.repair(); r.idle = 0; }, n);

  // 1. väckarklockan på bänken: två skruvar ute, handen visar den tredje
  await kund('otto', 'klocka', 2);
  await ev(() => window.__tl._w.take());
  await ev(() => { const s = window.__tl.stepNow(); s.screws[0].out = true; s.screws[1].out = true; window.__tl.repair().idle = 5; });
  await bild(700);
  // 2. Mormor Elsa berättar om speldosan (saken ligger på bänken)
  await kund('elsa', 'speldosa', 2);
  await bild(2600);
  // 3. gatan med tre öppna butiker
  await ev(() => { const t = window.__tl; t.W.phase = 'idle'; t.W.cust = null; t.G.go('lane'); });
  await bild(1200);
  // 4. guldfog i Fru Holms tekopp, halvvägs längs sprickan
  await kund('holm', 'tekopp', 2);
  await ev(() => window.__tl._w.take());
  await handgrepp(1);
  await ev(() => { const s = window.__tl.stepNow(); if (s?.dots) s.k = Math.floor(s.dots.length * 0.55); window.__tl.repair().idle = 0; });
  await bild(500);
  // 5. den lagade radion spelar igen
  await kund('berg', 'radio', 2);
  await ev(() => { window.__tl.S.tools.lodkolv = 1; window.__tl._w.take(); });
  await handgrepp(10);
  await bild(1400);
  // 6. den inredda verkstaden: tapet, lampa, katt, väggur, krukväxter och namnskylt
  await ev(() => { const t = window.__tl; t.G.modal = null; t.S.decor = { tapet_gron: 1, tapet: 'tapet_gron', krukor: 1, katt: 1, lampa: 1, skylt: 1, vaggur: 1 }; t.S.nick = 'Copper Kettle'; });
  await kund('lina', 'fiol', 1);
  await bild(2600);
  await komp.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
