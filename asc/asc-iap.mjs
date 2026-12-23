try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Tinker Lanes köp i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// quillmoor-cases/app/tools/asc-iap.mjs 2026-12-13 (via Pebblepond), köpen ändrade för Tinker Lane 2026-12-14. Priser i SEK med Sverige som basland (Apple räknar om övriga länder):
// exakt kronpriset i KONCEPT.md (eller närmaste svenska nivå). Alla länder utom Kina.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut. Verktyget skickar aldrig in något
// (köpen följer med 1.0 i samma reviewSubmission: node asc/asc-app.mjs skicka).
//   node asc/asc-iap.mjs lista            vad som finns: produkter, språk, pris, länder, bild
//   node asc/asc-iap.mjs allt             skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node asc/asc-iap.mjs bild <fil> [del av produkt-id]   byt/lägg granskningsbild (JPEG 1242×2208)
//   node asc/asc-iap.mjs not "<text>"     Review Notes på alla köp (ersätter)
//   node asc/asc-iap.mjs versioner        köpens versioner och läge
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url)), STORE = path.join(HAR, '..', 'app', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846817380';   // Tinker Lane
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILD = path.join(STORE, 'iap', 'granskning.jpg');   // butiken i spelet, iPhone 1242×2208 (spelsessionen tar den)
const REVIEW = 'The shop opens with the SHOP button in the tab bar at the bottom of the workshop screen. Starter Pack (non-consumable): 500 coins, 3 tubes of gold glue and a rare spare part; always in the shop, and offered once as a box on the counter after the end of the third day (valid 72 hours). Extra Workbench (non-consumable): a second bench so two things can be repaired side by side – two more customers every day, and the second bench does the final polish. The Toolbox (non-consumable): the soldering iron and the sewing machine right away, so radios and teddy bears can be repaired days earlier. Purchases are never offered in the middle of a repair, and the whole lane can be restored without paying. Restore purchases is in the shop and in the settings. New in 1.3, in the same shop under Workshop extras: Five Tubes of Gold Glue (consumable, 5 gold glue), The Station Pack (non-consumable: 1,000 coins, 3 rare spare parts and a model railway for the workshop), Luxury Decor (non-consumable: velvet wallpaper, an aquarium and a globe lamp, only in this pack) and Everything (non-consumable: the Toolbox and Extra Workbench effects, all decor, 3,000 coins, 6 rare parts and 10 gold glue).';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// 429 (för många anrop): vänta och försök igen
let senast = 0;   // högst ett anrop per 3 s, och tornets gemensamma paus (D:/GamesProjects/_lock/asc-paus.json)
async function call(method, p, body) {
  for (let n = 0; ; n++) {
    for (;;) { let till = 0; try { till = JSON.parse(fs.readFileSync('D:/GamesProjects/_lock/asc-paus.json', 'utf8')).till || 0; } catch { /* ingen paus */ } if (Date.now() >= till) break; await new Promise((res) => setTimeout(res, Math.min(till - Date.now() + 1000, 60000))); }
    const vanta = senast + 3000 - Date.now(); if (vanta > 0) await new Promise((res) => setTimeout(res, vanta));
    senast = Date.now();
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });

// ---------- köpen (1.0, betalplanen i KONCEPT.md). Namn ≤ 30, beskrivning ≤ 45 tecken. kr = målpris i Sverige. ----------
const PFX = 'io.eightbitcat.tinkerlane.';
const PRODUKTER = [
  { sku: PFX + 'startpaket', typ: 'NON_CONSUMABLE', kr: 22, loc: {
    'en-US': ['Starter Pack', '500 coins, 3 gold glue, rare spare part'], sv: ['Startpaket', '500 mynt, 3 tuber guldlim, sällsynt reservdel'] } },
  { sku: PFX + 'arbetsbank', typ: 'NON_CONSUMABLE', kr: 29, loc: {
    'en-US': ['Extra Workbench', 'Repair two things side by side'], sv: ['Extra arbetsbänk', 'Laga två saker samtidigt, fler kunder'] } },
  { sku: PFX + 'verktygslada', typ: 'NON_CONSUMABLE', kr: 49, loc: {
    'en-US': ['The Toolbox', 'Soldering iron and sewing machine now'], sv: ['Verktygslådan', 'Lödkolv och symaskin direkt'] } },
  // 1.3 (expansionen Stationen, E4): fyra nya köp, priser som spelets butik visar. De gamla köpens priser ändras aldrig.
  { sku: PFX + 'guldlim5', typ: 'CONSUMABLE', kr: 10, loc: {
    'en-US': ['Five Tubes of Gold Glue', 'Five tubes for mending broken china'], sv: ['Fem tuber guldlim', 'Fem tuber till trasigt porslin'],
    da: ['Fem tuber guldlim', 'Fem tuber til knust porcelæn'], 'de-DE': ['Fünf Tuben Goldleim', 'Fünf Tuben für zerbrochenes Porzellan'],
    'es-ES': ['Cinco tubos de cola de oro', 'Cinco tubos para porcelana rota'], fi: ['Viisi tuubia kultaliimaa', 'Viisi tuubia rikkinäiseen posliiniin'],
    'fr-FR': ['Cinq tubes de colle d’or', 'Cinq tubes pour la porcelaine cassée'], it: ['Cinque tubetti di colla d’oro', 'Cinque tubetti per la porcellana rotta'],
    no: ['Fem tuber gullim', 'Fem tuber til knust porselen'], 'nl-NL': ['Vijf tubes goudlijm', 'Vijf tubes voor gebroken porselein'],
    pl: ['Pięć tubek złotego kleju', 'Pięć tubek do potłuczonej porcelany'], 'pt-BR': ['Cinco tubos de cola dourada', 'Cinco tubos para porcelana quebrada'],
    cs: ['Pět tub zlatého lepidla', 'Pět tub na rozbitý porcelán'], tr: ['Beş tüp altın yapıştırıcı', 'Kırık porselen için beş tüp'],
    id: ['Lima tabung lem emas', 'Lima tabung untuk porselen pecah'] } },
  { sku: PFX + 'stationspaket', typ: 'NON_CONSUMABLE', kr: 39, loc: {
    'en-US': ['The Station Pack', '1,000 coins, 3 rare parts, model railway'], sv: ['Stationspaketet', '1 000 mynt, 3 reservdelar, modelljärnväg'],
    da: ['Stationspakken', '1.000 mønter, 3 reservedele, modeltog'], 'de-DE': ['Bahnhofspaket', '1.000 Münzen, 3 Ersatzteile, Modellbahn'],
    'es-ES': ['Paquete de la estación', '1000 monedas, 3 piezas raras, tren modelo'], fi: ['Asemapaketti', '1 000 kolikkoa, 3 varaosaa, pienoisrata'],
    'fr-FR': ['Pack de la gare', '1 000 pièces, 3 pièces rares, petit train'], it: ['Pacchetto Stazione', '1.000 monete, 3 ricambi, trenino'],
    no: ['Stasjonspakken', '1 000 mynter, 3 reservedeler, modelltog'], 'nl-NL': ['Stationspakket', '1.000 munten, 3 onderdelen, modeltrein'],
    pl: ['Pakiet Dworcowy', '1000 monet, 3 rzadkie części, kolejka'], 'pt-BR': ['Pacote da Estação', '1.000 moedas, 3 peças raras, trenzinho'],
    cs: ['Nádražní balíček', '1 000 mincí, 3 vzácné díly, vláček'], tr: ['İstasyon Paketi', '1.000 jeton, 3 nadir parça, model tren'],
    id: ['Paket Stasiun', '1.000 koin, 3 suku cadang langka, kereta mini'] } },
  { sku: PFX + 'lyxinredning', typ: 'NON_CONSUMABLE', kr: 29, loc: {
    'en-US': ['Luxury Decor', 'Velvet wallpaper, aquarium, globe lamp'], sv: ['Lyxinredningen', 'Sammetstapet, akvarium och globlampa'],
    da: ['Luksusindretning', 'Fløjlstapet, akvarium og globuslampe'], 'de-DE': ['Luxus-Deko', 'Samttapete, Aquarium und Globuslampe'],
    'es-ES': ['Decoración de lujo', 'Papel de terciopelo, acuario y lámpara'], fi: ['Luksussisustus', 'Samettitapetti, akvaario ja karttapallo'],
    'fr-FR': ['Déco de luxe', 'Papier velours, aquarium, lampe globe'], it: ['Arredo di lusso', 'Carta da parati, acquario e lampada'],
    no: ['Luksusinnredning', 'Fløyelstapet, akvarium og globuslampe'], 'nl-NL': ['Luxe inrichting', 'Fluweelbehang, aquarium en globelamp'],
    pl: ['Luksusowy wystrój', 'Aksamitna tapeta, akwarium i lampa'], 'pt-BR': ['Decoração de luxo', 'Papel de veludo, aquário e luminária'],
    cs: ['Luxusní výzdoba', 'Sametová tapeta, akvárium a lampa'], tr: ['Lüks Dekor', 'Kadife duvar kâğıdı, akvaryum, lamba'],
    id: ['Dekorasi Mewah', 'Wallpaper beludru, akuarium, lampu'] } },
  { sku: PFX + 'allt', typ: 'NON_CONSUMABLE', kr: 249, loc: {
    'en-US': ['Everything', 'All extras, decor, coins, parts and glue'], sv: ['Allt', 'Alla extra, inredning, mynt, delar och lim'],
    da: ['Det hele', 'Alt ekstra, pynt, mønter, dele og lim'], 'de-DE': ['Alles', 'Alle Extras, Deko, Münzen, Teile, Leim'],
    'es-ES': ['Todo', 'Extras, decoración, monedas, piezas y cola'], fi: ['Kaikki', 'Kaikki lisät, sisustus, kolikot ja liima'],
    'fr-FR': ['Tout', 'Extras, déco, pièces, rechanges et colle'], it: ['Tutto', 'Extra, arredi, monete, ricambi e colla'],
    no: ['Alt', 'Alle ekstra, pynt, mynter, deler og lim'], 'nl-NL': ['Alles', 'Alle extra’s, decor, munten, onderdelen'],
    pl: ['Wszystko', 'Dodatki, wystrój, monety, części i klej'], 'pt-BR': ['Tudo', 'Extras, decoração, moedas, peças e cola'],
    cs: ['Všechno', 'Doplňky, výzdoba, mince, díly a lepidlo'], tr: ['Her Şey', 'Tüm ekstralar, dekor, jeton ve parçalar'],
    id: ['Semuanya', 'Semua ekstra, dekorasi, koin, dan lem'] } },
];
for (const P of PRODUKTER) {
  P.namn = P.loc['en-US'][0];   // referensnamnet i App Store Connect
  for (const [l, [n, d]] of Object.entries(P.loc)) if (!n || !d || n.length > 30 || d.length > 45) throw new Error(`fel längd (${P.sku} ${l}): "${n}" ${n?.length}/30, "${d}" ${d?.length}/45`);
}
// Tinker Lane (2026-12-14): Sverige är basland och kronpriset sätts exakt. Med USA som basland blir de svenska priserna
// bara 19/29/39/49 kr, och konceptets 22 kr finns inte där. Övriga länder räknas om av Apple; USD-priset visas för loggen.
async function prispunkt(id, kr) {
  const swe = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=SWE&limit=200`);
  let bast = null;
  for (const p of swe) { const d = Math.abs(+p.attributes.customerPrice - kr); if (!bast || d < bast.d) bast = { p, d, sek: +p.attributes.customerPrice }; }
  if (!bast) throw new Error(`hittar ingen svensk prisnivå nära ${kr} kr`);
  const eq = await call('GET', `/v1/inAppPurchasePricePoints/${bast.p.id}/equalizations?filter[territory]=USA&limit=5`);
  bast.usd = +(eq.data?.[0]?.attributes?.customerPrice ?? NaN);
  return bast;
}

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till ett köp och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga köp än)');
}
if (cmd === 'versioner') {
  for (const iap of await befintliga()) {
    const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]);
    console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state).join(' | '));
  }
}
if (cmd === 'bild') {
  const fil = process.argv[3], filt = process.argv[4] || '';
  if (!fil || !fs.existsSync(fil)) throw new Error('ange bilden: node asc/asc-iap.mjs bild <fil.jpg> [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
if (cmd === 'not') {
  const text = process.argv[3];
  if (!text) throw new Error('ange texten: node asc/asc-iap.mjs not "…"');
  for (const iap of await befintliga()) {
    await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: text } } });
    console.log(`✓ Review Notes: ${iap.attributes.productId}`);
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se APPSTORE-AUTOMATION.md)
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const attributes = { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, ...(REVIEW ? { reviewNote: REVIEW } : {}) };
      iap = (await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      console.log(`+ skapad: ${P.sku} (${iap.id}, ${P.typ})`);
    } else console.log(`✓ finns: ${P.sku} (${iap.id})`);
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [locale, [name, description]] of Object.entries(P.loc)) {
      const fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name} – ${description}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: Sverige som basland, exakt kronpris
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const { p: pt, sek, usd } = await prispunkt(id, P.kr);
      P.usd = usd; P.sek = sek; console.log(`  pris: ${sek} kr i Sverige (mål ${P.kr} kr) = $${usd} i USA`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'SWE' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris ${P.sek} kr (basland Sverige)`);
    }
    // alla länder utom Kina, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder (inte Kina)`); }
    // granskningsbilden, när den finns
    if (fs.existsSync(BILD)) {
      const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
      if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, BILD));
    }
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
  if (!fs.existsSync(BILD)) console.log(`(ingen granskningsbild än: lägg ${path.relative(process.cwd(), BILD)} och kör allt igen, eller bild <fil>)`);
}
