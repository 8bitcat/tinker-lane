try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelser i App Store (In-App Events) för Tinker Lane via API (kopierad från lanternfolk-fantasy-rpg 2026-12-19, rapportens p6).
// Händelsen hör till Vinterveckan i spelet (js/state.js isWinter 15 dec–7 jan: vinterkunder, snöglober och julgransfötter,
// fem lagade vintersaker ger vinterlyktan). Nyckeln (94H7H2CY53) läses bara för att signera anropen – skrivs aldrig ut.
// Högst ett anrop per 3 s, 60 s paus vid 429 och tornets gemensamma paus (D:/GamesProjects/_lock/asc-paus.json).
//   node asc/asc-event.mjs lage                  händelserna och deras läge
//   node asc/asc-event.mjs skapa [id]            skapa/uppdatera händelsen, texterna och tiderna
//   node asc/asc-event.mjs bilder <id> <mapp>    kort.jpg (1920×1080) och sida.jpg (1080×1920), gjorda med tools/event-bilder.mjs
//   node asc/asc-event.mjs skicka <id>           skicka händelsen till App Review
// Djuplänken tinkerlane://vinter öppnar bara appen (js/main.js tar bara emot /v/<kod>).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846817380';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
let senast = 0;
async function call(method, p, body, forsok = 0) {
  for (;;) {   // tornets gemensamma paus
    let till = 0; try { till = JSON.parse(fs.readFileSync('D:/GamesProjects/_lock/asc-paus.json', 'utf8')).till || 0; } catch { /* ingen paus */ }
    if (Date.now() >= till) break;
    await new Promise((res) => setTimeout(res, Math.min(till - Date.now() + 1000, 60000)));
  }
  const vanta = senast + 3000 - Date.now(); if (vanta > 0) await new Promise((res) => setTimeout(res, vanta));
  senast = Date.now();
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 429 && forsok < 20) { console.log('ASC 429 – väntar 60 s'); await new Promise((res) => setTimeout(res, 60000)); return call(method, p, body, forsok + 1); }
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// appens språk i App Store Connect
const LOC = { sv: 'sv', en: 'en-US', da: 'da', de: 'de-DE', es: 'es-ES', fi: 'fi', fr: 'fr-FR', it: 'it', nb: 'no', nl: 'nl-NL', pl: 'pl', pt: 'pt-BR', cs: 'cs', tr: 'tr', id: 'id' };
// text per språk: [namn ≤30, kort ≤50, lång ≤120] – Apple tillåter inga emojier
export const EVENTS = {
  // Vinterveckan i spelet går 15 dec–7 jan. Händelsen syns från 20 dec (publish ≤ 14 dagar före start).
  vinter26: {
    ref: 'Vinterveckan 2026', lank: 'tinkerlane://vinter', badge: 'SPECIAL_EVENT', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-20T08:00:00Z', start: '2026-12-21T07:00:00Z', slut: '2027-01-07T22:00:00Z',
    text: {
      sv: ['Vinterveckan på gatan', 'Snöglober att laga och en lykta att vinna', 'Snön faller på gatan till 7 januari. Laga fem vintersaker åt grannarna och vinn en vinterlykta till fönstret.'],
      en: ['Winter Week on the Lane', 'Snow globes to mend and a lantern to win', 'Snow falls on the lane until 7 January. Mend five winter things for your neighbours and win a lantern for your window.'],
    },
  },
  // Expansionen 1.3 (E5): Stationen, den tredje gatan. Bilderna: node tools/event-station.mjs → app/store/event/station26.
  // Spelet har redan Stationen (självuppdatering 1.0.12), så händelsen kan börja så snart den är godkänd. Högst 31 dagar.
  station26: {
    ref: 'Stationen öppnar 2026', lank: 'tinkerlane://station', badge: 'MAJOR_UPDATE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    // flyttad 22 dec: händelsen hann inte skapas före 21 dec, och tiderna måste ligga efter granskningen (ca ett dygn)
    publish: '2026-12-23T08:00:00Z', start: '2026-12-24T07:00:00Z', slut: '2027-01-21T22:00:00Z',
    text: {
      sv: ['Stationen öppnar', 'En ny gata, nya grannar och nya lagningar', 'Ovanför hamnen vaknar den gamla stationen: sex butiker, fyra grannar och fem kluriga nya saker att laga.'],
      en: ['The Station Opens', 'A new street, new neighbours, new repairs', 'Above the harbour the old station wakes up: six shops, four neighbours and five tricky new things to mend.'],
      da: ['Stationen åbner', 'En ny gade, nye naboer og nye reparationer', 'Over havnen vågner den gamle station: seks butikker, fire naboer og fem drilske nye ting at reparere.'],
      de: ['Der Bahnhof öffnet', 'Neue Straße, neue Nachbarn, neue Reparaturen', 'Über dem Hafen erwacht der alte Bahnhof: sechs Läden, vier Nachbarn und fünf knifflige Reparaturen.'],
      es: ['Abre La Estación', 'Calle nueva, vecinos nuevos y más arreglos', 'Sobre el puerto despierta la vieja estación: seis tiendas, cuatro vecinos y cinco cosas difíciles.'],
      fi: ['Asema avautuu', 'Uusi katu, uudet naapurit ja uudet korjaukset', 'Sataman yllä vanha asema herää: kuusi kauppaa, neljä naapuria ja viisi visaista uutta korjattavaa.'],
      fr: ['La Gare ouvre', 'Nouvelle rue, nouveaux voisins, réparations', 'Au-dessus du port, la vieille gare se réveille : six boutiques, quatre voisins, cinq objets coriaces.'],
      it: ['Apre La Stazione', 'Nuova via, nuovi vicini, nuove riparazioni', 'Sopra il porto si risveglia la vecchia stazione: sei negozi, quattro vicini e cinque oggetti difficili.'],
      nb: ['Stasjonen åpner', 'Ny gate, nye naboer og nye reparasjoner', 'Over havna våkner den gamle stasjonen: seks butikker, fire naboer og fem vriene nye ting å reparere.'],
      nl: ['Het station gaat open', 'Nieuwe straat, nieuwe buren, nieuwe klussen', 'Boven de haven ontwaakt het oude station: zes winkels, vier buren en vijf lastige nieuwe reparaties.'],
      pl: ['Stacja otwarta', 'Nowa ulica, nowi sąsiedzi, nowe naprawy', 'Nad portem budzi się stara stacja: sześć sklepów, czterech sąsiadów i pięć trudnych nowych napraw.'],
      pt: ['A Estação abriu', 'Rua nova, vizinhos novos e novos consertos', 'Acima do porto, a velha estação desperta: seis lojas, quatro vizinhos e cinco coisas difíceis.'],
      cs: ['Nádraží se otevírá', 'Nová ulice, noví sousedé a nové opravy', 'Nad přístavem se probouzí staré nádraží: šest obchodů, čtyři sousedé a pět záludných věcí k opravě.'],
      tr: ['İstasyon açılıyor', 'Yeni sokak, yeni komşular, yeni tamirler', 'Limanın üstünde eski istasyon uyanıyor: altı dükkân, dört komşu ve tamir edilecek beş zorlu eşya.'],
      id: ['Stasiun Dibuka', 'Jalan baru, tetangga baru, perbaikan baru', 'Di atas pelabuhan, stasiun tua terbangun: enam toko, empat tetangga, dan lima benda sulit diperbaiki.'],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [a, b, c]] of Object.entries(E.text)) {
  if ([...a].length > 30 || [...b].length > 50 || [...c].length > 120) throw new Error(`${id} ${l}: för lång text (${[...a].length}/${[...b].length}/${[...c].length})`);
}
// inga emojier (Apple) och högst 31 dagar
for (const [id, E] of Object.entries(EVENTS)) {
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(E.text))) throw new Error(`${id}: emojier i texten`);
  if ((new Date(E.slut) - new Date(E.start)) / 864e5 > 31) throw new Error(`${id}: längre än 31 dagar`);
}
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
}

