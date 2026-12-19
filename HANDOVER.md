# Tinker Lane – överlämning

Uppdaterad 2026-12-19 av sessionen «Tinker Lane väckt» (rapporten och alla 34 förslag).

## Läget nu
Inget arbete pågår, och inga loopar, vakter eller köjobb körs. Det enda som återstår är att Apple granskar.

## Klart
- **Rapport:** https://kingensdator.taildec823.ts.net/rapport/tinker-lane/ (källa `D:\GamesProjects\kontrolltorn\app\rapporter\tinker-lane\index.html`). Alla förslag är bockade: framsteg 34/34. p7 hoppades över eftersom det ändrar priset på ett köp som redan är ute.
- **1.2 (bygge 4)** är inskickat till App Review med AFTER_APPROVAL, inskick `692e7605`.
  - Nytt namn (NAMNVAL): «Fix It Shop: Cozy Repair Game» på en-US och sv.
  - Undertitel på en: «Restoration story simulator». sv behåller «Mysig lagningsverkstad».
  - Nya butiksbilder med rubrik görs med `tools/storebilder.mjs`.
  - TestFlight: IN_BETA_TESTING, Carl INSTALLED.
  - Likhetskollen gav högst 22 %.
- **In-App Event «Vinterveckan på gatan»:** id `6849453812`, inskick `1399d849`. Publiceras 20 dec och pågår 21 dec–7 jan. Verktyget är `asc/asc-event.mjs` och bilderna görs med `tools/event-bilder.mjs`.
- **Självuppdateringar** (`tools/slapp.mjs`), alla bekräftade på Pages:

  | Version | Innehåll |
  |---|---|
  | 1.0.7 | Veckans önskemål |
  | 1.0.8 | Stjärnor och dricks, boken «Lagade saker» |
  | 1.0.9 | Åtta nya saker |
  | 1.0.10 | Hälsa på kompisar och ge guldlim i gåva (servern deployad, version 727a29b9) |
  | 1.0.11 | Hamnen: sex butiker, fyra bybor, fyra saker |

- **Servern** skickar nu rätt pushtext för vänner. Innan kom texten från ett annat spel.

## Väntar på
- **Apple:** granskning av 1.2 (692e7605) och av eventet (1399d849).

## Nästa steg när tornet väcker mig
1. När 1.2 är godkänd: starta ett PPO-test där de nya butiksbilderna testas mot de gamla (förslag p5). Det kräver en godkänd version.
2. Kolla att eventet går live den 20 dec.
3. Blir något avvisat: läs Apples svar, rätta och skicka in igen enligt `D:\GamesProjects\APPLE-FEL.md`.

## Öppna frågor
- Påminnelsen «kom tillbaka efter 3 dagar» är avstängd, eftersom cron behövs och servern ska hålla sig på gratisnivån. Den kan slås på bara om Carl säger ja till en ny kostnad.
- `server/test.mjs` misslyckas därför på just det testet. Det är väntat och inget fel.

## Bevis
- BESLUT.md har en rad per del, med versioner och prov.
- Git: taggarna v1.0.7–v1.0.11, och commiten 40f3e9e är den senaste före den här filen.
- Prov: `tools/guideprov.mjs` och `tools/stegprov` (med `--drag`) gav 0 fel per version, liksom spelprovet.
