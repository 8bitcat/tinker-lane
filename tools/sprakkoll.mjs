// Kollar en översättning: lang/<kod>.json mot lang/en.json (samma nycklar, samma {0} {1}, inte för lång)
// och app/store/sprak/<locale>.md (rubrikerna finns, längdgränserna håller).
//   node tools/sprakkoll.mjs de de-DE     → «OK» eller en lista med fel (exit 1)
import fs from 'fs';
const [kod, locale] = process.argv.slice(2);
const en = JSON.parse(fs.readFileSync('lang/en.json', 'utf8'));
const fel = [], varn = [];
let t = {};
try { t = JSON.parse(fs.readFileSync(`lang/${kod}.json`, 'utf8')); } catch (e) { fel.push(`lang/${kod}.json går inte att läsa: ${e.message}`); }
for (const k of Object.keys(en)) {
  const v = t[k];
  if (typeof v !== 'string' || !v.trim()) { fel.push(`saknas: ${JSON.stringify(k)}`); continue; }
  const ph = (s) => (s.match(/\{\d\}/g) || []).sort().join(',');
  if (ph(k) !== ph(v)) fel.push(`platshållare skiljer: ${JSON.stringify(k)} → ${JSON.stringify(v)}`);
  // korta texter (knappar, namn) får vara högst 40 % längre än engelskan; långa högst 60 %
  const max = k.length <= 24 ? Math.max(k.length * 1.4, k.length + 6) : k.length * 1.6;
  if (v.length > max) varn.push(`lång (${v.length} mot ${k.length}): ${JSON.stringify(k)} → ${JSON.stringify(v)}`);
}
for (const k of Object.keys(t)) if (!(k in en)) fel.push(`okänd nyckel: ${JSON.stringify(k)}`);
if (locale) {
  const f = `app/store/sprak/${locale}.md`;
  if (!fs.existsSync(f)) fel.push(`${f} saknas`);
  else {
    const s = fs.readFileSync(f, 'utf8');
    const block = (h) => { const m = s.match(new RegExp(String.raw`\*\*${h}\*\*[^\n]*\n\x60\x60\x60\n([\s\S]*?)\n\x60\x60\x60`)); return m ? m[1] : null; };
    for (const [h, max] of [['Name', 30], ['Subtitle', 30], ['Promotional Text', 170], ['Description', 4000], ['Keywords', 100], ["What's New", 4000]]) {
      const b = block(h);
      if (b == null) fel.push(`${f}: rubriken **${h}** saknas`);
      else if (b.length > max) fel.push(`${f}: ${h} är ${b.length} tecken (högst ${max})`);
    }
    const kw = block('Keywords');
    if (kw && /,\s/.test(kw)) fel.push(`${f}: Keywords har mellanslag efter komma`);
  }
}
if (varn.length) console.log(varn.length + ' varningar (för långa texter, korta dem om det går):\n' + varn.slice(0, 40).join('\n'));
if (fel.length) { console.log(fel.length + ' fel:\n' + fel.slice(0, 60).join('\n')); process.exit(1); }
console.log('OK', Object.keys(t).length, 'texter');
