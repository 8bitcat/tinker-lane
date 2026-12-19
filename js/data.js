// Speldata för Tinker Lane: verktygen, sakerna att laga, byborna och deras berättelser, butikerna på gatan,
// dagens belöning och «Fler spel». All text är par [engelska, svenska].

// ---------- verktyg: de fyra första finns från början, resten köps för mynt (eller med Verktygslådan) ----------
export const TOOLS = [
  { id: 'mejsel', name: ['Screwdriver', 'Skruvmejsel'], about: ['Screws in, screws out.', 'Skruvar i, skruvar ur.'], cost: 0 },
  { id: 'tang', name: ['Pliers', 'Tång'], about: ['For springs, gears and bulbs.', 'För fjädrar, kugghjul och lampor.'], cost: 0 },
  { id: 'olja', name: ['Oil can', 'Oljekanna'], about: ['One drop where it squeaks.', 'En droppe där det gnisslar.'], cost: 0 },
  { id: 'duk', name: ['Polishing cloth', 'Putsduk'], about: ['Makes old brass shine.', 'Får gammal mässing att glänsa.'], cost: 0 },
  { id: 'hammare', name: ['Tiny hammer', 'Liten hammare'], about: ['Taps out dents in lamps and lanterns.', 'Knackar ut bucklor i lampor och lyktor.'], cost: 80 },
  { id: 'stamgaffel', name: ['Tuning fork', 'Stämgaffel'], about: ['Music boxes and fiddles sing in tune again.', 'Speldosor och fioler spelar rent igen.'], cost: 200 },
  { id: 'symaskin', name: ['Sewing machine', 'Symaskin'], about: ['Teddy bears and umbrellas can be sewn.', 'Nallar och paraplyer kan sys.'], cost: 420 },
  { id: 'lodkolv', name: ['Soldering iron', 'Lödkolv'], about: ['Radios crackle back to life.', 'Radioapparater sprakar till liv igen.'], cost: 600 },
  { id: 'guldlim', name: ['Gold glue kit', 'Guldlim-sats'], about: ['Gold seams for broken china. 2 tubes included.', 'Guldfogar för trasigt porslin. 2 tuber ingår.'], cost: 800 },
];
export const BASE_TOOLS = ['mejsel', 'tang', 'olja', 'duk'];
export const GLUE_COST = 35;   // en tub guldlim i butiken

