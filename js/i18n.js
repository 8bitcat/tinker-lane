// Språk: 15 språk (1.3). All text i spelet är par [engelska, svenska]; L() väljer. Övriga språk slås upp i js/lang.js
// med den engelska texten som nyckel (byggs av tools/sprak.mjs ur lang/<kod>.json). Saknas en text visas engelskan.
// {0}, {1} byts mot argument.
import { TR } from './lang.js';

export const LANGS = ['en', 'sv', 'da', 'de', 'es', 'fi', 'fr', 'it', 'nb', 'nl', 'pl', 'pt', 'cs', 'tr', 'id'];
// språkens egna namn (väljaren i Mer)
export const LANG_NAMES = { en: 'English', sv: 'Svenska', da: 'Dansk', de: 'Deutsch', es: 'Español', fi: 'Suomi', fr: 'Français', it: 'Italiano', nb: 'Norsk', nl: 'Nederlands', pl: 'Polski', pt: 'Português', cs: 'Čeština', tr: 'Türkçe', id: 'Indonesia' };
const KEY = 'tinkerlane.sprak';
// enhetens språk → spelets språk (no/nn/nb → nb, pt-PT och pt-BR → pt, in → id)
export function fromLocale(s) {
  const l = String(s || '').toLowerCase().replace('_', '-');
  const b = l.split('-')[0];
  if (b === 'no' || b === 'nn' || b === 'nb') return 'nb';
  if (b === 'in') return 'id';
  return LANGS.includes(b) ? b : null;
}
function pick() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (LANGS.includes(q)) return q; } catch { /* ok */ }
  try { const s = localStorage.getItem(KEY); if (LANGS.includes(s)) return s; } catch { /* ok */ }
  const list = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || ['en'];
  for (const n of list) { const l = fromLocale(n); if (l) return l; }
  return 'en';
}
export let LANG = typeof window !== 'undefined' ? pick() : 'en';
export function setLang(l) { LANG = LANGS.includes(l) ? l : 'en'; try { localStorage.setItem(KEY, LANG); } catch { /* ok */ } }
export function nextLang() { setLang(LANGS[(LANGS.indexOf(LANG) + 1) % LANGS.length]); }
export function L(p, ...a) {
  let s;
  if (!Array.isArray(p)) s = String(p ?? '');
  else if (LANG === 'sv') s = p[1];
  else if (LANG === 'en') s = p[0];
  else s = TR[LANG]?.[p[0]] ?? p[0];
  a.forEach((v, i) => { s = s.split(`{${i}}`).join(String(v)); });
  return s;
}
