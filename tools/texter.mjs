// Plockar ut alla textpar [engelska, svenska] ur js/*.js till lang/en.json (nyckel = den engelska texten).
// Översättningarna ligger i lang/<språk>.json med samma nycklar och byggs till js/lang.js av tools/sprak.mjs.
//   node tools/texter.mjs        → lang/en.json + antal
import fs from 'fs';
const Q = String.raw`(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")`;
const RE = new RegExp(String.raw`\[\s*` + Q + String.raw`\s*,\s*` + Q + String.raw`\s*\]`, 'g');
const unesc = (s) => s.replace(/\\(.)/g, '$1');
const out = {};
for (const f of fs.readdirSync('js').filter((x) => x.endsWith('.js') && !['lang.js', 'flerspel8.js', 'stats8.js'].includes(x))) {
  const src = fs.readFileSync('js/' + f, 'utf8');
  for (const m of src.matchAll(RE)) {
    const en = unesc(m[1] ?? m[2]), sv = unesc(m[3] ?? m[4]);
    if (/^#/.test(en) || /^[a-z_0-9]+$/.test(en) && /^[a-z_0-9]+$/.test(sv)) continue;
    if (!/[A-Za-z]/.test(en)) continue;
    out[en] = sv;
  }
}
fs.writeFileSync('lang/en.json', JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, 'texter,', Object.keys(out).join(' ').length, 'tecken');
