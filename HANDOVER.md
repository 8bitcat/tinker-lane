# Tinker Lane – överlämning

Uppdaterad 2026-12-15 14:57 av sessionen tinker-lane-f0.

## Läge
- **App Store:** 1.0 är ute (Apple ID 6846817380, `io.eightbitcat.tinkerlane`).
- **Självuppdatering:**
  - 1.0.1: delning med riktig App Store-länk, och «Fler spel» från appar.8bitcat.io.
  - 1.0.2: all grafik omritad i Drömgården-stilen (089c581, taggen v1.0.2).
- **AI-ljud (gpu:36 / job-000057):** körs fristående via jobbsystemet.
  - **PID 121968** (`bash tl_kedja.sh`, startad 14:54). Kedjan fick sin tur 18:16.
    - `kor`-försöket (PID 52996) föll med `spawn C:\Program ENOENT`, eftersom sökvägen till bash har mellanslag. Använd `C:\PROGRA~1\Git\bin\bash.exe` nästa gång.
    - Jobbet är taget med `jobb.mjs ta gpu:36 --pid 121968`. En vakt i sessionen skickar `puls` var 5:e minut.
    - santa_kor har en egen stoppvakt som avbryter ett steg efter 10 minuter utan aktivitet.
  - Loggar: `D:\GamesProjects\ai-ljud\ut-tl-kor.log`, `ut-tl-kedja.log`, `ut-tl-sfx.log`.
  - Klart: 2 låtar och 18 av 31 ljud. Kedjan hoppar över färdiga filer.
  - Första körningen avbröts 14:51 (rc=124). Strength Stretching (gpu:50) tog låset, och vårt jobb stod still. gpu:50 ska inte stoppas.

## Nästa
1. När kedjan är klar:
   - `cd D:/GamesProjects/ai-ljud && venv-ace/Scripts/python.exe tl_valj.py auto`
   - prova att ljuden spelas i spelet
   - `node tools/slapp.mjs 1.0.3 "AI-musik och ljud"`, sedan `bash tools/push.sh origin main` och `bash tools/push.sh origin v1.0.3`
   - en rad i BESLUT.md
2. Version 1.1 (byggs hemma):
   - ny appikon i Drömgården-stilen (tools/ikon.mjs)
   - nya butiksbilder (tools/storebilder.mjs)
   - ljudet med i bygget
   - byggkön (`_lock/BYGGKO.md`), sedan TestFlight: `asc-testflight.mjs`; Carl ska stå som ACCEPTED/INSTALLED
   - skicka in med AFTER_APPROVAL
3. Svara appstore-oversikt-4e med «KLAR» och den här filen när 1.1 är inskickad.
