// Delningsbilden för dagens isutmaning: boet med stjärnorna och avståndet, utan att visa hur man kastade.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars med webbvyns navigator.share.
import { PAL, rect, disc, spr } from './gfx.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow } from './state.js';
import { APP_STORE_ID } from './config.js';

export function shareText(r) {
  const st = '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0));
  const cm = r.best == null ? '–' : Math.round(r.best * 6) + ' cm';
  return L(['Tinker Lane – daily ice #{0}\n{1}  {2} from the button\nCan you get closer?', 'Tinker Lane – dagens is #{0}\n{1}  {2} från mitten\nKommer du närmare?'], r.n, st, cm) + `\nhttps://apps.apple.com/app/id${APP_STORE_ID}`;
}
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  rect(c, 0, 0, W, H, PAL.ink1);
  for (let i = 0; i < 40; i++) rect(c, (i * 53) % W, (i * 31) % 90, 1, 1, PAL.ice2);
  rect(c, 0, 120, W, 96, PAL.snow);
  text(c, 'TINKER LANE', W / 2, 10, { align: 'c', scale: 2, color: PAL.snow, outline: PAL.ink0 });
  text(c, L(['Daily ice #{0}', 'Dagens is #{0}'], r.n), W / 2, 34, { align: 'c', color: PAL.gold1 });
  // boet
  const cx = W / 2, cy = 96;
  disc(c, cx, cy, 33, PAL.ink0); disc(c, cx, cy, 32, PAL.blue1); disc(c, cx, cy, 21, PAL.white); disc(c, cx, cy, 11, PAL.berry1); disc(c, cx, cy, 3, PAL.white);
  if (r.best != null) { const d = Math.min(30, r.best) * 1.05; disc(c, cx + d * 0.6, cy - d * 0.8, 6, PAL.ink0); disc(c, cx + d * 0.6, cy - d * 0.8, 5, PAL.ice4); rect(c, cx + d * 0.6 - 1, cy - d * 0.8, 4, 2, PAL.red1); }
  for (let i = 0; i < 3; i++) text(c, i < r.stars ? '★' : '☆', W / 2 - 30 + i * 22, 140, { color: i < r.stars ? PAL.gold2 : PAL.ice3, scale: 2, outline: PAL.ink0 });
  text(c, r.best == null ? L(['No stone in the house', 'Ingen sten i boet']) : L(['{0} cm from the button', '{0} cm från mitten'], Math.round(r.best * 6)), W / 2, 166, { align: 'c', color: PAL.ink1 });
  const sn = streakNow();
  if (sn > 1) text(c, L(['{0} days in a row', '{0} dagar i rad'], sn), W / 2, 180, { align: 'c', color: PAL.red2 });
  text(c, L(['Can you get closer?', 'Kommer du närmare?']), W / 2, 196, { align: 'c', color: PAL.grn3 });
  spr(c, 'frog', 12, 192, { f: 4 }); spr(c, 'frog', W - 28, 192, { f: 4, flip: true });
  const big = document.createElement('canvas'); big.width = W * 5; big.height = H * 5;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(k, 0, 0, W * 5, H * 5);
  return big;
}
export async function shareResult(r) {
  const cv = shareCanvas(r), msg = shareText(r);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try {
    if (P?.Filesystem && P?.Share) {
      const data = cv.toDataURL('image/png').split(',')[1];
      const f = await P.Filesystem.writeFile({ path: 'tinkerlane-ice.png', data, directory: 'CACHE' });
      await P.Share.share({ text: msg, files: [f.uri] });
      return true;
    }
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'tinkerlane-ice.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ text: msg, files: [file] }); return true; }
    if (navigator.share) { await navigator.share({ text: msg }); return true; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tinkerlane-ice.png'; a.click();
    return true;
  } catch { return false; }
}
export async function shareInvite(link, code) {
  const msg = L(['Curl with me in Tinker Lane! My club code: {0}', 'Spela curling med mig i Tinker Lane! Min klubbkod: {0}'], code);
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try { if (P?.Share) await P.Share.share({ text: msg, url: link }); else if (navigator.share) await navigator.share({ text: msg, url: link }); else await navigator.clipboard?.writeText(msg + ' ' + link); return true; } catch { return false; }
}
