# Tinker Lane (Fix It Shop) – överlämning

Uppdaterad 2026-12-22 kl. 10:40 av sessionen kingensdator-elegant-swing (tornets appvakt: skicka in 1.3).

## Läget nu
- **1.3 (bygge 6) är inskickad** 22 dec kl. 10:29 till App Review, inskick `4ed7f342`, WAITING_FOR_REVIEW, AFTER_APPROVAL. I samma inskick ligger de fyra nya köpen (guldlim5 10 kr, stationspaket 39 kr, lyxinredning 29 kr, allt 249 kr) och Game Center (14 prestationer, 3 topplistor).
- **1.2 (bygge 4)** är godkänd och ute (READY_FOR_SALE).
- **Bygge 6** heter «Fix It Shop» på telefonen (regel 2.3.8; Apple avvisade Cargo Boat för att namnet skilde sig, 22 dec). Det är VALID och IN_BETA_TESTING, Carl står som INSTALLED, och TestFlight har inga kraschrapporter. Namnet är bytt i `app/ios/App/App/Info.plist`, `ios-linux/variant.sh` (NAMN) och `app/capacitor.config.json`. Bygge 5 har det gamla namnet och används inte.
- **Före inskicket:** inskickskollen gav 0 fel och 1 varning (iPad-bilder, de finns). Likhetskollen gav högst 16 %. Skärmbilderna finns för 15 språk × 3 storlekar.
- **Game Center-bilderna** för streak_7 och decor_5 (27 st) saknades sedan 19 dec. Apple stoppade inskicket för det, och `asc-gamecenter.mjs bilder` lade upp dem.
- **Självuppdateringar:** 1.0.12 (Stationen) och 1.0.13 (15 språk) är ute.
- **Eventet `station26`** skapades 22 dec med nya tider (synas från 23 dec, start 24 dec, slut 21 jan) men är **inte inskickat**. Det väntar på att 1.3 blir godkänd, se Nästa steg 1.

## Nästa steg (i den här ordningen)
1. **Eventet station26 skickas först när 1.3 står som READY_FOR_SALE** (App Store-läget 22 dec). Innehållet och djuplänken `tinkerlane://station` finns först i 1.3, och högst två inskick får vänta samtidigt. Har tiderna i `asc/asc-event.mjs` (synas 23 dec, start 24 dec) hunnit passera: flytta dem framåt och kör `skapa station26`. Kör sedan `node asc/asc-event.mjs skicka station26`. Ingen vänteloop.
2. **Om 1.3 avvisas:** läs avslaget, rätta, och skicka om med `node asc/asc-app.mjs skicka` (det skickar om det avvisade inskicket).
3. **E6:** när 1.3 är ute, kör pushen «Ny värld öppen!» till spelare som slutat:
   - först torrt: `POST /test/nyvarld {nyckel, torr: true}` mot tinkerlane-servern;
   - sedan på riktigt.
   - Nyckeln läses från `C:/Users/palss/.secrets/tinkerlane-test.txt` och skrivs aldrig ut.
4. **PPO-test** av ikon och skärmbilder (bonus): görs när en version är godkänd, med `asc-ppo.mjs` kopierad från Santa Surfer.

## Klart i det här uppdraget
| Del | Vad | Bevis |
|---|---|---|
| Grundregel 15 språk | spelet, butikstexter, skärmbilder, Game Center, köp och event på en, sv, da, de, es, fi, fr, it, nb, nl, pl, pt, cs, tr och id | `tools/sprak.mjs` → «saknade tecken: inga», `tools/sprakkoll.mjs` OK på alla |
| E1 Stationen | sex butiker, kravet stiger från 34 till 45 lagningar | 1.0.12, `tools/stationsprov.mjs` 0 fel på 8 språk |
| E2 | fyra bybor med tre berättelser var | 1.0.12 |
| E3 | fem saker, fyra samlingar med pris och pokal, ny inredning | 1.0.12, stegprov `--drag` 0 fel |
| E4 | fyra köp (10/29/39/249 kr); gamla priser orörda | `asc/asc-iap.mjs`, granskningsbild `app/store/iap/granskning.jpg` |
| E5 | 14 prestationer, 3 topplistor, eventet station26 | `asc/asc-gamecenter.mjs`, `asc/asc-event.mjs`, `tools/event-station.mjs` |
| E6 | NYTT-märken, rutan «Nytt på Tinker Lane», pushen «Ny värld öppen!» (servern f679e931), Nyheter i versionen på 15 språk | `server/test.mjs` |

## Öppna frågor
- Påminnelsen «kom tillbaka efter 3 dagar» är avstängd. Den behöver cron, och servern ska hålla sig på gratisnivån. Den slås på bara om Carl säger ja till en ny kostnad. `server/test.mjs` misslyckas därför på just det testet, och det är väntat.

## Bevis
- BESLUT.md har en del per steg.
- Git: 507f8ad (Stationen), b463ae6 (språken och servern), 31f0818 (typsnittet, Game Center och köpen), e53d0a6 (1.0.13), 08662be (eventet).
- Bygget: `bygg-1.3.log` (VALID, bygge c3763085).
