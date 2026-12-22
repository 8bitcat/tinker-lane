# Tinker Lane (Fix It Shop) – överlämning

Avslutande överlämning 2026-12-22 kl. 10:50 av sessionen kingensdator-elegant-swing (tornets appvakt: skicka in 1.3).
Fönstret stängs. Inget arbete pågår, och inga bakgrundsjobb, vakter eller köjobb körs.

## Läget nu
- **1.3 (bygge 6) väntar på App Review.** Den skickades in 22 dec kl. 10:29 med inskick `4ed7f342-7eaf-42f7-aab8-5b73bc16f6fb` (WAITING_FOR_REVIEW, AFTER_APPROVAL). I samma inskick ligger de fyra nya köpen (guldlim5 10 kr, stationspaket 39 kr, lyxinredning 29 kr, allt 249 kr) och Game Center (14 prestationer, 3 topplistor).
- **1.2 (bygge 4)** är ute (READY_FOR_SALE).
- **Eventet `station26`** («Stationen öppnar 2026», id 6850601546) står som DRAFT med texter och bilder (COMPLETE) på 15 språk. Det är **inte inskickat** och väntar på att 1.3 blir godkänd. Tiderna: synas 23 dec 08:00 UTC, start 24 dec 07:00 UTC, slut 21 jan 22:00 UTC.
- **Självuppdateringar:** 1.0.12 (Stationen) och 1.0.13 (15 språk) är ute.

## Klart
- **Namnet på telefonen är «Fix It Shop»** (regel 2.3.8; Apple avvisade Cargo Boat för att namnet skilde sig, 22 dec). Ändrat i `app/ios/App/App/Info.plist` (CFBundleDisplayName), `ios-linux/variant.sh` (NAMN) och `app/capacitor.config.json`. Bygge 5 har det gamla namnet «Tinker Lane» och används inte.
- **Bygge 1.3 (6)** är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. Inskickskollen gav 0 fel och 1 varning (iPad-bilder, de finns). Startprovet hittade inga kraschrapporter i TestFlight. Likhetskollen gav högst 16 % (mot clean-rooms-pixel; gränsen är 30 %).
- **1.3 i ASC:** namn och undertitel, texter och «Nyheter i versionen» på 15 språk, skärmbilder för 15 språk × 3 storlekar, granskningsuppgifter, bygge 6 och Game Center kopplade.
- **Köpen (E4)** är skapade på 15 språk med butikens priser och utan prisord. De gamla köpens priser är orörda.
- **Game Center-bilderna** för streak_7 och decor_5 (27 st) saknades sedan 19 dec och stoppade första inskicket. Nu är de uppladdade.
- **`asc/asc-app.mjs skicka`** kör nu startprovet: inskicket stoppas om bygget har kraschrapporter i TestFlight (från mobilfabriken 2bc103a).

## Väntar på
- **Apple:** granskningen av 1.3 (`4ed7f342`). Tornet väcker sessionen när läget ändras.

## Nästa steg (när du väcks)
1. **Om 1.3 är godkänd (READY_FOR_SALE):**
   1. Kolla eventets tider i `asc/asc-event.mjs` (station26). Har de passerat: flytta `publish` till i morgon och `start` till dagen efter (högst 31 dagar till `slut`), och kör `node asc/asc-event.mjs skapa station26`.
   2. Skicka in eventet med `node asc/asc-event.mjs skicka station26`.
   3. **E6:** kör pushen «Ny värld öppen!» till spelare som slutat. Kör först torrt: `POST /test/nyvarld {nyckel, torr: true}` mot tinkerlane-servern, och sedan på riktigt. Nyckeln läses från `C:/Users/palss/.secrets/tinkerlane-test.txt` och skrivs aldrig ut.
   4. **PPO-test** av ikon och skärmbilder (bonus): görs med `asc-ppo.mjs`, kopierad från Santa Surfer.
   5. Skriv ett release-minne och uppdatera den här filen.
2. **Om 1.3 avvisas:** läs avslaget (`node asc/asc-app.mjs inskick`), rätta, bocka av mot `D:\GamesProjects\APPLE-FEL.md` och skicka om med `node asc/asc-app.mjs skicka` (det skickar om det avvisade inskicket). Gäller avslaget ett köp eller Game Center: rätta i `asc-iap.mjs` eller `asc-gamecenter.mjs`.
- Högst två inskick får vänta samtidigt (App Store-läget). Kör ingen vänteloop.

## Öppna frågor
- Påminnelsen «kom tillbaka efter 3 dagar» är avstängd. Den behöver cron, och servern ska hålla sig på gratisnivån. Den slås på bara om Carl säger ja till en ny kostnad. `server/test.mjs` misslyckas därför på just det testet, och det är väntat.

## Bevis
- **Git:** 7b63f30 (namnet), 69bd954 (startprovet), f81cb9e och 85d6782 (1.3 inskickad, eventets tider). Tidigare: 507f8ad (Stationen), b463ae6 (språken och servern), 31f0818 (typsnitt, Game Center, köp), e53d0a6 (1.0.13), 08662be (eventet).
- **Loggar i mappen** (ignoreras av git):
  - `bygg-1.3-6.log`: bygge 6 VALID, `Info.plist ok … Fix It Shop`, inskickskollen.
  - `asc-bilder-1.3.log`: skärmbilderna.
  - `asc-iap-1.3.log`: köpen.
  - `gc-bilder-1.3.log`: Game Center-bilderna.
  - `skicka-1.3.log`: inskicket.
  - `asc-event-station26.log`: eventet.
- **BESLUT.md** har de rekommenderade valen: bygge 6 i stället för 5, att eventet flyttades och att det väntar på 1.3.
- **Läget i ASC:** `node asc/asc-app.mjs koll`, `node asc/asc-app.mjs inskick`, `node asc/asc-event.mjs lage`, `node asc/asc-iap.mjs lista`.
