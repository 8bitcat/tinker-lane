// Bygger js/lang.js ur lang/<kod>.json (de 13 språken utöver engelska och svenska) och listar tecken som typsnittet
// (js/font.js) saknar.   node tools/sprak.mjs        → js/lang.js + «saknade tecken: …»
import fs from 'fs';
const KODER = ['da', 'de', 'es', 'fi', 'fr', 'it', 'nb', 'nl', 'pl', 'pt', 'cs', 'tr', 'id'];
const en = JSON.parse(fs.readFileSync('lang/en.json', 'utf8'));
const TR = {}, saknas = [];
for (const k of KODER) {
  const f = `lang/${k}.json`;
  if (!fs.existsSync(f)) { saknas.push(k); continue; }
  const t = JSON.parse(fs.readFileSync(f, 'utf8'));
  TR[k] = Object.fromEntries(Object.keys(en).filter((x) => typeof t[x] === 'string' && t[x].trim()).map((x) => [x, t[x]]));
}
fs.writeFileSync('js/lang.js', '// Byggs av tools/sprak.mjs ur lang/<kod>.json – ändra inte för hand.\nexport const TR = ' + JSON.stringify(TR) + ';\n');
console.log('js/lang.js:', Object.keys(TR).join(' '), saknas.length ? '(saknas: ' + saknas.join(' ') + ')' : '', Math.round(fs.statSync('js/lang.js').size / 1024) + ' kB');
// tecknen: allt i översättningarna (och språkens egna namn) som typsnittet inte har
const { known } = await import('../js/font.js');
const alla = new Set([...Object.values(TR).flatMap((t) => Object.values(t)).join('').replace(/\{\d+\}/g, ''), ...'EnglishSvenskaDanskDeutschEspañolSuomiFrançaisItalianoNorskNederlandsPolskiPortuguêsČeštinaTürkçeIndonesia']);
const fel = [...alla].filter((ch) => ch !== ' ' && ch !== '\n' && !known(ch)).sort();
console.log('saknade tecken:', fel.join(' ') || 'inga');
fs.writeFileSync('lang/_saknas.txt', fel.join(''));
