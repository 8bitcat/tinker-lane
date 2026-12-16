# Tinker Lane – överlämning

Uppdaterad 2026-12-16 av sessionen «Tinker Lane väckt».

**16 dec:** ljudrättningen för iPhone (status 0) är släppt som självuppdatering 1.0.4 (4204e55). 1.1 bygge 3 med rättningen är VALID och inskickat till App Review med AFTER_APPROVAL (inskick 70d432af). Det som återstår är Apples beslut och att Carl lyssnar på telefonen. Prov: `tools/status0prov.mjs`. Avsnittet nedan om pausen och bygge 2 är historik.

## Läge
- **App Store:** 1.0 är ute (Apple ID 6846817380, `io.eightbitcat.tinkerlane`).
- **Självuppdateringar** (ingen ny version hos Apple behövs):

  | Version | Innehåll | Commit / tagg |
  |---|---|---|
  | 1.0.1 | delning med riktig App Store-länk, «Fler spel» från appar.8bitcat.io | 24fd9e9 |
  | 1.0.2 | all grafik omritad i Drömgården-stilen | 089c581 |
  | 1.0.3 | AI-musik och AI-ljud: 2 låtar och 31 ljud | 96f94ec, v1.0.3 (bekräftad på Pages) |

- **1.1 (ny version hos Apple):**
  - Innehåll: ny ikon, startbild och butiksbilder i Drömgården-stilen (7b7772a), ljudet inbyggt, What's New på en och sv (9ce53e4).
  - Hos Apple: versionen är skapad (PREPARE_FOR_SUBMISSION). Texter, copyright och AFTER_APPROVAL är satta.
  - **Butiksbilderna** (`asc-app.mjs bilder --om`) avbröts när sessionen startades om. De är kanske inte uppladdade, så kör om.
  - **PAUSAD 22:25** (Carl via tornet: «be dem pausa så vi kan flytta allt»).
    - Bygget **1.1 (2)** är byggt och signerat. Inskickskollen gav 0 fel.
    - Det stannade på steg 7/8, uppladdningen, eftersom WSL föll: Wsl/Service/E_UNEXPECTED. job-000167 står som FAILED, och ingen av mina processer kör längre.
    - **ipa:n är kopierad till Windows:** `TinkerLane-1.1-2.ipa` i repots rot (ignoreras av git). Den finns också i WSL på `~/xt/ut-TinkerLane/TinkerLane.ipa`.
    - **Fortsätt så här, utan WSL:** `node ios-linux/asc-xtool.mjs ladda-upp TinkerLane-1.1-2.ipa 1.1 2 --variant tinkerlane`, sedan `node ios-linux/asc-xtool.mjs bygge 1.1 2 --vanta --variant tinkerlane` tills bygget är VALID.
    - Om ipa:n inte fungerar: bygg om med `bash ios-linux/bygg.sh tinkerlane 1.1 --bygge 2` i byggkön.
    - Respektera `_lock/asc-paus.json` och högst 1 ASC-anrop var 3:e sekund.
  - Bygget körde i byggkön som bygg:121 (job-000167) under `jobb.mjs kor`, PID 109252, startat 21:34.
    - Startskript: `ios-linux/kor-bygg.sh 1.1`. Loggar: `bygg-1.1.log` och `bygg-1.1-kor.log`.
    - Första försöket (21:27) föll eftersom WSL inte startade (HCS_E_CONNECTION_TIMEOUT).
    - Försöket före det (bygg:120) startade aldrig. Start-Process delade upp `bash -c "…"` i flera argument, därför finns kor-bygg.sh.

## Nästa (när bygget är VALID)
1. `node asc/asc-app.mjs bilder --om`. ASC-nyckeln delas av alla sessioner och svarar 429 vid för många anrop. Vänta i så fall 20 minuter.
2. `node asc/asc-testflight.mjs --bundle io.eightbitcat.tinkerlane`: bygget ska stå som IN_BETA_TESTING och Carl som ACCEPTED/INSTALLED.
3. `node asc/asc-app.mjs bygge`, sedan `node asc/asc-app.mjs koll`, sedan `node asc/asc-app.mjs skicka` (AFTER_APPROVAL, utan att fråga).
4. En rad i BESLUT.md. Skicka KLAR med version, bygge och inskicks-id till appstore-oversikt-e8.

## Bevis
- Prov: `tools/prov.mjs`, `tools/spelprov.mjs`, `tools/stegprov.mjs "" sv --drag`, `tools/dela-prov.mjs`, `tools/ljudprov.mjs chrome` (33/33 filer avkodas).
- Bilder: `shots/stil-*.png`, `app/store/skarmbilder/<en|sv>/`, `assets/ui/appicon.png`.
