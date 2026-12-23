# Tinker Lane (Fix It Shop) – överlämning
Uppdaterad 2026-12-23 kl. 17:50 av sessionen tinker-lane-f1. Inget arbete pågår och inga bakgrundsjobb körs. Väntar på Apple: 1.4 (`2c7ccff7`) och eventet station26 (`55407603`).

## Omritningen 23 dec (nyast)
- **All grafik är omritad i kod** och ute som självuppdatering **1.0.15**. Före och efter: https://kingensdator.taildec823.ts.net/rapport/tinker-lane-omritning/
- **1.4 (bygge 7)** med ny appikon och nya App Store-bilder är inskickad 23 dec 17:46, inskick `2c7ccff7`, AFTER_APPROVAL. Bygget ligger i TestFlight.
- **App Store-bilderna och ikonen byts hos kunderna den dag 1.4 går ut.** Skriv datumet här då. Siffrorna före och efter går inte att jämföra rakt av.
- **Kvar efter godkännandet av 1.4:** Game Center-bilderna (ritade, `app/store/gamecenter/`) laddas upp i ett eget inskick med `node asc/asc-gamecenter.mjs`.
- **Eventet station26** visar den gamla grafiken. Det rörs inte medan det granskas eller pågår.
- **Filer:** `js/rita.js` (ritverktyg), `js/items.js` (sakerna), `js/people.js`, `js/ikoner.js`, `js/husen.js` (butikerna), `js/gata.js` (marken), `js/workshop.js`, `js/screens.js`, `js/ui.js`. Bilder: `node tools/omritning.mjs prov <regex> <språk>`.
- **Balansen:** två små missar kvar efter 1.0.14 (första belöningen 34 s, något nytt 13 av 14 dagar). «balans fixaren» rättar dem på main som egen självuppdatering när 1.4 är godkänd.

## Läget 22 dec
- **1.3 (bygge 6) är ute i App Store** (READY_FOR_DISTRIBUTION 22 dec, inskick `4ed7f342`). De fyra nya köpen (guldlim5 10 kr, stationspaket 39 kr, lyxinredning 29 kr, allt 249 kr) och Game Center (14 prestationer, 3 topplistor) är godkända.
- **Eventet `station26`** («Stationen öppnar 2026», id 6850601546) skickades till App Review 22 dec, inskick `55407603`. Det syns från 23 dec 08:00 UTC och pågår 24 dec 07:00 – 21 jan 22:00 UTC.
- **E6-pushen «Ny gata öppen!»:** den torra körningen 22 dec gav 0 mottagare. Ingen spelare med pushtoken har varit borta i 2 dagar utan att redan ha fått den, så inget skickades.
- **Självuppdateringar:** 1.0.12 (Stationen) och 1.0.13 (15 språk) är ute. Ingen ändring väntar.

## Klart
- **1.3:** bygge 6 heter «Fix It Shop» på telefonen (2.3.8). Det har texter och skärmbilder på 15 språk, fyra nya köp med butikens priser och Game Center, och är godkänt och ute.
- **Före inskicket:** inskickskollen gav 0 fel, startprovet hittade inga kraschrapporter i TestFlight, likhetskollen gav högst 16 %, och Carl stod som INSTALLED i TestFlight.
- **Eventet station26:** skapat på 15 språk med bilder och inskickat efter att 1.3 kom ut.
- **E6:** torrkörd. Skriptet `tools/nyvarld.mjs` finns för nya varv.
- **Startprovet** körs i `asc/asc-app.mjs skicka`.

## Väntar på
- **Apple:** granskningen av eventet station26 (`55407603`). Tornet väcker sessionen när läget ändras.

## Nästa steg
1. **Avvisas eventet:** läs avslaget och rätta texten eller bilderna i `asc/asc-event.mjs` eller `app/store/event/station26`. Har tiderna passerat: flytta `publish` och `start` framåt (högst 31 dagar till `slut`). Kör sedan `skapa station26` och `skicka station26`.
2. **E6 igen** när några dagar har gått, efter 1.3: `node tools/nyvarld.mjs torr`. Ger den mottagare: `node tools/nyvarld.mjs skicka`. Varje spelare får pushen bara en gång (kolumnen `nyv`).
3. **PPO-test** av skärmbilderna (gratis, bonus): kopiera `asc-ppo.mjs` från Santa Surfer. En alternativ ikon måste ligga i bygget, så ett ikontest kräver ett nytt bygge.
4. **Nästa version:** Väntar en version på granskning medan något nytt blir klart, bygg det till TestFlight med nästa byggnummer (`ios-linux/bygg.sh`) och kör `asc-testflight.mjs`. Koppla aldrig om bygget i den version som granskas.

## Öppna frågor
- Påminnelsen «kom tillbaka efter 3 dagar» är avstängd. Den behöver cron, och servern ska hålla sig på gratisnivån. Den slås på bara om Carl säger ja till en ny kostnad. `server/test.mjs` misslyckas därför på just det testet, och det är väntat.

## Bevis
- **Git:** ac367f5 (eventet inskickat, `tools/nyvarld.mjs`), 7b63f30 (namnet), 69bd954 (startprovet), f81cb9e och 85d6782 (1.3 inskickad, eventets tider). Tidigare: 507f8ad (Stationen), b463ae6 (språken och servern), 31f0818 (typsnitt, Game Center, köp), e53d0a6 (1.0.13), 08662be (eventet).
- **Loggar i mappen** (ignoreras av git):
  - `bygg-1.3-6.log`: bygge 6 VALID, `Info.plist ok … Fix It Shop`, inskickskollen.
  - `asc-bilder-1.3.log`: skärmbilderna.
  - `asc-iap-1.3.log`: köpen.
  - `gc-bilder-1.3.log`: Game Center-bilderna.
  - `skicka-1.3.log`: inskicket.
  - `asc-event-station26.log`: eventet skapat.
  - `asc-event-skicka.log`: eventet inskickat (`55407603`).
- **BESLUT.md** har de rekommenderade valen: bygge 6 i stället för 5, att eventet flyttades och att det väntar på 1.3.
- **Läget i ASC:** `node asc/asc-app.mjs koll`, `node asc/asc-app.mjs inskick`, `node asc/asc-event.mjs lage`, `node asc/asc-iap.mjs lista`.