// ---------- sakerna (ritas i items.js). tools = verktyg som krävs utöver grundverktygen ----------
export const ITEM_INFO = {
  klocka: { name: ['Alarm clock', 'Väckarklocka'], fel: ['A spring has snapped', 'En fjäder har brustit'], tools: [], pay: 40 },
  fickur: { name: ['Pocket watch', 'Fickur'], fel: ['A cog is broken', 'En kugge är trasig'], tools: [], pay: 45 },
  tag: { name: ['Toy train', 'Leksakståg'], fel: ['A wheel is broken', 'Ett hjul är trasigt'], tools: [], pay: 40 },
  kamera: { name: ['Old camera', 'Gammal kamera'], fel: ['The lens is cracked', 'Linsen har spruckit'], tools: [], pay: 50 },
  kompass: { name: ['Compass', 'Kompass'], fel: ['The needle points the wrong way', 'Nålen pekar fel'], tools: [], pay: 45 },
  cykellampa: { name: ['Bicycle lamp', 'Cykellampa'], fel: ['Dented, and the bulb is gone', 'Bucklig, och lampan är trasig'], tools: ['hammare'], pay: 50 },
  lykta: { name: ['Lantern', 'Lykta'], fel: ['Dented, and the wick is burnt out', 'Bucklig, och veken har brunnit ut'], tools: ['hammare'], pay: 45 },
  speldosa: { name: ['Music box', 'Speldosa'], fel: ['The tune is off-key', 'Melodin låter falskt'], tools: ['stamgaffel'], pay: 60 },
  fiol: { name: ['Fiddle', 'Fiol'], fel: ['A string has snapped', 'En sträng har brustit'], tools: ['stamgaffel'], pay: 60 },
  nalle: { name: ['Teddy bear', 'Nalle'], fel: ['The arm came off', 'Armen har lossnat'], tools: ['symaskin'], pay: 55 },
  paraply: { name: ['Umbrella', 'Paraply'], fel: ['Bent and torn', 'Bucklig och riven'], tools: ['symaskin', 'hammare'], pay: 55 },
  radio: { name: ['Radio', 'Radio'], fel: ['Only static: a wire came loose', 'Bara brus: en tråd har lossnat'], tools: ['lodkolv'], pay: 70 },
  tekopp: { name: ['Teacup', 'Tekopp'], fel: ['Broken into pieces', 'Sprucken i bitar'], tools: ['guldlim'], pay: 65, glue: 1 },
  snoglob: { name: ['Snow globe', 'Snöglob'], fel: ['Cloudy, and the base is loose', 'Grumlig, och foten har lossnat'], tools: [], pay: 55, winter: 1 },
  julgransfot: { name: ['Christmas tree stand', 'Julgransfot'], fel: ['Bent and rusty', 'Bucklig och rostig'], tools: ['hammare'], pay: 60, winter: 1 },
  vas: { name: ['Vase', 'Vas'], fel: ['Smashed to pieces', 'Krossad i bitar'], tools: ['guldlim'], pay: 70, glue: 1 },
  skrivmaskin: { name: ['Typewriter', 'Skrivmaskin'], fel: ['A type bar is bent', 'En typarm har böjts'], tools: [], pay: 55 },
  grammofon: { name: ['Gramophone', 'Grammofon'], fel: ['The spring motor is broken', 'Fjädermotorn har gått sönder'], tools: ['stamgaffel'], pay: 75 },
  jordglob: { name: ['Globe', 'Jordglob'], fel: ['Stiff and dusty, it will not spin', 'Stel och dammig, den vill inte snurra'], tools: [], pay: 45 },
  spegel: { name: ['Mirror', 'Spegel'], fel: ['Dull, and it will not tilt', 'Matt, och den går inte att vinkla'], tools: [], pay: 45 },
  cykelklocka: { name: ['Bicycle bell', 'Cykelklocka'], fel: ['Dented and rusty: it only clonks', 'Bucklig och rostig: den bara klonkar'], tools: ['hammare'], pay: 50 },
  kaffekvarn: { name: ['Coffee grinder', 'Kaffekvarn'], fel: ['A cog is worn down', 'En kugge är nednött'], tools: [], pay: 55 },
  dockskap: { name: ['Dollhouse', 'Dockskåp'], fel: ['Loose boards and the lights are out', 'Lösa brädor och lamporna är släckta'], tools: ['hammare', 'lodkolv'], pay: 80 },
  skeppsklocka: { name: ["Ship's clock", 'Skeppsklocka'], fel: ['Green with salt, and the spring has snapped', 'Grön av salt, och fjädern har brustit'], tools: [], pay: 70 },
  sextant: { name: ['Sextant', 'Sextant'], fel: ['The arc is bent and the arm is stiff', 'Bågen är bucklig och armen kärvar'], tools: ['hammare'], pay: 75 },
  fyrlykta: { name: ['Lighthouse lamp', 'Fyrlykta'], fel: ['Dented, and the wick has burnt out', 'Bucklig, och veken har brunnit ut'], tools: ['hammare'], pay: 70 },
  spelur: { name: ['Musical clock', 'Spelur'], fel: ['A cog is broken and the tune is off-key', 'En kugge är trasig och melodin låter falskt'], tools: ['stamgaffel'], pay: 80 },
  snurra: { name: ['Spinning top', 'Snurra'], fel: ['Dented, it wobbles and falls', 'Bucklig, den vinglar och faller'], tools: ['hammare'], pay: 40 },
};

