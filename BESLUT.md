# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 2026-12-23 – 1.0.14 Balansrundan (balansagenten, gren balans)
- **Mätt i 1.0.13:** en van spelare (20 min om dagen) öppnade alla 20 butiker på 12 dagar, och nio av tio köp låg upp till 19 minuter isär.
- **Renoveringen i delar:** en del per ungefär åtta lagningar. Summan är butikens gamla pris, och reservdelarna behövs bara till sista delen. Alla delar som är redo betalas i ett tryck.
- **Hamnen och Stationen räcker längre för nya spelare:** 34–90 lagningar per butik i stället för 22–45. De åtta första butikerna är oförändrade. Den som redan har lagat något behåller de gamla kraven (`gammal` i sparningen).
- **Första lagningen är kortare:** en skruv, en oljedroppe och två dammfläckar.
- **Ärligare butik:** nedräkningen på Startpaketet, «Populärast» och «Bäst värde» är borta. Allt för 249 kr kostar mer än de andra köpen tillsammans, så «Bäst värde» stämde inte. Högst ett erbjudande per spelpass, och Startpaketet först.
- **Inget straff för en missad dag:** 20 % extra i gåvan gäller från tredje speldagen och försvinner aldrig. Kvällsnotisen om att lampan slocknar är borttagen.
- **Mätning:** `js/balans8.js` skickar öppnad butik, slut på mynt och inget kvar att köpa.
- **Kvar:** mynten räcker till mycket mer än det som finns att köpa efter dag 4. Det kräver mer inredning.