const finns = async () => alla(`/v1/apps/${APP}/appEvents?limit=50`);
const [, , cmd, a1, a2] = process.argv;
if (cmd === 'lage') {
  for (const e of await finns()) {
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge);
    // bildernas läge per språk (COMPLETE = klar hos Apple)
    const lage = {};
    for (const l of await alla(`/v1/appEvents/${e.id}/localizations?limit=50`)) {
      for (const s of await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)) {
        const k = `${s.attributes.appEventAssetType} ${s.attributes.assetDeliveryState?.state}`;
        (lage[k] ||= []).push(l.attributes.locale);
      }
    }
    for (const [k, v] of Object.entries(lage)) console.log(`  ${k}: ${v.length} (${v.join(' ')})`);
  }
}
if (cmd === 'skapa') {
  // bara länderna där appen finns (Kina m.fl. är otillgängliga och ska inte få händelsen heller)
  const tillg = (await get(`/v1/apps/${APP}/appAvailabilityV2`)).data;
  const terr = (await alla(`/v2/appAvailabilities/${tillg.id}/territoryAvailabilities?limit=200&include=territory`))
    .filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id).filter(Boolean);
  if (terr.length < 10) throw new Error(`för få länder (${terr.length}) – kolla tillgängligheten`);
  console.log(`länder: ${terr.length}${terr.includes('CHN') ? ' (MED Kina)' : ' (utan Kina)'}`);
  const har = await finns();
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    let ev = har.find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, ...(E.lank ? { deepLink: E.lank } : {}), badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [l, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const locale = LOC[l], f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = a2;
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, egen = path.join(mapp, loc, fil), fall = path.join(mapp, fil);
      const f = fs.existsSync(egen) ? egen : fall;
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    const sub = await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