// ---------- byborna. home = butiken som måste vara öppen innan de kommer (null = från start) ----------
// visits: varje besök har en sak, en replik när de lämnar saken och ett tack när den är lagad (tack-kortet).
// look: färger och detaljer för figuren (people.js).
export const PEOPLE = {
  elsa: {
    name: ['Grandma Elsa', 'Mormor Elsa'], home: null, voice: 'mellan',
    look: { body: '#a874d0', dark: '#7a4ca8', skin: '#ffe8d8', hair: '#f0e4cc', acc: 'glasses', hat: 'bun' },
    visits: [
      { item: 'klocka', say: ['This clock woke my Henrik at four every morning for forty years. It stopped the day he did.', 'Den här klockan väckte min Henrik klockan fyra varje morgon i fyrtio år. Den stannade samma dag som han.'], thanks: ['Tick, tock … there he is again. Thank you, dear.', 'Tick, tack … där är han igen. Tack, kära du.'] },
      { item: 'fickur', say: ['Henrik baked bread in the old bakery. This was his watch. The flour got into everything.', 'Henrik bakade bröd i det gamla bageriet. Det här var hans klocka. Mjölet kom in överallt.'], thanks: ['If the bakery opens again, I will buy the first bun.', 'Om bageriet öppnar igen ska jag köpa den första bullen.'] },
      { item: 'speldosa', say: ['We danced to this tune at our wedding. Can you make it sing once more?', 'Vi dansade till den här melodin på vårt bröllop. Kan du få den att sjunga en gång till?'], thanks: ['Oh … I can hear the dance floor. You have good hands.', 'Åh … jag hör dansgolvet. Du har goda händer.'] },
    ],
  },
  otto: {
    name: ['Otto', 'Otto'], home: null, voice: 'hog',
    look: { body: '#5cb4a8', dark: '#3a7c78', skin: '#ffe0c0', hair: '#b98450', acc: 'freckles', hat: 'cap' },
    visits: [
      { item: 'tag', say: ['My train fell off the kitchen table. Its wheel came off. Please?', 'Mitt tåg ramlade från köksbordet. Hjulet lossnade. Snälla?'], thanks: ['Choo choo! It is faster than before!', 'Tuff tuff! Det är snabbare än förut!'] },
      { item: 'nalle', say: ['Bruno lost his arm on an adventure. He has been on every adventure I ever had.', 'Bruno tappade armen på ett äventyr. Han har varit med på alla äventyr jag haft.'], thanks: ['Bruno says thank you. He is ready for the next one.', 'Bruno säger tack. Han är redo för nästa.'] },
      { item: 'kompass', say: ['I am going to explore the whole lane. All the way to the lighthouse! But my compass spins.', 'Jag ska utforska hela gatan. Ända bort till fyren! Men min kompass snurrar.'], thanks: ['North is that way. The lighthouse is that way too!', 'Norr är ditåt. Fyren är också ditåt!'] },
    ],
  },
  holm: {
    name: ['Mrs. Holm', 'Fru Holm'], home: null, voice: 'mellan',
    look: { body: '#e8604c', dark: '#c23e3a', skin: '#f6d2c0', hair: '#74482c', acc: 'scarf', hat: 'hat' },
    visits: [
      { item: 'kamera', say: ['This camera took every photo in my album. The lane was so bright back then.', 'Den här kameran tog alla bilder i mitt album. Gatan var så ljus på den tiden.'], thanks: ['I will take a new photo of the lane. It is getting bright again.', 'Jag ska ta en ny bild av gatan. Den börjar bli ljus igen.'] },
      { item: 'speldosa', say: ['My music box will not play. My mother gave it to me when I was seven.', 'Min speldosa vill inte spela. Mamma gav mig den när jag var sju.'], thanks: ['The same little song. I am seven again.', 'Samma lilla sång. Jag är sju år igen.'] },
      { item: 'tekopp', say: ['I dropped my mother\'s teacup. Is it silly to cry over a cup?', 'Jag tappade mammas tekopp. Är det dumt att gråta över en kopp?'], thanks: ['It is even prettier with the gold. Like it remembers.', 'Den är ännu vackrare med guldet. Som om den minns.'] },
    ],
  },
  berg: {
    name: ['Baker Berg', 'Bagare Berg'], home: 'bageri', voice: 'lag',
    look: { body: '#fff4dc', dark: '#e0c890', skin: '#f4c098', hair: '#52301e', acc: 'moustache', hat: 'chef' },
    visits: [
      { item: 'lykta', say: ['The bakery is open again, thanks to you! But the lantern over the door is all bent.', 'Bageriet är öppet igen, tack vare dig! Men lyktan över dörren är alldeles buckig.'], thanks: ['Now people can find the bread before sunrise.', 'Nu hittar folk brödet före soluppgången.'] },
      { item: 'klocka', say: ['My oven timer is an old alarm clock. It rang once and never again.', 'Min ugnstimer är en gammal väckarklocka. Den ringde en gång och aldrig mer.'], thanks: ['No more burnt buns. Have a cinnamon roll!', 'Inga fler brända bullar. Ta en kanelbulle!'] },
      { item: 'vas', say: ['Elsa\'s Henrik gave me this vase when I took over the bakery. It fell in the flood.', 'Elsas Henrik gav mig den här vasen när jag tog över bageriet. Den föll när vattnet kom.'], thanks: ['It will stand in the window, with fresh flowers every day.', 'Den ska stå i fönstret, med nya blommor varje dag.'] },
    ],
  },
  lina: {
    name: ['Lina', 'Lina'], home: 'bokhandel', voice: 'hog',
    look: { body: '#5a90dc', dark: '#3d6cb8', skin: '#f0b880', hair: '#3e2c2c', acc: 'glasses', hat: 'braids' },
    visits: [
      { item: 'kamera', say: ['I found Grandma\'s camera behind the shelves. Maybe there is still a film inside?', 'Jag hittade mormors kamera bakom hyllorna. Kanske finns det fortfarande en film i den?'], thanks: ['Click! I will photograph every shop that opens.', 'Klick! Jag ska fotografera varje butik som öppnar.'] },
      { item: 'cykellampa', say: ['I deliver books on my bike, but it gets dark so early now.', 'Jag kör ut böcker på cykeln, men det blir mörkt så tidigt nu.'], thanks: ['Like a little lighthouse on wheels.', 'Som en liten fyr på hjul.'] },
      { item: 'radio', say: ['The bookshop radio only hisses. Story hour is so quiet without it.', 'Bokhandelns radio bara brusar. Sagostunden är så tyst utan den.'], thanks: ['Music between the shelves again. The children will love it.', 'Musik mellan hyllorna igen. Barnen kommer att älska det.'] },
    ],
  },
  maja: {
    name: ['Maja', 'Maja'], home: 'blommor', voice: 'mellan',
    look: { body: '#86c04a', dark: '#4c8a36', skin: '#ffe0c0', hair: '#d8a030', acc: 'flower', hat: 'none' },
    visits: [
      { item: 'paraply', say: ['It rains every day on Tinker Lane, and my umbrella turned inside out.', 'Det regnar varje dag på Tinker Lane, och mitt paraply vändes ut och in.'], thanks: ['Let it pour! I have flowers to deliver.', 'Låt det ösa! Jag har blommor att leverera.'] },
      { item: 'vas', say: ['My best vase cracked. Flowers deserve a whole home.', 'Min finaste vas sprack. Blommor förtjänar ett helt hem.'], thanks: ['A golden vase for the roses. Come and see!', 'En gyllene vas för rosorna. Kom och titta!'] },
      { item: 'lykta', say: ['I keep this lantern lit for the flowers on cold nights. It went out.', 'Jag håller den här lyktan tänd för blommorna kalla nätter. Den slocknade.'], thanks: ['Warm again. The tulips thank you too.', 'Varmt igen. Tulpanerna tackar också.'] },
    ],
  },
  felix: {
    name: ['Felix', 'Felix'], home: 'kafe', voice: 'mellan',
    look: { body: '#a874d0', dark: '#7a4ca8', skin: '#c88a5c', hair: '#3e2c2c', acc: 'apron', hat: 'beret' },
    visits: [
      { item: 'tekopp', say: ['The café\'s first cup. It cracked, but I could never throw it away.', 'Kaféets första kopp. Den sprack, men jag kunde aldrig slänga den.'], thanks: ['It goes on the top shelf. Coffee is on the house today!', 'Den ska stå på översta hyllan. Kaffet bjuder jag på i dag!'] },
      { item: 'radio', say: ['A café needs music. My radio has lost its voice.', 'Ett kafé behöver musik. Min radio har tappat rösten.'], thanks: ['Listen! The whole café is humming along.', 'Hör! Hela kaféet nynnar med.'] },
      { item: 'fiol', say: ['I used to play for the guests on Fridays. Then a string snapped, and so did my courage.', 'Jag spelade för gästerna på fredagar. Sedan brast en sträng, och modet med den.'], thanks: ['Friday, then. You are coming, right?', 'På fredag, då. Du kommer väl?'] },
    ],
  },
  ivar: {
    name: ['Old Ivar', 'Gamle Ivar'], home: 'klocktorn', voice: 'lag',
    look: { body: '#4e6e86', dark: '#364e68', skin: '#d8945c', hair: '#d8d0c0', acc: 'beard', hat: 'beanie' },
    visits: [
      { item: 'radio', say: ['Fifty years at sea, and this radio told me every storm. Now it says nothing.', 'Femtio år till sjöss, och den här radion berättade om varje storm. Nu säger den ingenting.'], thanks: ['Calm seas tonight, says the radio. Good.', 'Lugnt hav i natt, säger radion. Bra.'] },
      { item: 'kompass', say: ['My compass brought me home through the fog. Now it points everywhere.', 'Min kompass tog mig hem genom dimman. Nu pekar den åt alla håll.'], thanks: ['Home is that way. It always was.', 'Hem är ditåt. Det har det alltid varit.'] },
      { item: 'fickur', say: ['The lighthouse keeper gave me this watch. Svea. Have you met her?', 'Fyrvaktaren gav mig den här klockan. Svea. Har du träffat henne?'], thanks: ['When the lighthouse shines again, I will go and thank her.', 'När fyren lyser igen ska jag gå och tacka henne.'] },
    ],
  },
  nils: {
    name: ['Nils the postman', 'Brevbäraren Nils'], home: 'musik', voice: 'mellan',
    look: { body: '#e8604c', dark: '#c23e3a', skin: '#f4c098', hair: '#96643c', acc: 'bag', hat: 'postcap' },
    visits: [
      { item: 'cykellampa', say: ['Letters do not wait for daylight. My lamp does not shine.', 'Brev väntar inte på dagsljus. Min lampa lyser inte.'], thanks: ['There is a letter for you, by the way. From the lighthouse.', 'Det finns förresten ett brev till dig. Från fyren.'] },
      { item: 'fiol', say: ['The music shop is open, and I want to learn the fiddle. This one was my father\'s.', 'Musikaffären är öppen, och jag vill lära mig fiol. Den här var pappas.'], thanks: ['Squeak! Well … it is in tune. I am not, yet.', 'Gnissel! Tja … den är stämd. Det är inte jag, än.'] },
      { item: 'paraply', say: ['Wind took my umbrella and the post office roof at the same time.', 'Vinden tog mitt paraply och postkontorets tak på samma gång.'], thanks: ['Dry letters, happy people.', 'Torra brev, glada människor.'] },
    ],
  },
  svea: {
    name: ['Captain Svea', 'Kapten Svea'], home: 'posten', voice: 'lag',
    look: { body: '#364e68', dark: '#3e2c2c', skin: '#a86a40', hair: '#fff4dc', acc: 'medal', hat: 'captain' },
    visits: [
      { item: 'lykta', say: ['I kept the lighthouse for thirty years. This little lantern lit the stairs.', 'Jag skötte fyren i trettio år. Den här lilla lyktan lyste upp trappan.'], thanks: ['The stairs are bright. Now the top.', 'Trappan är ljus. Nu toppen.'] },
      { item: 'kompass', say: ['The great lens needs a steady hand and a true needle. Start with this.', 'Den stora linsen behöver en stadig hand och en rätt nål. Börja med den här.'], thanks: ['True north. You are ready for the lighthouse.', 'Rätt norr. Du är redo för fyren.'] },
      { item: 'fickur', say: ['The lighthouse turned at the stroke of every hour, timed by this watch.', 'Fyren vände vid varje timslag, efter den här klockan.'], thanks: ['When the light turns again, the whole lane will see it.', 'När ljuset vänder igen kommer hela gatan att se det.'] },
    ],
  },
  // ---------- Hamnen (rapportens s2) ----------
  greta: {
    name: ['Fisher Greta', 'Fiskar-Greta'], home: 'sjobod', voice: 'mellan',
    look: { body: '#f6d050', dark: '#b8702a', skin: '#f4c098', hair: '#b98450', acc: 'scarf', hat: 'beanie' },
    visits: [
      { item: 'skeppsklocka', say: ['This clock hung in my father\'s boat. It kept time through every storm, until the last one.', 'Den här klockan hängde i pappas båt. Den gick rätt genom varje storm, ända till den sista.'], thanks: ['Tick, tock … like waves on the hull. Thank you.', 'Tick, tack … som vågor mot skrovet. Tack.'] },
      { item: 'paraply', say: ['The wind at the harbour eats umbrellas. This one has fought bravely.', 'Vinden i hamnen äter paraplyer. Det här har kämpat tappert.'], thanks: ['Let the wind try again tomorrow.', 'Nu får vinden försöka igen i morgon.'] },
      { item: 'radio', say: ['I listen to the shipping forecast every morning. Now it only crackles.', 'Jag lyssnar på sjörapporten varje morgon. Nu bara knastrar den.'], thanks: ['Fresh breeze, good visibility. A fine day for the boats.', 'Frisk bris och god sikt. En fin dag för båtarna.'] },
    ],
  },
  bo: {
    name: ['Sailor Bo', 'Sjömannen Bo'], home: 'segel', voice: 'lag',
    look: { body: '#364e68', dark: '#1c2a3e', skin: '#ffe0c0', hair: '#3e2c2c', acc: 'beard', hat: 'cap' },
    visits: [
      { item: 'sextant', say: ['I found my way home by the stars with this. Now the arm will not move.', 'Jag hittade hem efter stjärnorna med den här. Nu går armen inte att röra.'], thanks: ['The North Star, right where it should be.', 'Polstjärnan, precis där den ska vara.'] },
      { item: 'kompass', say: ['A sailor never trusts one compass. This was my second.', 'En sjöman litar aldrig på en enda kompass. Det här var min andra.'], thanks: ['Two true needles. I sleep better already.', 'Två rätta nålar. Jag sover redan bättre.'] },
      { item: 'fiol', say: ['We played this on deck on long nights. Someone sat on it.', 'Vi spelade den här på däck under långa nätter. Någon satte sig på den.'], thanks: ['Tonight the inn gets a song.', 'I kväll får krogen en visa.'] },
    ],
  },
  ruth: {
    name: ['Customs officer Ruth', 'Tullaren Ruth'], home: 'tull', voice: 'mellan',
    look: { body: '#7a4ca8', dark: '#3e2c2c', skin: '#ffe8d8', hair: '#56403a', acc: 'glasses', hat: 'postcap' },
    visits: [
      { item: 'spelur', say: ['A captain left this musical clock as payment in 1952. It has not played since.', 'En kapten lämnade det här speluret som betalning 1952. Det har inte spelat sedan dess.'], thanks: ['A waltz! Nobody in the office has heard it before.', 'En vals! Ingen på kontoret har hört den förut.'] },
      { item: 'skrivmaskin', say: ['Every ship is written down here. The letter E has given up.', 'Varje skepp skrivs upp här. Bokstaven E har gett upp.'], thanks: ['E, e, e. The ledger is in order again.', 'E, e, e. Liggaren är i ordning igen.'] },
      { item: 'kamera', say: ['I photograph every new ship. The last pictures came out all grey.', 'Jag fotograferar varje nytt skepp. De senaste bilderna blev helt grå.'], thanks: ['Smile, harbour!', 'Le, hamnen!'] },
    ],
  },
  arvid: {
    name: ['Shipwright Arvid', 'Varvsbyggaren Arvid'], home: 'varv', voice: 'lag',
    look: { body: '#a46a3a', dark: '#7c4a2a', skin: '#f4c098', hair: '#d8d0c0', acc: 'moustache', hat: 'hat' },
    visits: [
      { item: 'fyrlykta', say: ['Before the lighthouse, this lamp hung on the pier. Svea says it should shine again.', 'Före fyren hängde den här lampan på piren. Svea säger att den ska lysa igen.'], thanks: ['The pier has its light back. The ferry will find home.', 'Piren har fått tillbaka sitt ljus. Färjan hittar hem.'] },
      { item: 'jordglob', say: ['I mark every harbour our boats have reached. The globe has stopped turning.', 'Jag märker ut varje hamn som våra båtar har nått. Jordgloben har slutat snurra.'], thanks: ['There is still so much sea left.', 'Det finns så mycket hav kvar.'] },
      { item: 'dockskap', say: ['I built this dollhouse for my granddaughter. The lights went out in the storm.', 'Jag byggde det här dockskåpet åt mitt barnbarn. Lamporna slocknade i stormen.'], thanks: ['She will see the windows from across the harbour.', 'Hon kommer att se fönstren från andra sidan hamnen.'] },
    ],
  },
};
export const PEOPLE_ORDER = ['elsa', 'otto', 'holm', 'berg', 'lina', 'maja', 'felix', 'ivar', 'nils', 'svea', 'greta', 'bo', 'ruth', 'arvid'];
// repliker när en bybo kommer igen efter sina tre berättelser
export const AGAIN = [
  [['Me again! Something else broke. It always does.', 'Det är jag igen! Något annat gick sönder. Det gör det alltid.'], ['Good as new. Better, even.', 'Som ny. Bättre, till och med.']],
  [['Could you take a look at this? No rush.', 'Kan du titta på den här? Ingen brådska.'], ['You make it look easy.', 'Du får det att se lätt ut.']],
  [['The whole lane talks about your workshop.', 'Hela gatan pratar om din verkstad.'], ['I will tell everyone.', 'Jag ska berätta för alla.']],
  [['It rattles. It should not rattle.', 'Den skramlar. Den ska inte skramla.'], ['Not a single rattle. Wonderful.', 'Inte ett enda skrammel. Underbart.']],
];
// Vinterveckan (15 dec–7 jan): repliker för vintersakerna (ingen berättelsedel, inget tack-kort)
export const WINTER_LINES = {
  snoglob: [['My snow globe will not snow any more. It has stood in my window every winter.', 'Min snöglob vill inte snöa längre. Den har stått i mitt fönster varje vinter.'], ['It snows again! Just like when I was little.', 'Det snöar igen! Precis som när jag var liten.']],
  julgransfot: [['The tree stand wobbles. Last year the whole tree fell over during dinner.', 'Julgransfoten vinglar. I fjol föll hela granen mitt under middagen.'], ['Steady as a rock. The tree can come in now.', 'Stadig som en sten. Nu kan granen komma in.']],
};
export const WINTER_GOAL = 5;
// Veckans önskemål (rapportens s5): tre mål i veckan, valda ur listan efter veckans nummer. Pris i ordning: guldlim,
// reservdel, guldlim. items = saker som räknas; utan items räknas det som id säger (state.js wishCount).
export const WISHES = [
  { id: 'klockor', n: 3, items: ['klocka', 'fickur', 'skeppsklocka', 'spelur'], text: ['Mend {0} clocks', 'Laga {0} klockor'] },
  { id: 'special', n: 2, text: ['Finish {0} special orders', 'Gör klart {0} specialbeställningar'] },
  { id: 'butik', n: 1, text: ['Light up a new shop on the lane', 'Tänd en ny butik på gatan'] },
  { id: 'lagningar', n: 10, text: ['Mend {0} things', 'Laga {0} saker'] },
  { id: 'leksaker', n: 2, items: ['tag', 'nalle', 'snurra', 'dockskap'], text: ['Mend {0} toys', 'Laga {0} leksaker'] },
  { id: 'musik', n: 2, items: ['speldosa', 'fiol', 'radio', 'grammofon'], text: ['Make {0} things play again', 'Få {0} saker att spela igen'] },
  { id: 'ljus', n: 2, items: ['lykta', 'cykellampa', 'kamera'], text: ['Mend {0} lamps or cameras', 'Laga {0} lampor eller kameror'] },
  { id: 'dagar', n: 3, text: ['Open the workshop {0} days', 'Öppna verkstaden {0} dagar'] },
];
export const WISH_PRIZE = ['glue', 'rare', 'glue'];