## 14 dec
- 2026-12-14 Namnet var redan reserverat: Tinker Lane, Apple ID 6846817380, bundle-id io.eightbitcat.tinkerlane. Ingen ny app skapas.
- 2026-12-14 Motorn: konceptet nämner Cafe Tycoon (kö, betalning, sparande, köp, notiser) och Farm Dreams (dagsrytm). Appskalet tas i stället från Pebblepond Curl, samma konceptfabrik, som redan gått hela vägen till inskick 14 dec: köp (StoreKit 2), notiser, stats8, betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux) och ASC-verktyg. Kundkön, dagsrytmen och lagningsmomenten skrivs nya för Tinker Lane. Logiken återanvänds, utseendet ritas nytt (grundregel 1).
- 2026-12-14 Grafiken pixlas i koden (sprites som teckenrader, som Pebblepond och Quillmoor). Grafikkortskön är ~15 jobb lång (många timmar), och konceptet har redan 16×16-skisser. Ljud och musik görs av lokal AI via kön; spelet har inbyggda toner tills dess och AI-ljudet går ut som självuppdatering (Carls appvakt 14 dec 11:44: «skicka in nu och släpp det som självuppdatering»).
- 2026-12-14 Stående läge, canvas i heltalsskala, iPhone och iPad. Språk i 1.0: engelska och svenska.
- 2026-12-14 (ASC-agenten) Push Notifications påslaget på App ID:t io.eightbitcat.tinkerlane (bundleIdCapabilities), så att bygget med aps-environment inte får ITMS-90163.
- 2026-12-14 (ASC-agenten) App Privacy publicerad, samma som Pebblepond: GAMEPLAY_CONTENT + USER_ID (appens funktion, inte kopplat; kompiskoden mot tinkerlane.8bitcat.io) och PRODUCT_INTERACTION + DEVICE_ID (Analytics, inte kopplat; stats8). Ingen spårning.
- 2026-12-14 (ASC-agenten) DSA: traderAppOverride = false (som Pixelcity och Pebblepond), så att appen syns i EU. Sverige står nu som available (CANNOT_SELL + AVAILABLE_FOR_SALE_UNRELEASED_APP, samma som Pebblepond före släpp).
- 2026-12-14 (ASC-agenten) Kategori Spel → Simulering + Casual. Åldersgräns 4+ (alla 26 fält satta uttryckligen). Inget tredjepartsinnehåll. Gratis, basland Sverige, 174 länder, Kina (CHN) otillgänglig, nya länder automatiskt. Släpps efter godkännande (AFTER_APPROVAL).
- 2026-12-14 (ASC-agenten) Undertitel: «Cozy Repair Shop Stories» / «Mysig lagningsverkstad». Sökord en: fix it, restoration, workshop, pixel, relaxing, mend, village … (99 tecken), sv: laga, reparera, verkstad … (100 tecken). Inga andra spels namn eller varumärken i texterna.
- 2026-12-14 (ASC-agenten) Integritets-URL https://8bitcat.github.io/tinker-lane/privacy.html, support …/support.html, marknad …/ (som Pebblepond). Sidorna måste ligga ute på GitHub Pages före inskick.
- 2026-12-14 (ASC-agenten) Köpens pris: Sverige som basland och exakt konceptets kronpris, eftersom USA som basland bara ger 19/29/39/49 kr och 22 kr inte finns där. Startpaket NON_CONSUMABLE 22 kr = $1.99 (ASC 6847087066), Extra arbetsbänk NON_CONSUMABLE 29 kr = $1.99 (6847087098), Verktygslådan NON_CONSUMABLE 49 kr = $3.99 (6847087328). Språk en-US + sv, 174 länder utan Kina, Review Notes satta. asc-iap.mjs ändrad därefter.
- 2026-12-14 (ASC-agenten) Granskningsbilden för köpen saknas tills butiken finns: lägg app/store/iap/granskning.jpg (iPhone, JPEG 1242×2208) och kör `node asc/asc-iap.mjs allt`. Köpen står som MISSING_METADATA till dess.
- 2026-12-14 (ASC-agenten) Granskningsnoterna (1–7) beskriver: ingen inloggning, start direkt i första lagningen med en guide som går att hoppa över (Settings → «How to play»), SHOP i flikraden längst ner på verkstadsskärmen, de tre köpen, frivillig kompiskod, notiser, anonym statistik, inga annonser, ingen ATT. Spelsessionen rättar knappnamnen om de ändras och kör `node asc/asc-app.mjs granskning`.
- 2026-12-14 · 14 sorters saker i 1.0 i stället för konceptets ~40: varje sak har egna handgrepp och egen ritning, och fler kommer som uppdateringar.
- 2026-12-14 · Bybornas röster blir korta «mummel» från Stable Audio i stället för Orpheus-tal: spelet har ingen inspelad dialog, texten bär berättelsen.
- 2026-12-14 · Kunderna begränsas per speldag (3, 4 från dag 4, 5 med Extra arbetsbänk), inte per riktig dag: «Stäng för kvällen» ger nästa dag direkt, svit och gåva följer riktiga dagar.
- 2026-12-14 · Bänken ritas förstorad (×1,4–2,4, hela skärmpunkter) så att handgreppen blir stora nog för ett finger.
- 2026-12-14 · Typsnittet återanvänds från Pebblepond Curl (eget pixeltypsnitt, inget licensproblem).
- 2026-12-14 · Spelet skickas in med syntljud; AI-musiken och AI-ljuden (GPU-kön, gpu:36) kommer som självuppdatering 1.0.1 (Carls appvakt-regel 14 dec 11:44).
- 2026-12-14 · Kom tillbaka-push från servern är avstängd (crons = []): kontot har nått gratisnivåns 5 cron-triggers; appens lokala påminnelser efter 3 och 7 dagar gör samma sak.
- 2026-12-14 · Appikonen: den lagade väckarklockan på bänken under lampan, med en skruvmejsel, ritad med spelets egen kod.
- 2026-12-14 · 1.0 bygge 1 byggt hemma (xtool, inskickskoll 0 fel; varningen om iPad gäller inte, iPad 13"-bilderna finns), VALID, IN_BETA_TESTING i Intern. Carl INVITED, så inbjudan skickades igen.
- 2026-12-14 · Inskickad till App Review 12:26 UTC med alla tre köpen, AFTER_APPROVAL, inskick 4cfc7ca4-200b-401f-85d2-cd9fda584a4d. Ingen granskningsfilm: spelet är enkelt och noterna beskriver varje knapp.
- 2026-12-15 · Delningen och Fler spel (tornet 01:24): delningen ger https://apps.apple.com/app/id6846817380 med kompiskoden i texten (flerspel8.dela), och Fler spel läser appar.8bitcat.io. Den inbyggda listan är bara reserv utan nät och har bara spel (Momiji, Strength Stretching, Pixelskolan och Elprisprognos borttagna). Släppt som självuppdatering 1.0.1, inget nytt bygge: ingen ändring i app/, och utan @capacitor/share faller delningen till navigator.share, som fungerar i WKWebView. 1.0 ligger kvar hos Apple. AI-ljudet blir 1.0.2.
- 2026-12-15 · Grafiken omritad i Drömgården-stilen (Carl: «rätt pixel stil som vi har sagt»). Det är regeln i pixelstil.md, och därför ritas allt i kod, inte med en bildmodell. Ändrat:
  - En pixelstorlek överallt: bänken ritar saken i full upplösning (c.__z) i stället för att förstora en liten bild.
  - Varm palett ur Drömgårdens ramper.
  - Sel-out-kontur och ljuskant/skuggzon på allt som är föremål eller figur (selout i gfx.js).
  - Platt sken, platt smuts och läder utan brus.
  - Panelvägg, brädbänk och kullerstensgata.
  - Husen med tegeltak, spröjsade fönster, blomlådor och lykta.
  - Pergamentrutor med hörnprydnader, trä i band och knappar med läpp.
  Utgivning: släppt som självuppdatering 1.0.2. Appikonen och butiksbilderna ligger i själva bygget och följer i nästa riktiga version, tillsammans med AI-ljudet.
- 2026-12-15 · AI-ljudet (gpu:36) är klart: 2 låtar och 31 ljud. Ljudsteget hängde två gånger. Första gången tog ett annat jobb låset. Andra gången hängde starten, troligen modellens nätkoll, så omkörningen gjordes med HF_HUB_OFFLINE=1. Alla 33 filer avkodas i Chrome (tools/ljudprov.mjs). Släppt som självuppdatering 1.0.3 (96f94ec).
- 2026-12-15 · Version 1.1 innehåller ikonen, startbilden och butiksbilderna i Drömgården-stilen och har ljudet inbyggt. Den byggs hemma (bygg:120) och skickas in med AFTER_APPROVAL. Inga nya köp, och texterna är oförändrade utom What's New.
- 2026-12-16 · Ljudet på iPhone (LJUDFIX-16-DEC, Carl: «superprio»): Capacitors filserver svarar ljudfiler med status 0, och den gamla raden kastade bort alla. Rättningen (370b601) är släppt som självuppdatering 1.0.4 (4204e55, Pages bekräftad). Det nya provet tools/status0prov.mjs låtsas vara iPhone: rättningen laddar 31/31 ljud och den gamla raden 0/31. 1.1 byggs om som bygge 3 (bygg:128) så att rättningen finns i själva bygget. Bygge 2 gjordes före rättningen och laddas inte upp. Carl lyssnar på telefonen: två omstarter, där den första hämtar 1.0.4 och den andra kör den.
- 2026-12-16 · 1.1 bygge 3 (bygg:128, job-000174) är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. Butiksbilderna är omuppladdade (6+6+6 per språk). Bygge 3 är kopplat, och 1.1 skickades in till App Review med AFTER_APPROVAL, inskick 70d432af. Köpen är oförändrade. Rekommenderat val: bygge 2 (från före ljudrättningen) används inte.
- 2026-12-19 · Apprapporten (fem flikar) ligger i tornet: https://kingensdator.taildec823.ts.net/rapport/tinker-lane/. De största fynden: guiden stannar efter 3 av 5 steg (räknaren når aldrig 3, så Gatan och gåvan förklaras aldrig och `guide_klar` skickas inte), «+2 om dagen?» ligger under pratbubblan, 28 av 32 knappar är under 44 pt, och 1 nedladdning och 0 kr (8 % av dem som söker öppnar sidan). Det blev 34 förslag. Rekommenderat val, enligt uppdraget: alla byggs, fixar och regelbrott först, sedan resten som självuppdatering. Namnbytet (NAMNVAL) följer med nästa version.
- 2026-12-19 · Självuppdatering 1.0.5 (290a8e3, 7bd034b, Pages bekräftad) bygger rapportens u1–u5, m4, m12, m14, m16, a1–a11 och p2–p4. Guiden går nu igenom alla fem stegen med riktiga tryck och nedtonad skärm. `tools/guideprov.mjs` ger 10/10 på sv och en, och `guide_klar` skickas. Alla tryckytor är minst 44 pt (hit() växer runt mitten) och huvudknapparna 48 pt. Skyltarna står i informationsraden. Nya mätpunkter: butik_oppnad med varifrån, och kop_start, kop_avbrutet och kop_fel per produkt. Startpaketet erbjuds från kvällen dag 2. Rekommenderat val: p7 (belöningsvideo) hoppas över, eftersom den kräver annonsverktyg och ny App Privacy. Bevis: spelprov 4 dagar sv och 3 dagar en, stegprov --drag på alla 14 saker, filmremsor i kontrolltornets rapportmapp frames-efter/. Alla 0 fel.
- 2026-12-19 · Självuppdatering 1.0.6 (Pages bekräftad) innehåller s6 och s1.
  - **s6 Vinterveckan (15 dec–7 jan):** snö i stället för regn och snö på taken. En vintersak kommer om dagen från dag 2: snöglob eller julgransfot, med egna repliker och handgrepp. Vintersakerna ger inget tack-kort och flyttar inte berättelserna framåt. Fem lagade ger vinterlyktan i fönstret, en reservdel och två tuber guldlim. Gatan visar hur många som är lagade.
  - **s1 Inred verkstaden:** sju saker för sammanlagt 2 850 mynt, som syns i verkstaden.
  - Rekommenderat val: In-App Event (p6) för Vinterveckan läggs in i App Store Connect tillsammans med 1.2.
  - Prov: stegprov --drag på de nya sakerna, spelprov, guideprov och ett eget vinterprov. Alla 0 fel.
  - slapp.mjs pushar nu med tools/push.sh, eftersom det aktiva gh-kontot var carlpalsson och pushen till 8bitcat gav 403.

## 2026-12-19 – 1.2 inskickad: nytt namn och nya butiksbilder (rapportens p1 och p5)
- **p1 Namnbyte enligt NAMNVAL:** «Fix It Shop: Cozy Repair Game» på en-US och sv (namnet var engelskt på båda). Undertiteln
  blir «Restoration story simulator» på en-US. Den svenska behåller «Mysig lagningsverkstad», och det är mitt rekommenderade val.
  Bundle-id och SKU är oförändrade. Gatan i spelet heter fortfarande Tinker Lane.
- **p5 Butiksbilder:** sex bilder med rubrik i spelets färger och handgreppen först: «Laga med fingrarna», «Varje sak har en
  berättelse», «Tänd hela gatan», guldfog, radion och den inredda verkstaden. Datumet är satt före Vinterveckan, så att bilderna
  håller hela året. PPO-test startar när 1.2 är ute (det kräver en godkänd version).
- **Bygge och inskick:** 1.2 (4) är byggt hemma via byggkön och VALID. TestFlight: IN_BETA_TESTING, Carl INSTALLED.
  Likhetskollen gav högst 22 % (mot Clean Rooms). Inskick 692e7605, AFTER_APPROVAL.

## 2026-12-19 – In-App Event «Vinterveckan på gatan» inskickat (rapportens p6)
- Händelsen 6849453812 (SPECIAL_EVENT) syns från 20 dec, pågår 21 dec–7 jan i 174 länder utan Kina. Djuplänken
  tinkerlane://vinter öppnar appen. Texter på sv och en-US.
- Bilderna (tools/event-bilder.mjs) är utsnitt ur spelets egen grafik i 1×, förstorade ×6 och ×10 utan text: verkstaden med
  vinterlyktan i fönstret och en snöglob på bänken. Verktyget: asc/asc-event.mjs (högst ett anrop per 3 s, respekterar asc-paus).
- Händelsen gick att skicka i ett eget inskick (1399d849) fast 1.2 redan väntar på granskning.

## 2026-12-19 – 1.0.7 Veckans önskemål (rapportens s5)
- Tre mål i veckan (måndag–söndag) väljs efter veckans nummer bland de mål som går att nå med spelarens verktyg: klockor,
  specialbeställningar, en ny butik, tio lagningar, leksaker, musiksaker, lampor/kameror eller tre öppna dagar.
- Rekommenderat val för priserna: guldlim, reservdel, guldlim (rapporten sa «reservdel eller guldlim»). Priset ges direkt.
- Rutan visas själv en gång i veckan från dag 3 efter guiden, och finns under Mer → Veckans önskemål (x/3).
- Händelser: onskan_visad, onskan_oppnad, onskan_<mål>, onskan_alla.
- Prov: eget önskemålsprov (tre klockor ger priset, ny vecka ger nya mål), spelprov 4 dagar och guideprov. 0 fel.

## 2026-12-19 – 1.0.8 Stjärnor, dricks och boken «Lagade saker» (rapportens s4)
- Varje lagning får 1–3 stjärnor. Tre stjärnor: klar inom 3 s + 4 s per handgrepp och utan att stå still över 5 s.
  Två: inom dubbla tiden och högst ett sådant stopp. Första lagningen (med handen som visar) ger alltid tre.
- Rekommenderat val för dricksen: 15 % av betalningen, minst 3 mynt, bara vid tre stjärnor. Den syns som «+N dricks» bredvid
  stjärnorna och ingår i «Lämna tillbaka · N».
- Boken under Mer → Lagade saker (n/16) visar varje sak med bästa betyget; olagade saker är skuggor med «?».
- Stjärnorna är ritade i pixelstil (13×13 och 7×7 i boken), inte som textglyf.
- Händelser: stjarnor_1/2/3, dricks, bok_oppnad. Prov: eget stjärnprov (snabb ger 3 och dricks, långsam ger 1), stegprov
  --drag på alla 16 saker, spelprov och guideprov. 0 fel.

## 2026-12-19 – 1.0.9 Åtta nya saker att laga (rapportens s3)
- Skrivmaskin (byt typarm), grammofon (fjädermotor + stämning), jordglob (skruv, olja, damm), spegel (vridtappar och
  glaset), cykelklocka (bucklor, olja, stämning), kaffekvarn (kugge), dockskåp (spikar, gångjärn, löd lamporna) och snurra.
  Alla ritade i kod i spelets stil, med eget lagat läge (grammofonen spelar, jordgloben snurrar, dockskåpet lyser).
- Rekommenderat val: de nya sakerna kommer med återbesöken, inte som nya berättelser, så att inga tack-kort ändras.
  Fyra kräver inga nya verktyg; grammofonen kräver stämgaffel, cykelklocka och snurra hammare, dockskåpet hammare och lödkolv.
- Rättning: snöglob och julgransfot kunde dyka upp som vanliga återbesök utanför Vinterveckan (från 1.0.6). Nu bara via
  Vinterveckans kunder.
- Önskemålen räknar snurra och dockskåp som leksaker och grammofonen som musik.
- Prov: stegprov --drag på de åtta nya (alla steg klara), spelprov 4 dagar. 0 fel.

## 2026-12-19 – 1.0.10 Hälsa på en kompis gata (rapportens s7)
- Varje kompis i Vänner har knappen «Hälsa på». Den visar kompisens senast öppnade butiker (högst fyra, upplysta i
  regnet), «N av 8 butiker öppna», verkstadens inredning, tapeten och hur många saker kompisen lagat.
- «Lämna en tub guldlim»: en gång per kompis och dag. Rekommenderat val: gåvan kostar inte givaren något, så att den
  blir en vana. Mottagaren får tuben nästa gång spelet startar eller kompislistan uppdateras, med rutan «En gåva från en kompis».
- Servern (Cloudflare Worker, gratisnivån) fick kolumnen gata, tabellen gavor och vägarna /gava och /gavor. Kontraktet
  står i server/README.md. Driftsatt version 727a29b9.
- Upptäckt vid driftsättningen: den driftsatta servern skickade kompispushen «… solved today's case with 2 hints» från ett
  annat spel. Koden hade redan Tinker Lanes text, men den hade aldrig driftsatts. Nu går rätt text ut.
- Servertestet: alla nya prov OK. Kvar som förut: «kom tillbaka efter 3 dagar», eftersom cronen är avstängd
  (gratisnivåns gräns, se wrangler.toml).
- Händelser: besok, gava_till_kompis, gava_fran_kompis. Prov: besöksprov mot en låtsasserver (riktigt tryck på gåvoknappen),
  spelprov och guideprov. 0 fel.

## 2026-12-19 – 1.0.11 Hamnen, en andra gata efter fyren (rapportens s2)
- Sex nya butiker ovanför fyren, en i taget efter fyren: Sjöboden, Fiskaffären, Segelmakaren, Tullhuset, Varvet och Krogen
  Ankaret (behöver 22–32 lagningar, kostar 1 300–2 600 mynt och 0–2 reservdelar). På gatan ligger de över vatten med en
  träbrygga, och skylten «Hamnen» (med ett ankare) sitter mellan fyren och hamnen. Före fyren står det
  «Hamnen · öppnar när fyren lyser».
- Fyra nya bybor med tre berättelser var: Fiskar-Greta (Sjöboden), Sjömannen Bo (Segelmakaren), Tullaren Ruth
  (Tullhuset) och Varvsbyggaren Arvid (Varvet).
- Fyra nya saker: skeppsklocka (irgrön av salt tills den är putsad), sextant, fyrlykta (sveper med ljuset när den är lagad)
  och spelur (en dansare snurrar). Önskemålet «Laga 3 klockor» räknar skeppsklocka och spelur.
- Rättning: bybor med lika många besök kom med samma sak samma dag (tre fickur i rad). Nu får de olika saker.
- Prov: stegprov --drag på de fyra nya, hamnprov (gatan, Greta med skeppsklockan), spelprov 4 dagar och guideprov. 0 fel.

## 2026-12-19 – «Bygg om och skicka in» (tornet): expansion E1–E4 och E6 som självuppdatering 1.0.12
- **E1 Stationen:** en tredje gata ovanför hamnen med sex butiker (Stationshuset, Leksaksaffären, Hattmakaren, Biografen, Observatoriet, Grand Hotell). Den öppnar efter Krogen Ankaret. Kravet stiger från 34 till 45 lagningar, och priset från 2 900 till 5 000 mynt plus 1–3 reservdelar. Det blir 20 butiker mot 14 förut (+43 %).
- **E2:** fyra nya bybor med tre berättelser var: konduktör Edvin, leksaksmakaren Alma, maskinisten Sixten och astronomen Iris.
- **E3:** fem nya saker med 6–9 handgrepp, betalt 90–105: stationsur, modellok, gubben i lådan, filmprojektor och teleskop. Fyra samlingar i boken med pris och pokal på hyllan. Ny inredning för mynt (stationsblå tapet, modelljärnväg, ljuskrona) och tre saker som bara finns i köpet Lyxinredningen.
- **E4 – nya köp, i samma inskick som 1.3:** Fem tuber guldlim 10 kr (≤ $0.99), Lyxinredningen 29 kr, Stationspaketet 39 kr och Allt 249 kr (≥ $19.99, märkt «Bäst värde»). Verktygslådan märks «Populärast». Inget köp som redan är ute ändrar pris. Köpen visas i spelet först när App Store har ett pris för dem.
- **E6:** rutan «Nytt på Tinker Lane» visas en gång för den som spelat förut, och «NYTT» visas på flikarna Gatan och Butik och på Stationens skylt.
- **Prov:** stegprov med `--drag` på de fem sakerna, `tools/stationsprov.mjs` (sv och en), spelprov 4 dagar och guideprov. Alla gav 0 fel. Skärmbilder: `shots/sta-*.png`.

## 2026-12-19 kväll – 15 språk, Game Center, nya köp och eventet Stationen (1.0.13 och bygget 1.3)
- **15 språk (grundregel):** spelet finns på en, sv, da, de, es, fi, fr, it, nb, nl, pl, pt, cs, tr och id, och släpptes som självuppdatering 1.0.13. Typsnittet bygger de accentuerade tecknen ur grundbokstaven och ett märke. Versalernas accent ligger ovanför raden, så att inget trycks ihop, och smala i får en egen accent. `tools/sprak.mjs` säger «saknade tecken: inga».
- **Butiken växer med texten:** en köpruta blir högre när beskrivningen tar fler rader (tyska och franska).
- **Butikssidan:** `asc/asc-app.mjs` läser alla 15 språken ur `app/store/sprak/*.md`, och skärmbilderna har rubriker på alla språk (`tools/storebilder.mjs <språk>`). Info.plist anger 15 språk från bygget 1.3.
- **Game Center (bonus och E5):** 14 prestationer på sammanlagt 1 000 poäng och 3 topplistor (lagade saker, butiker, stjärnor), skapade med `asc/asc-gamecenter.mjs` på 15 språk och med bilder ritade i spelets kod. App ID:t har fått Game Center, och signeringsprofilen är gjord om. Knappen «Game Center» syns under Mer först i bygget 1.3.
- **E4:** de fyra nya köpen finns i `asc/asc-iap.mjs` på 15 språk med Sverige som basland: 10, 29, 39 och 249 kr. Granskningsbilden visar de nya köpen. De skapas och skickas med versionen 1.3.
- **E5 – eventet «Stationen öppnar»:** `station26` i `asc/asc-event.mjs` har märket MAJOR_UPDATE och pågår 22 dec–21 jan (syns från 21 dec). Bilderna kommer ur verkstaden med Edvin och stationsuret (`tools/event-station.mjs`) och har ingen text. Rekommenderat val: gatan har lappar med engelsk text, så den används inte. Djuplänken `tinkerlane://station` öppnar gatan vid Stationen.
- **1.3:** byggs hemma (bygg:255) medan 1.2 granskas. 1.2 dras inte tillbaka. Versionen 1.3 skapas och skickas in, med köpen, Game Center och eventet, när 1.2 är godkänd.
- **Likhetskollen före 1.3** (tornet bad om den): högst 16 % mot clean-rooms-pixel (gränsen är 30 %), 1 % mot raingutter-gardens, 0 % mot cozy-merge-bakery-town och 3 % mot pixel-vet. Namnet: alla språk börjar med «Fix It Shop:» enligt NAMNVAL.
- **1.3 inskickad 22 dec** (tornets appvakt): bygge 6 med namnet «Fix It Shop» på telefonen (2.3.8), inskick `4ed7f342`, AFTER_APPROVAL, med de fyra nya köpen och Game Center. Rekommenderade val: bygge 6 i stället för bygge 5, som hade det gamla namnet. Köpen fick butikens priser (10/39/29/249 kr). Bilderna för en-US och sv är desamma som i 1.2, eftersom de inte har ändrats sedan dess. Startprovet (inga kraschrapporter i TestFlight) finns nu i `skicka`.
- **Eventet station26 flyttat** (rekommenderat val): det hann inte skapas före 21 dec, så det syns nu från 23 dec och pågår 24 dec–21 jan (28 dagar). Eventet skickas in först när 1.3 är READY_FOR_SALE (App Store-läget 22 dec), eftersom djuplänken och Stationen inte finns i 1.2:s eget bygge.
- **1.3 ute 22 dec** (Apple 15:47). Eventet station26 skickades direkt, med tiderna oförändrade (synas 23 dec, start 24 dec), inskick `55407603`. E6-pushen: den torra körningen gav 0 mottagare, så inget skickades. Skriptet `tools/nyvarld.mjs` finns för en ny körning. PPO-testet väntar (bonus, inget krav).
- 2026-12-23 · **Omritningen (OMRITNING.md):** all grafik omritad i kod av Opus 5.6 i spelets egen stil. Varje butik har egen form (`js/husen.js`), marken ligger i rader (`js/gata.js`), sakerna i `js/items.js`, byborna i `js/people.js`, ikonerna i `js/ikoner.js`. Handgreppen och träffytorna är oförändrade: `stegprov --drag` klarar alla 33 saker.
- 2026-12-23 · Går ut som självuppdatering 1.0.15 och som version 1.4 med ny ikon och nya App Store-bilder. Game Center-bilderna byts efter godkännandet i ett eget inskick (rekommenderat val, Apples timkvot).
- 2026-12-23 · Butiksbilderna görs bara i 6,9 tum och iPad. De gamla 6,5-tumsbilderna är borttagna ur mappen (finns kvar i git).
- 2026-12-23 · **Balansen:** `krav.mjs tinkerlane` gav 5 av 16 mål, men den mätningen gällde 1.0.13. Balans fixaren har mätt koden i 1.0.14: två små missar är kvar, första belöningen 34 s (mål 30) och något nytt 13 av 14 dagar. Balans fixaren rättar dem i en egen självuppdatering när 1.4 är godkänd. Omritningen ändrar inga siffror.
- 2026-12-23 · **1.4 inskickad:** bygge 7, inskick `2c7ccff7`, AFTER_APPROVAL. Likhetskollen gav högst 14 %, inskickskollen 0 fel, bildkontrollen 180 av 180 bilder. Självuppdateringar väntar tills 1.4 är godkänd.
