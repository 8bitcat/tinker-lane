// E6: «Ny gata öppen!» via tinkerlane-servern. Nyckeln läses ur filen och skrivs aldrig ut.
//   node tools/nyvarld.mjs torr      visar hur många som får pushen (skickar inget)
//   node tools/nyvarld.mjs skicka    skickar på riktigt, varv för varv tills kvar = 0 (högst 20 varv)
import fs from 'node:fs';
const nyckel = fs.readFileSync('C:/Users/palss/.secrets/tinkerlane-test.txt', 'utf8').trim();
const post = async (torr) => {
  const r = await fetch('https://tinkerlane.8bitcat.io/test/nyvarld', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nyckel, torr }) });
  return { status: r.status, ...(await r.json().catch(() => ({}))) };
};
if (process.argv[2] === 'skicka') {
  for (let i = 0; i < 20; i++) {
    const r = await post(false);
    console.log(JSON.stringify(r));
    if (!r.ok || !r.kvar || !r.antal) break;
    await new Promise((ok) => setTimeout(ok, 2000));
  }
} else console.log(JSON.stringify(await post(true)));