// ---------- inredningen: verkstaden inredd för mynt (ger mynten ett mål när verktygen är köpta) ----------
// tapeterna är ett val (den senast köpta eller valda syns), resten syns så fort de är köpta
export const DECOR = [
  { id: 'tapet_gron', icon: 'workshop', cost: 150, tapet: ['#5e8a4c', '#4e7a3e'], name: ['Green wallpaper', 'Grön tapet'], about: ['Leafy green stripes on the wall.', 'Gröna ränder på väggen.'] },
  { id: 'tapet_rosa', icon: 'workshop', cost: 150, tapet: ['#c48a82', '#ac7470'], name: ['Rose wallpaper', 'Rosa tapet'], about: ['Soft rose stripes on the wall.', 'Mjuka rosa ränder på väggen.'] },
  { id: 'krukor', icon: 'workshop', cost: 250, name: ['Potted plants', 'Krukväxter'], about: ['Green leaves on the counter and the shelf.', 'Gröna blad på disken och hyllan.'] },
  { id: 'katt', icon: 'workshop', cost: 400, name: ['A cat in the window', 'En katt i fönstret'], about: ['She sleeps on the windowsill and wakes when the bell rings.', 'Hon sover i fönstret och vaknar när klockan ringer.'] },
  { id: 'lampa', icon: 'workshop', cost: 500, name: ['Brass lamp', 'Mässingslampa'], about: ['A second lamp: the whole workshop glows warmer.', 'En lampa till: hela verkstaden lyser varmare.'] },
  { id: 'skylt', icon: 'workshop', cost: 600, name: ['Name sign', 'Namnskylt'], about: ['Your workshop name over the door.', 'Verkstadens namn över dörren.'] },
  { id: 'vaggur', icon: 'workshop', cost: 800, name: ['Wall clock', 'Väggur'], about: ['A big ticking clock with a pendulum.', 'Ett stort väggur med pendel som tickar.'] },
];
// när en sak kräver ett verktyg spelaren inte har
export const NEED_TOOL = [['I can wait until you have the right tool. I will come back!', 'Jag kan vänta tills du har rätt verktyg. Jag kommer tillbaka!']];

