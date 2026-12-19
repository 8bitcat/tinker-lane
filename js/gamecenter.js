// Game Center (1.3, expansion E5). Pluginet är vårt eget (ios-linux/mall/GameCenterPlugin.swift, jsName GameCenter,
// kopierat från Santa Surfer). Prestationerna och topplistorna skapas i App Store Connect med asc/asc-gamecenter.mjs:
// id:na här och där måste vara samma, och ett id kan aldrig återanvändas när det tagits bort hos Apple.
//  • Spelaren loggas in tyst vid start. Spelet väntar aldrig på Game Center; utan inloggning händer ingenting.
//  • Var 5:e sekund läses sparläget: en prestation rapporteras en gång, en topplista bara när värdet blivit bättre
//    (minnet i localStorage 'tinkerlane.gc').
//  • GC.available() / GC.show() – knappen «Game Center» i Mer. På webben och i app 1.2 (utan pluginet) gör de ingenting.
import { S } from './state.js';
import { COLLECTIONS } from './data.js';

const MINNE = 'tinkerlane.gc', PFX = 'tinkerlane.';
export const ACH = ['first_fix', 'fix_25', 'fix_100', 'fix_250', 'bakery', 'lighthouse', 'harbour_all', 'station', 'station_all',
  'stars_10', 'coll_1', 'coll_all', 'streak_7', 'decor_5'];
export const LB = ['mended', 'shops', 'stars'];

const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
function gc() {
  if (!native()) return null;
  const C = window.Capacitor;
  try { if (C.isPluginAvailable && !C.isPluginAvailable('GameCenter')) return null; } catch { return null; }
  return C.Plugins?.GameCenter || null;
}
function las() { try { const m = JSON.parse(localStorage.getItem(MINNE) || 'null'); return m && typeof m === 'object' ? m : {}; } catch { return {}; } }
const M = las();
if (!Array.isArray(M.klara)) M.klara = [];
if (!M.basta || typeof M.basta !== 'object') M.basta = {};
const spara = () => { try { localStorage.setItem(MINNE, JSON.stringify(M)); } catch { /* fullt */ } };

// läget ur sparfilen: vilka prestationer som är klara och vad topplistorna ska ha
export function lage() {
  const best = S.best || {}, n = S.repaired | 0, open = S.open || {};
  const decor = Object.keys(S.decor || {}).filter((k) => k !== 'tapet' && !k.startsWith('pokal_') && S.decor[k]).length;
  const coll = COLLECTIONS.filter((c) => S.coll?.[c.id]).length;
  const tre = Object.values(best).filter((v) => v >= 3).length;
  const krav = {
    first_fix: n >= 1, fix_25: n >= 25, fix_100: n >= 100, fix_250: n >= 250,
    bakery: !!open.bageri, lighthouse: !!open.fyren, harbour_all: !!open.krog, station: !!open.station, station_all: !!open.hotell,
    stars_10: tre >= 10, coll_1: coll >= 1, coll_all: coll >= COLLECTIONS.length, streak_7: (S.streak?.best | 0) >= 7, decor_5: decor >= 5,
  };
  const poang = { mended: n, shops: Object.keys(open).filter((k) => open[k]).length, stars: Object.values(best).reduce((a, v) => a + Math.min(3, v | 0), 0) };
  return { klara: ACH.filter((id) => krav[id]), poang };
}

let inloggad = false, upptagen = false;
async function varv() {
  const P = gc();
  if (!P || !inloggad || upptagen) return;
  upptagen = true;
  try {
    const L0 = lage();
    for (const id of L0.klara) {
      if (M.klara.includes(id)) continue;
      const r = await P.reportAchievement({ id: PFX + 'ach.' + id, percent: 100 }).catch(() => null);
      if (r && r.ok !== false) { M.klara.push(id); spara(); }
    }
    for (const id of LB) {
      const v = L0.poang[id] | 0;
      if (v <= 0 || v <= (M.basta[id] | 0)) continue;
      const r = await P.submitScore({ leaderboardId: PFX + 'lb.' + id, score: v }).catch(() => null);
      if (r && r.ok !== false) { M.basta[id] = v; spara(); }
    }
  } finally { upptagen = false; }
}
export function startGC() {
  const P = gc();
  if (!P) return;
  P.signIn().then((r) => { inloggad = !!r?.inloggad; varv(); }).catch(() => {});
  setInterval(varv, 5000);
}
export const GC = {
  available: () => !!gc(),
  show: () => { const P = gc(); if (!P) return; P.show().then((r) => { if (r?.inloggning) setTimeout(() => P.signIn().then((x) => { inloggad = !!x?.inloggad; varv(); }).catch(() => {}), 4000); }).catch(() => {}); },
};
