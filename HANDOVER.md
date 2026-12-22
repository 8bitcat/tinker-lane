# Tinker Lane (Fix It Shop) – överlämning

Uppdaterad 2026-12-19 kl. 21 av sessionen kingensdator-lucky-tarjan, uppdraget «Bygg om Fix It Shop» (start-1797699858345.txt).

## Läget nu
- **1.2 (bygge 4)** väntar fortfarande på App Review (WAITING_FOR_REVIEW, inskick `692e7605`). Den dras inte tillbaka.
- **Bygget 1.3 (5)** är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. Det har Stationen, 15 språk, Game Center (plugin + rättighet) och djuplänken till Stationen.
- **Självuppdateringar:** 1.0.12 (Stationen: E1–E4, E6) och 1.0.13 (15 språk) är ute.
- **Game Center** är skapat i ASC: 14 prestationer och 3 topplistor på 15 språk, med bilder (`asc/asc-gamecenter.mjs`). Bilderna laddades upp under kvällen, långsamt på grund av tornets ASC-paus.
- **Köpen (E4)** och **eventet «Stationen öppnar» (E5, `station26`)** skapas i ASC av en kedja som körs efter Game Center.
  - Kolla med `node asc/asc-iap.mjs lista` och `node asc/asc-event.mjs lage`.
  - Saknas något: kör `node asc/asc-iap.mjs allt`, `node asc/asc-event.mjs skapa station26` och `node asc/asc-event.mjs bilder station26 app/store/event/station26`.

- **Namnet på telefonen är nu «Fix It Shop» (22 dec, regel 2.3.8, Apple avvisade Cargo Boat för samma sak).** Butiken heter «Fix It Shop: Cozy Repair Game», men bygge 4 och 5 visar «Tinker Lane» under ikonen. Bytt i `app/ios/App/App/Info.plist` (CFBundleDisplayName), `ios-linux/variant.sh` (NAMN → mallens CFBundleDisplayName) och `app/capacitor.config.json` (appName; den inbyggda kopian ignoreras av git och skrivs av `cap sync`). Inga InfoPlist.strings finns. Det har inte byggts för bara det här, så namnet följer med **nästa bygge**. Bygge 5 har fortfarande det gamla namnet: bygg 1.3 (6) innan 1.3 skickas in, i stället för att koppla bygge 5 (inskickskoll.py stoppar annars). Bundle-id, SKU och APPNAMN (SwiftPM-produkten) är oförändrade.

## Nästa steg (i den här ordningen)
1. **Eventet station26:** när bilderna står COMPLETE (`asc-event.mjs lage`), kör `node asc/asc-event.mjs skicka station26`. Det granskas för sig och visas från 21 dec.
2. **När 1.2 är godkänd** (inte före, och 1.2 dras inte tillbaka):
   1. `node asc/asc-app.mjs nyversion 1.3`, sedan `info` (namn och undertitel på 15 språk) och `version` (texter och «Nyheter i versionen» på 15 språk).
   2. `node asc/asc-app.mjs bilder` laddar upp 15 språk × 18 bilder ur `app/store/skarmbilder/<spelspråk>/`. Det tar tid, så kör det i bakgrunden.
   3. Koppla bygge 5: `node asc/asc-app.mjs bygge` (läs funktionen först). Kör sedan `granskning`.
   4. `node asc/asc-gamecenter.mjs koppla 1.3`.
   5. Kör inskickskollen och bocka av mot `D:\GamesProjects\APPLE-FEL.md`.
   6. Skicka in med AFTER_APPROVAL, och lägg de fyra nya köpen (`inAppPurchaseVersion`) i samma reviewSubmission som 1.3. Se `skicka` i asc-app.mjs och APPSTORE-AUTOMATION.md.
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
