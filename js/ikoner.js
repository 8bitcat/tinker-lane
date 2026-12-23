// Ikonerna, verktygen, inredningsbilderna och pokalerna, omritade 2026-12-23 (16×16 bildpunkter).
// k är konturen (blir sel-out i gfx.js), resten är tonerna nedan. Ljuset kommer uppifrån vänster.
import { PAL, ICONS, rect, px, line, disc, ellipse, sprite } from './gfx.js';
import { stampel, tecken, kula, ror, ring, lada, cyl, svarv, spiral, poly, ramp5, bland } from './rita.js';

const P = { k: PAL.ink0, w: '#ffffff', c: '#fff4dc', d: '#dcc49a', y: '#f6d050', Y: '#fff0a0', o: '#e8a03c', O: '#b8702a', b: '#e2c27e', B: '#a07c48', r: '#e8604c', R: '#b83a3c', p: '#ff9a84', t: '#5cb4a8', T: '#3a7c78', l: '#a8e4d8', s: '#dce2e4', S: '#a0acb2', D: '#5c6874', n: '#c98e52', N: '#8a5430', m: '#e8b878', g: '#86c04a', G: '#4c8a36', u: '#5a90dc', U: '#34547c', v: '#a8e4f0', q: '#f0a0a0', h: '#f4c098' };
const karta = (rader) => (c, x, y) => tecken(c, x, y, rader, P);
const GULD = '#e2b04c', STAL = '#a8b4ba';

// ett litet kugghjul utan ekrar: åtta tydliga kuggar och ett hål
const hjul = (c, x, y, col) => { const R = ramp5(col), inne = (a, b) => { const q = Math.hypot(a, b), v = Math.atan2(b, a) / (Math.PI / 4); return q > 1.9 && (q < 4.9 || (q < 6.9 && Math.abs(v - Math.round(v)) * q * 0.785 < 1.35)); };
  stampel(c, 'ihjul' + col, x, y, 16, 16, (i, j) => { const a = i - 8, b = j - 8; if (!inne(a, b)) return inne(a - 1, b) || inne(a + 1, b) || inne(a, b - 1) || inne(a, b + 1) ? PAL.ink0 : null; const d = -a - b * 1.1; return d > 7 ? R[0] : d > 2.5 ? R[1] : d > -4 ? R[2] : R[3]; }); };
const stryk = (f) => (c, x, y, o) => { f(c, x, y, o); line(c, x + 2, y + 2, x + 14, y + 14, PAL.ink0, 4); line(c, x + 2, y + 2, x + 13, y + 13, '#e8604c', 2); };
const klocka = karta([
  '.......kk.......', '......kYyk......', '.....kkbokk.....', '....kYbbooOk....', '...kYbbbbooOk...', '...kYbbbbooOk...', '...kYbbbbooOk...', '...kYbbbbooOk...',
  '...kYbbbbooOk...', '..kYbbbbbbooOk..', '.kYbbbbbbbbooOk.', '.kkkkkkkkkkkkkk.', '......kNNk......', '.......kk.......']);
const not = karta([
  '................', '......kkkkkkkkk.', '......kuvuuuuUk.', '......kuuuuuuUk.', '......kukkkkkUk.', '......kuk...kUk.', '......kuk...kUk.', '......kuk...kUk.', '...kkkkuk.kkkUk.', '..kuuuuUkkuuuUk.',
  '.kuvuuuUkuvuuUk.', '.kuuuuUkkuuuUk..', '..kkkkk..kkkk...']);
const ljud = karta([
  '................', '......kk....kk..', '.....kbk.....kk.', '....kbbk..k...k.', '.kkkbbok..kk..kk', '.kYbbbok...k...k', '.kbbbook...k...k', '.kbbbook...k...k', '.kbbbook...k...k', '.kbooook...k...k', '.kkkbook..kk..kk',
  '....kook..k...k.', '.....kok.....kk.', '......kk....kk..']);
const STJ = karta([
  '.......k........', '......kYk.......', '......kYk.......', '.....kYYyk......', '.....kYyyk......', 'kkkkkYYyyokkkkk.', 'kYYYYYYyyyooook.', '.kYYYYyyyyoook..', '..kYYyyyyyook...', '...kYyyyyook....', '...kYyyyyook....', '..kYyyyoooook...', '..kYyyokkoook...', '.kYyokk..kkook..', '.kkkk......kkk..']);

