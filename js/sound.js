// Ljudet. Filerna i audio/sfx och audio/music görs av vår lokala AI (ACE-Step + Stable Audio, ai-ljud/tl_kedja.sh).
// Saknas en fil spelas en enkel syntton i stället, så att varje tryck alltid hörs. Musik och ljud slås av var för sig.
const KEY = 'tinkerlane.ljud';
const S = (() => { try { return { music: true, sfx: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music;

let ac = null, master = null, musicGain = null, ambGain = null, glideGain = null;
const bufs = new Map(), missing = new Set();
const SFX = ['klick', 'oppna', 'stang', 'fel', 'ringklocka', 'skruv', 'skruv_ut', 'snapp', 'fjader', 'olja', 'putsa', 'borste', 'sy', 'symaskin', 'loda', 'lim', 'porslin', 'knack', 'radio_brus', 'pling', 'lagad', 'mynt', 'fonster', 'butik_oppnar', 'mummel_glad', 'mummel_hm', 'kop', 'gava', 'streak', 'amb_regn', 'amb_tick'];
const MUSIC = ['verkstad', 'gatan'];

function ctxOk() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = 0; ambGain.connect(ac.destination);
      glideGain = ac.createGain(); glideGain.gain.value = 0; glideGain.connect(ac.destination);
    } catch { return false; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return true;
}
async function loadBuf(path) {
  if (bufs.has(path)) return bufs.get(path);
  if (missing.has(path)) return null;
  try {
    const r = await fetch(path);
    // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
    if ((!r.ok && r.status !== 0)) throw 0;
    const b = await ac.decodeAudioData(await r.arrayBuffer());
    bufs.set(path, b);
    return b;
  } catch { missing.add(path); return null; }
}
export function preload() { if (!ctxOk()) return; for (const n of SFX) loadBuf(`audio/sfx/${n}.m4a`); }

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  klick: ['square', [1100], 0.025, 0.04], oppna: ['triangle', [330, 440], 0.05, 0.07], stang: ['triangle', [440, 330], 0.05, 0.07], fel: ['square', [140], 0.12, 0.07],
  ringklocka: ['sine', [1568, 1319, 1568, 1319], 0.09, 0.09], skruv: ['square', [700, 0, 760], 0.02, 0.03], skruv_ut: ['triangle', [1200, 1600], 0.04, 0.07],
  snapp: ['square', [900, 300], 0.02, 0.08], fjader: ['triangle', [300, 600, 400], 0.05, 0.06], olja: ['sine', [500, 380], 0.06, 0.06], putsa: ['sawtooth', [2400, 0, 2200], 0.02, 0.015],
  borste: ['sawtooth', [1800, 0, 1600], 0.02, 0.015], sy: ['square', [1200, 0, 1300], 0.015, 0.025], symaskin: ['square', [220, 0, 220, 0, 220], 0.02, 0.04], loda: ['sawtooth', [3000, 2600], 0.08, 0.02],
  lim: ['sine', [260, 200], 0.06, 0.06], porslin: ['sine', [2093, 2637], 0.04, 0.08], knack: ['square', [520, 260], 0.025, 0.1], radio_brus: ['sawtooth', [90, 2400, 120], 0.05, 0.02],
  pling: ['sine', [1319, 1976], 0.08, 0.11], lagad: ['triangle', [523, 659, 784, 1047, 1319], 0.1, 0.12], mynt: ['square', [1568, 2093], 0.04, 0.06], fonster: ['sine', [784, 1175, 1568], 0.09, 0.09],
  butik_oppnar: ['triangle', [392, 523, 659, 784, 1047, 1319], 0.12, 0.13], mummel_glad: ['square', [300, 380, 340], 0.05, 0.05], mummel_hm: ['square', [220, 200], 0.07, 0.05],
  kop: ['triangle', [1047, 1319, 1568], 0.08, 0.1], gava: ['triangle', [523, 784, 1047, 1568], 0.08, 0.11], streak: ['sawtooth', [220, 330, 494], 0.09, 0.06],
};
function synth(name, vol) {
  const d = SYN[name]; if (!d) return;
  const [type, freqs, len, gain] = d;
  freqs.forEach((f, i) => {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t0 + len * 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + len * 2);
  });
}
export function play(name, vol = 1, rate = 1) {
  if (!S.sfx || !ctxOk()) return;
  const b = bufs.get(`audio/sfx/${name}.m4a`);
  if (!b) { loadBuf(`audio/sfx/${name}.m4a`); synth(name, vol); return; }
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(master); src.start();
}
// figurens röst när texten skrivs fram: ett kort mummel i figurens tonläge
let lastBlip = 0;
export function blip(pitch = 'mellan') {
  if (!S.sfx || !ctxOk()) return;
  const now = performance.now();
  if (now - lastBlip < 70) return;
  lastBlip = now;
  const f = ({ lag: 150, mellan: 250, hog: 380 })[pitch] || 250;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
  o.type = 'square'; o.frequency.value = f * (0.9 + Math.random() * 0.25);
  g.gain.setValueAtTime(0.028, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.06);
}

// musik och bakgrundsljud: en slinga i taget av varje, mjuk övergång
const loops = { music: { name: null, src: null, gain: () => musicGain, vol: 0.34 }, amb: { name: null, src: null, gain: () => ambGain, vol: 0.3 }, glide: { name: null, src: null, gain: () => glideGain, vol: 0.5 } };
async function setLoop(kind, name, path) {
  const L = loops[kind];
  if (L.name === name) return;
  L.name = name;
  if (!ctxOk()) return;
  const g = L.gain(), t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25);
  const old = L.src; L.src = null;
  if (old) setTimeout(() => { try { old.stop(); } catch { /* ok */ } }, 900);
  if (!name) return;
  const b = await loadBuf(path);
  if (!b || L.name !== name) return;
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g);
  src.start(ac.currentTime + (kind === 'glide' ? 0 : 0.6)); L.src = src;
  const on = kind === 'music' ? S.music : S.sfx;
  g.gain.setTargetAtTime(on ? L.vol : 0, ac.currentTime + (kind === 'glide' ? 0.02 : 0.6), kind === 'glide' ? 0.08 : 0.5);
}
export const music = (name) => setLoop('music', name, `audio/music/${name}.m4a`);
export const ambience = (name) => setLoop('amb', name, `audio/sfx/${name}.m4a`);
// stenens glid: en slinga som går medan stenen rör sig
export function loopOn(name, vol = 0.5) { loops.glide.vol = vol; setLoop('glide', name, `audio/sfx/${name}.m4a`); }
export function loopOff() { setLoop('glide', null, null); }
export function setMusic(on) { S.music = !!on; persist(); if (ac) musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); }
export function setSfx(on) { S.sfx = !!on; persist(); if (ac) { ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); glideGain.gain.setTargetAtTime(on && loops.glide.src ? loops.glide.vol : 0, ac.currentTime, 0.1); } }
// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) preload(); }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export const _sound = { SFX, MUSIC, laddade: () => bufs.size, saknas: () => missing.size }; // för proven (tools/status0prov.mjs)
