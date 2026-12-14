// Delning: bara inbjudan med kompiskoden (spelet har ingen resultatbild att dela).
import { L } from './i18n.js';

export async function shareInvite(link, code) {
  const msg = L(['Come and visit my workshop in Tinker Lane! My friend code: {0}', 'Kom och hälsa på i min verkstad i Tinker Lane! Min kompiskod: {0}'], code);
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try { if (P?.Share) await P.Share.share({ text: msg, url: link }); else if (navigator.share) await navigator.share({ text: msg, url: link }); else await navigator.clipboard?.writeText(msg + ' ' + link); return true; } catch { return false; }
}