Object.assign(ICONS, {
  coin: (c, x, y) => { kula(c, x + 8, y + 8, 6.6, 6.6, GULD); ellipse(c, x + 8, y + 8, 4.6, 4.6, '#b88430'); ellipse(c, x + 8.4, y + 8.4, 4.2, 4.2, '#f0c860'); rect(c, x + 6, y + 5, 5, 2, '#a87428'); rect(c, x + 7, y + 7, 2, 5, '#a87428'); px(c, x + 4, y + 4, '#fffbe0'); px(c, x + 5, y + 3, '#fffbe0'); },
  flame: karta(['.......kk.......', '.......krk......', '......krrk......', '......krrrk.....', '.....krrorrk....', '..k.krroorrk....', '.krkkroooork.k..', '.krrrrooyorkkrk.', '.krroroyyoorrrk.', '.kroooyyyyoorrk.', '.kroooyYYyoorrk.', '.krooyYYYyooork.', '..krooyYYyoork..', '...krooyyoork...', '....kkrrrrkk....', '......kkkk......']),
  gift: karta(['...kkk...kkk....', '..kyYyk.kyyok...', '..kykyykyykok...', '...kkyyyyokk....', '.kkkkkyyokkkkk..', '.kpprrYyorrrRk..', '.kprrrYyorrrRk..', '.kkkkkkkkkkkkk..', '..kprrYyorrRk...', '..kprrYyorrRk...', '..kprrYyorrRk...', '..kprrYyorrRk...', '..kprrYyorrRk...', '..kRRRooORRRk...', '..kkkkkkkkkkk...']),
  gear: (c, x, y, o = {}) => hjul(c, x, y, o.col || GULD),
  rare: (c, x, y) => { hjul(c, x, y, '#4eb8aa'); rect(c, x + 2, y + 2, 1, 3, P.w); rect(c, x + 1, y + 3, 3, 1, P.w); px(c, x + 13, y + 12, P.w); },
  glue: karta(['......kkkk......', '......ksSk......', '......ksSk......', '.....kkkkkk.....', '....kYbbooBk....', '....kYbbooBk....', '....kccccddk....', '....kcrrcrdk....', '....kcrrrrdk....', '....kccrrcdk....', '....kccccddk....', '....kYbbooBk....', '....kYbbooBk....', '....kYbbooBk....', '....kkkkkkkk....']),
  bell: klocka, bell_off: stryk(klocka), music: not, music_off: stryk(not), sound: ljud, sound_off: stryk(ljud),
  language: (c, x, y) => { kula(c, x + 8, y + 8, 6.6, 6.6, '#5aa8dc'); tecken(c, x + 3, y + 3, ['..ggg.....', '.ggggg..g.', '.gggg..ggg', '..gg...ggG', '..g....gG.', '...gg...G.', '...ggg....', '...ggG....', '....G.....'], P); px(c, x + 4, y + 4, P.w); },
  friends: karta(['................', '...kkkk.........', '..kNNNNk.kkkk...', '..kNhhhkkyyyyk..', '..khkhkkyyhhyk..', '..khhhhkyhkhkk..', '...khhkkkhhhhk..', '..kkkkkkkkhhk...', '.krppprRkkkkkk..', '.krprrrRkttttTk.', '.kprrrrRklttttTk', '.kprrrrRklttttTk', '.kprrrrRklttttTk', '.kkkkkkkkkkkkkkk']),
  share: karta(['.......kk.......', '......kggk......', '.....kggGGk.....', '....kggGGGGk....', '....kkkgGkkk....', '......kgGk......', '..kkkkkgGkkkkk..', '..kccckgGkccdk..', '..kcccckkcccdk..', '..kccccccccddk..', '..kccccccccddk..', '..kccccccccddk..', '..kdddddddddddk.', '..kkkkkkkkkkkk..'].map((r) => r.slice(0, 14))),
  restore: karta(['................', '....kkkkkk..kk..', '...kttttttkktk..', '..kttkkkkttttk..', '.kttk....kkttk..', '.ktk....kttttk..', '.ktk....kkkkkk..', '.ktk............', '.ktk........kk..', '.kttk......kTk..', '..kTTkkkkkkTTk..', '...kTTTTTTTTk...', '....kkkkkkkk....']),
  rate: STJ, star: STJ,
  info: (c, x, y) => { kula(c, x + 8, y + 8, 6.6, 6.6, '#5a90c4'); rect(c, x + 7, y + 4, 2, 2, P.c); rect(c, x + 6, y + 7, 3, 1, P.c); rect(c, x + 7, y + 7, 2, 5, P.c); rect(c, x + 6, y + 11, 4, 1, P.c); },
  more: (c, x, y) => { [['#e8a03c', 1, 1], ['#5cb4a8', 8, 1], ['#ec8c8c', 1, 8], ['#a874d0', 8, 8]].forEach(([f, a, b]) => lada(c, x + a, y + b, 7, 7, f)); },
  play: karta(['................', '...kkk..........', '...kYyk.........', '...kYyykk.......', '...kYyyyok......', '...kYyyyyokk....', '...kYyyyyyook...', '...kYyyyyyyook..', '...kYyyyyyoOk...', '...kyyyyyoOk....', '...kyyyyoOk.....', '...kyyoOkk......', '...kooOk........', '...kkkk.........']),
  close: karta(['................', '................', '...kk....kk.....', '..kcckkkkcck....', '..kccckkccck....', '...kcccccck.....', '....kcccck......', '....kcccck......', '...kcccccck.....', '..kccckkccck....', '..kcckkkkcck....', '...kk....kk.....']),
  check: karta(['................', '............kk..', '...........kggk.', '..........kgGk..', '.........kgGk...', '..kk....kgGk....', '.kggk..kgGk.....', '..kggkkgGk......', '...kggggk.......', '....kgGk........', '.....kk.........']),
  lock: karta(['.....kkkkk......', '....kssSSDk.....', '...ksSkkkSDk....', '...ksk...kDk....', '...ksk...kDk....', '..kkkkkkkkkkk...', '..kYbbbbbooOk...', '..kYbbbbbooOk...', '..kbbbkkkooOk...', '..kbbbkkkooOk...', '..kbbbbkoooOk...', '..kbbbbkoooOk...', '..kOOOOOOOOOk...', '..kkkkkkkkkkk...']),
  card: karta(['................', '.kkkkkkkkkkkkkk.', '.kccccccccckkkk.', '.kcccccccckprRk.', '.kccccccccckrRk.', '.kcqqcqqccckkkk.', '.kqrrqrrqccccdk.', '.kqrrrrrqcddcdk.', '.kcqrrrqcccccdk.', '.kccqrqcccdddck.', '.kcccqcccccccdk.', '.kdddddddddddddk', '.kkkkkkkkkkkkkk.'].map((r) => r.replace('dddddddddddddk', 'ddddddddddddk.'))),
  workshop: karta(['..........kkk...', '...kkkkkkkkrk...', '..kprrrrrrrrrk..', '.kprrrrrrrrrRRk.', 'kpprrrrrrrrrRRRk', 'kkkkkkkkkkkkkkkk', '.kmnnnnnnnnnnNk.', '.kmkkkknnkkkkNk.', '.kmkYykNnkNNkNk.', '.kmkyokNnkNNkNk.', '.kmkkkkNnkNNkNk.', '.kmnnnnNnkNbkNk.', '.kmnnnnNnkNNkNk.', '.kSSSSSSSkNNkSk.', '.kkkkkkkkkkkkkk.']),
  lane: karta(['....k......kk...', '...kqk....kttk..', '..kqrrk..kttTTk.', '.kqrrrRkkttTTTTk', 'kkkkkkkkkkkkkkkk', '.kccccdkkbbbboBk', '.kckkcdkkbkkkoBk', '.kckykdkkbkYykBk', '.kckkcdkkbkyokBk', '.kccccdkkbkkkkBk', '.kccccdkkbbbboBk', '.kckkkdkkbkkkoBk', '.kckNkdkkbkNkoBk', '.kckNkdkkbkNkoBk', '.kkkkkkkkkkkkkkk']),
  shop: karta(['.....kkkkkk.....', '....kNkkkkNk....', '....kNk..kNk....', '..kkkkkkkkkkkk..', '..kmnnnnnnnnNk..', '.kmnnnnnnnnnnNk.', '.kmnnnYyyonnnNk.', '.kmnnYyyyyonnNk.', '.kmnnyykkyonnNk.', '.kmnnyykkyonnNk.', '.kmnnyyyyoonnNk.', '.kmnnnoooOnnnNk.', '.kmnnnnnnnnnnNk.', '.kNNNNNNNNNNNNk.', '.kkkkkkkkkkkkkk.']),
  menu: karta(['................', '..kkkkkkkkkkkk..', '..kcccccccccdk..', '..kkkkkkkkkkkk..', '................', '..kkkkkkkkkkkk..', '..kcccccccccdk..', '..kkkkkkkkkkkk..', '................', '..kkkkkkkkkkkk..', '..kcccccccccdk..', '..kkkkkkkkkkkk..']),
  bench: karta(['.........kk.....', '...kkk..krrk....', '..kbYbk.krRk....', '..kYkbk..kk.....', '..kbbBk..kSk....', 'kkkkkkkkkkkkkkkk', 'kmmmmmmmmmmmmnNk', 'kNNNNNNNNNNNNNNk', 'kkkkkkkkkkkkkkkk', '.kmNk......kmNk.', '.kmNkkkkkkkkmNk.', '.kmNnnnnnnnnmNk.', '.kmNkkkkkkkkmNk.', '.kmNk......kmNk.', '.kkkk......kkkk.']),
  toolbox: karta(['.....kkkkkk.....', '....ksSSSSDk....', '....kSkkkkDk....', '....kSk..kDk....', '.kkkkkkkkkkkkkk.', '.kpprrrrrrrrRRk.', '.kprrrrrrrrrRRk.', '.kkkkkkYykkkkkk.', '.kprrrkyokrrRRk.', '.kprrrkkkkrrRRk.', '.kprrrrrrrrrRRk.', '.kprrrrrrrrrRRk.', '.kRRRRRRRRRRRRk.', '.kkkkkkkkkkkkkk.']),
  crate: karta(['....kk....kk....', '...kryk..kyrk...', '...kkyykkyykk...', '.kkkkkkyykkkkkk.', '.kmmmmkryknnnNk.', '.kmnnnkryknnnNk.', '.kkkkkkrykkkkkk.', '.kmnnnkryknnnNk.', '.kmnkkkkkkkknNk.', '.kmnkccccccknNk.', '.kmnkcrrddcknNk.', '.kkkkccccdckkkk.', '.kmnkkkkkkkknNk.', '.kNNNNNNNNNNNNk.', '.kkkkkkkkkkkkkk.']),
});

