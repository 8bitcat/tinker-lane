# Tinker Lane – överlämning

Uppdaterad 2026-12-15 21:35 av sessionen tinker-lane-f0.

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
  - **Bygget** körs i byggkön som bygg:121 (job-000167), fristående under `jobb.mjs kor`, **PID 109252**, startat 21:34.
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