// ---------- gatan: butikerna i ordning från verkstaden bort mot fyren ----------
// need = antal lagade saker medan butiken är nästa på tur, cost = mynt för renoveringen, rare = sällsynta reservdelar
export const SHOPS = [
  { id: 'bageri', name: ['The Bakery', 'Bageriet'], need: 4, cost: 100, rare: 0, col: '#ec8c8c', roof: '#b25466', sign: '#fff4dc', about: ['Fresh bread, warm windows.', 'Nybakat bröd och varma fönster.'] },
  { id: 'bokhandel', name: ['The Bookshop', 'Bokhandeln'], need: 6, cost: 180, rare: 0, col: '#5cb4a8', roof: '#3a7c78', sign: '#f2dca0', about: ['Stories on every shelf.', 'Berättelser på varje hylla.'] },
  { id: 'blommor', name: ['The Florist', 'Blomsterhandeln'], need: 8, cost: 280, rare: 0, col: '#a8d65a', roof: '#4c8a36', sign: '#ffc8c0', about: ['Colour for a rainy lane.', 'Färg till en regnig gata.'] },
  { id: 'kafe', name: ['The Café', 'Kaféet'], need: 10, cost: 400, rare: 0, col: '#e0b8f0', roof: '#7a4ca8', sign: '#fff4dc', about: ['Coffee and fiddle music on Fridays.', 'Kaffe och fiolmusik på fredagar.'] },
  { id: 'klocktorn', name: ['The Clock Tower', 'Klocktornet'], need: 12, cost: 520, rare: 1, col: '#e0c890', roof: '#7c4a2a', sign: '#f2dca0', about: ['The whole lane keeps time again.', 'Hela gatan går rätt igen.'] },
  { id: 'musik', name: ['The Music Shop', 'Musikaffären'], need: 14, cost: 650, rare: 0, col: '#f6d050', roof: '#b8702a', sign: '#3e2c2c', about: ['Strings, horns and a piano in the window.', 'Strängar, horn och ett piano i fönstret.'] },
  { id: 'posten', name: ['The Post Office', 'Postkontoret'], need: 16, cost: 800, rare: 1, col: '#ff9a84', roof: '#c23e3a', sign: '#fff4dc', about: ['Letters, parcels and news from afar.', 'Brev, paket och nyheter långt bortifrån.'] },
  { id: 'fyren', name: ['The Lighthouse', 'Fyren'], need: 20, cost: 1100, rare: 2, col: '#fff4dc', roof: '#e8604c', sign: '#4e6e86', about: ['The light at the end of Tinker Lane.', 'Ljuset längst bort på Tinker Lane.'] },
  // Hamnen (rapportens s2): en andra gata nedanför fyren, öppnas en butik i taget efter fyren
  { id: 'sjobod', hamn: 1, name: ['The Boathouse', 'Sjöboden'], need: 22, cost: 1300, rare: 1, col: '#c23e3a', roof: '#3e2c2c', sign: '#fff4dc', about: ['Nets, oars and the smell of tar.', 'Nät, åror och doften av tjära.'] },
  { id: 'fisk', hamn: 1, name: ['The Fishmonger', 'Fiskaffären'], need: 24, cost: 1500, rare: 0, col: '#a8e4f0', roof: '#364e68', sign: '#fff4dc', about: ['Herring on Fridays, gossip every day.', 'Sill på fredagar, skvaller varje dag.'] },
  { id: 'segel', hamn: 1, name: ['The Sailmaker', 'Segelmakaren'], need: 26, cost: 1700, rare: 1, col: '#f2e0b8', roof: '#3a7c78', sign: '#3e2c2c', about: ['Canvas, rope and a sail for every boat.', 'Segelduk, rep och ett segel till varje båt.'] },
  { id: 'tull', hamn: 1, name: ['The Customs House', 'Tullhuset'], need: 28, cost: 1900, rare: 1, col: '#e2c27e', roof: '#56321e', sign: '#fff4dc', about: ['Every ship that docks is written down here.', 'Varje skepp som lägger till skrivs upp här.'] },
  { id: 'varv', hamn: 1, name: ['The Boatyard', 'Varvet'], need: 30, cost: 2200, rare: 1, col: '#6a8ea4', roof: '#2a1c1e', sign: '#f6d050', about: ['A new boat takes shape on the slipway.', 'En ny båt tar form på slipen.'] },
  { id: 'krog', hamn: 1, name: ['The Anchor Inn', 'Krogen Ankaret'], need: 32, cost: 2600, rare: 2, col: '#86c04a', roof: '#386c2e', sign: '#fff4dc', about: ['Songs by the fire when the ferry comes in.', 'Sång vid brasan när färjan kommer in.'] },
];

// ---------- dagens belöning: sju kort, ett per dag man spelar. En missad dag tar inte bort något ----------
export const GIFTS = [{ coins: 40 }, { coins: 50 }, { glue: 1 }, { coins: 70 }, { rare: 1 }, { coins: 90 }, { coins: 150, rare: 1 }];

// ---------- smeknamn till kompislistan (inga riktiga namn) ----------
export const NICK_A = ['Brass', 'Copper', 'Rainy', 'Tiny', 'Cosy', 'Golden', 'Quiet', 'Lucky', 'Velvet', 'Tin', 'Amber', 'Misty'];
export const NICK_B = ['Tinker', 'Gear', 'Spring', 'Hammer', 'Bolt', 'Thimble', 'Lantern', 'Kettle', 'Button', 'Needle', 'Sprocket', 'Clock'];

// «Fler spel från 8bitcat»: bara reserv utan nät (listan hämtas från appar.8bitcat.io). Bara spel, ikonerna i img/more/<id>.jpg.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
];