// ---------- verktygen (butiken, etiketten på bänken och vid fingret) ----------
const HJ = '#d8c4a0';
const VERKTYG = {
  mejsel: (c, x, y) => { ror(c, x + 8, y + 8, x + 14, y + 2, 2.2, 2.2, STAL); ror(c, x + 2.5, y + 13.5, x + 8.5, y + 7.5, 5, 4, '#d8483e'); line(c, x + 4, y + 11, x + 7, y + 8, P.p); },
  tang: karta(['.....kk..kk.....', '....ksSkksSk....', '....ksSkkSDk....', '....ksSkkSDk....', '.....kSSSDk.....', '.....ksbDDk.....', '....kSSkSDk.....', '....krrkkrRk....', '...kprk..krRk...', '...krrk..krRk...', '..kprk....krRk..', '..krrk....krRk..', '..krRk....krRk..', '..kRRk....kRRk..', '...kk......kk...']),
  olja: (c, x, y) => { ror(c, x + 9, y + 8, x + 14.5, y + 2, 3, 1.4, STAL); svarv(c, 'oljk', x + 7, y + 7, 7, (v) => 2.6 + v * 2.8, GULD); rect(c, x + 5, y + 4, 4, 3, PAL.ink0); rect(c, x + 6, y + 4, 2, 3, '#d8483e'); px(c, x + 15, y + 5, P.o); },
  duk: karta(['................', '..kkkk..kkk.....', '.kvvvvkkvvvkk...', '.kvwvvvvvvvvvk..', '.kvvvvqvvvqvvuk.', '..kvvvvvvvvvvuk.', '..kvqvvvqvvvuuk.', '.kvvvvvvvvvvuk..', '.kvvvqvvvqvvuk..', '.kvvvvvvvvvvvuk.', '..kvvvvvvvvvuuk.', '..kuvvuuvvuuuk..', '...kuukkuukkk...', '....kk..kk......']),
  hammare: (c, x, y) => { ror(c, x + 3, y + 14, x + 10, y + 5, 2.6, 2.6, '#c98e52'); ror(c, x + 5, y + 2, x + 13, y + 8, 5, 5, STAL); ror(c, x + 4, y + 1.4, x + 6, y + 3, 6, 6, STAL); },
  stamgaffel: karta(['...kk......kk...', '..ksSk....ksDk..', '..ksSk....ksDk..', '..ksSk....ksDk..', '..ksSk....ksDk..', '..ksSk....ksDk..', '..ksSkk..kkSDk..', '...ksSSkkSSDk...', '....kSSSSDDk....', '.....kkSDkk.....', '......ksDk......', '......ksDk......', '.....kkkkkk.....', '.....kmnnNk.....', '.....kkkkkk.....']),
  symaskin: karta(['...........kk...', '..kkkkkkkkkrrk..', '.kltttttttttrRk.', '.klttbbbbttttTk.', '.kttttttttttTTk.', '.kkkkkkkkktttTk.', '...kDk...ktttTk.', '...ksk...ktttTk.', '...ksk...ktttTk.', '...kkk...ktttTk.', '.kkkkkkkkkkkkkk.', '.kcqcqcccctttTk.', '.kkkkkkkkkkkkkkk', '.kmmnnnnnnnnnNNk', '.kkkkkkkkkkkkkkk']),
  lodkolv: (c, x, y) => { ror(c, x + 7, y + 9, x + 12, y + 4, 2.6, 2.4, STAL); ror(c, x + 2.5, y + 13.5, x + 7.5, y + 8.5, 5, 4.4, '#3f8a50'); ror(c, x + 12, y + 4, x + 14.5, y + 1.5, 2, 0.8, '#f08030'); },
  guldlim: (c, x, y) => ICONS.glue(c, x, y),
};
export function drawTool(c, id, x, y) {
  const f = VERKTYG[id]; x = Math.round(x); y = Math.round(y);
  if (f) f(c, x, y); else rect(c, x + 3, y + 3, 10, 10, PAL.ink3);
}
export function toolIcon(c, id, x, y) { sprite(c, Math.round(x), Math.round(y), 22, 22, 3, 3, (g, ax, ay) => drawTool(g, id, ax, ay), 't:' + id); }

// ---------- pokalen från en samling (i boken, på hyllan och i butikens lista). (x, y) är foten av skålen ----------
const POKALF = { pokal_gatan: '#c88850', pokal_vind: '#b4bcc4', pokal_hamnen: '#4eb8aa', pokal_stationen: '#f0c040' };
export function trophyIcon(c, id, x, y, ghost) {
  if (ghost) { c.save(); c.globalAlpha = 0.3; }
  sprite(c, Math.round(x), Math.round(y), 22, 22, 11, 11, (g, ax, ay) => {
    const f = POKALF[id] || GULD; ring(g, ax - 5, ay - 4, 3, 1.8, f); ring(g, ax + 5, ay - 4, 3, 1.8, f);
    cyl(g, ax - 2, ay, 4, 5, f); svarv(g, 'pok', ax, ay - 8, 9, (v) => (v < 0.12 ? 6 : 5.4 * Math.sqrt(1 - Math.pow(v, 3)) + 0.6), f); lada(g, ax - 5, ay + 4, 10, 4, '#7c4a2a');
    rect(g, ax - 1, ay - 5, 2, 3, ramp5(f)[0]);
  }, 'pok:' + id);
  if (ghost) c.restore();
}

// ---------- inredningen: samma ritning i butiken (16×16) och hos kompisen ----------
const INRED = {
  krukor: (c, x, y) => { for (const [a, b, r] of [[-3, 7, 3], [3, 6, 3], [0, 4, 3.4], [-1, 8, 2.6]]) kula(c, x + 8 + a, y + b, r, r * 0.9, '#5aa048', { matt: 1 }); svarv(c, 'krk', x + 8, y + 10, 5, (v) => 4.4 - v * 1.4, '#c86c48'); rect(c, x + 6, y + 4, 1, 1, P.r); rect(c, x + 10, y + 6, 1, 1, P.y); },
  katt: (c, x, y) => tecken(c, x, y + 2, ['................', '.k..k...........', 'kokkok..........', 'koyook..........', 'kkokok.kkkkkk...', 'kooqokkooooook..', '.kccoooyyooooOk.', '..kkoooooooooOk.', '...kooooooooOOkk', '...kccoocoooOkok', '....kkkkkkkkkkk.'], P),
  lampa: (c, x, y) => { rect(c, x + 7, y, 2, 4, PAL.ink0); svarv(c, 'mlampa', x + 8, y + 3, 6, (v) => 2 + Math.sqrt(v) * 4.6, GULD); kula(c, x + 8, y + 10, 2.6, 2.4, '#fff0a0'); },
  skylt: (c, x, y) => { rect(c, x + 4, y + 1, 1, 4, PAL.ink0); rect(c, x + 11, y + 1, 1, 4, PAL.ink0); lada(c, x, y + 4, 16, 9, GULD, { hog: 1 }); rect(c, x + 3, y + 8, 6, 1, '#7a5020'); rect(c, x + 10, y + 8, 3, 1, '#7a5020'); },
  vaggur: (c, x, y) => { lada(c, x + 4, y + 7, 8, 9, '#8c5230'); kula(c, x + 8, y + 13, 1.6, 1.6, GULD); ring(c, x + 8, y + 5, 5.4, 4, '#a8683c'); ellipse(c, x + 8, y + 5, 4, 4, '#fff4dc'); line(c, x + 8, y + 5, x + 8, y + 2, PAL.ink0); line(c, x + 8, y + 5, x + 10, y + 6, PAL.ink0); },
  tagbana: (c, x, y) => { rect(c, x, y + 13, 16, 1, P.S); for (let i = 0; i < 4; i++) rect(c, x + 1 + i * 4, y + 14, 2, 1, P.N); lada(c, x + 6, y + 3, 7, 9, '#3f8a4c'); rect(c, x + 8, y + 5, 3, 3, P.Y); cyl(c, x, y + 6, 8, 6, '#3f8a4c', { liggande: 1 }); cyl(c, x + 1, y + 2, 3, 5, '#54484c'); kula(c, x + 4, y + 12, 1.8, 1.8, '#d0453c'); kula(c, x + 10, y + 12, 1.8, 1.8, '#d0453c'); },
  ljuskrona: (c, x, y) => { rect(c, x + 7, y, 2, 5, PAL.ink0); for (const a of [1, 6, 11]) { rect(c, x + a, y + 4, 4, 4, PAL.ink0); rect(c, x + a + 1, y + 5, 2, 3, P.c); rect(c, x + a + 1, y + 2, 2, 3, P.o); px(c, x + a + 1, y + 3, P.Y); } cyl(c, x, y + 8, 16, 3, GULD, { liggande: 1 }); for (let i = 0; i < 4; i++) { rect(c, x + 2 + i * 4, y + 11, 1, 2 + (i % 2), P.v); px(c, x + 2 + i * 4, y + 13 + (i % 2), P.w); } },
  akvarium: (c, x, y) => { lada(c, x, y + 3, 16, 12, '#58b4d8', { inre: 1 }); rect(c, x + 1, y + 4, 14, 2, P.v); rect(c, x + 1, y + 12, 14, 2, '#d8b878'); rect(c, x + 12, y + 8, 1, 4, P.G); rect(c, x + 13, y + 9, 1, 3, P.g); tecken(c, x + 3, y + 7, ['.oo.O', 'ooooO', '.oo.O'], P); },
  globlampa: (c, x, y) => { kula(c, x + 8, y + 6, 5.6, 5.6, '#ffd870'); tecken(c, x + 5, y + 3, ['.gg...', 'ggg.g.', '.g..gg', '....g.', '.g....'], { g: '#e09838' }); svarv(c, 'glfot', x + 8, y + 12, 3, (v) => 2 + v * 3, GULD); },
};
export function decorIcon(c, id, x, y) {
  x = Math.round(x); y = Math.round(y);
  if (INRED[id]) sprite(c, x, y, 22, 22, 3, 3, (g, ax, ay) => INRED[id](g, ax, ay), 'd:' + id);
  else if (POKALF[id]) trophyIcon(c, id, x + 8, y + 9);
}
void spiral; void poly; void bland; void disc; void HJ;
