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
  klocka: { name: ['Alarm clock', 'Väckarklocka'], tools: [], pay: 40 },
  fickur: { name: ['Pocket watch', 'Fickur'], tools: [], pay: 45 },
  tag: { name: ['Toy train', 'Leksakståg'], tools: [], pay: 40 },
  kamera: { name: ['Old camera', 'Gammal kamera'], tools: [], pay: 50 },
  kompass: { name: ['Compass', 'Kompass'], tools: [], pay: 45 },
  cykellampa: { name: ['Bicycle lamp', 'Cykellampa'], tools: ['hammare'], pay: 50 },
  lykta: { name: ['Lantern', 'Lykta'], tools: ['hammare'], pay: 45 },
  speldosa: { name: ['Music box', 'Speldosa'], tools: ['stamgaffel'], pay: 60 },
  fiol: { name: ['Fiddle', 'Fiol'], tools: ['stamgaffel'], pay: 60 },
  nalle: { name: ['Teddy bear', 'Nalle'], tools: ['symaskin'], pay: 55 },
  paraply: { name: ['Umbrella', 'Paraply'], tools: ['symaskin', 'hammare'], pay: 55 },
  radio: { name: ['Radio', 'Radio'], tools: ['lodkolv'], pay: 70 },
  tekopp: { name: ['Teacup', 'Tekopp'], tools: ['guldlim'], pay: 65, glue: 1 },
  vas: { name: ['Vase', 'Vas'], tools: ['guldlim'], pay: 70, glue: 1 },
};

// ---------- byborna. home = butiken som måste vara öppen innan de kommer (null = från start) ----------
// visits: varje besök har en sak, en replik när de lämnar saken och ett tack när den är lagad (tack-kortet).
// look: färger och detaljer för figuren (people.js).
export const PEOPLE = {
  elsa: {
    name: ['Grandma Elsa', 'Mormor Elsa'], home: null, voice: 'mellan',
    look: { body: '#9a7fb0', dark: '#6e5683', skin: '#f2cdb0', hair: '#e8e4dc', acc: 'glasses', hat: 'bun' },
    visits: [
      { item: 'klocka', say: ['This clock woke my Henrik at four every morning for forty years. It stopped the day he did.', 'Den här klockan väckte min Henrik klockan fyra varje morgon i fyrtio år. Den stannade samma dag som han.'], thanks: ['Tick, tock … there he is again. Thank you, dear.', 'Tick, tack … där är han igen. Tack, kära du.'] },
      { item: 'fickur', say: ['Henrik baked bread in the old bakery. This was his watch. The flour got into everything.', 'Henrik bakade bröd i det gamla bageriet. Det här var hans klocka. Mjölet kom in överallt.'], thanks: ['If the bakery opens again, I will buy the first bun.', 'Om bageriet öppnar igen ska jag köpa den första bullen.'] },
      { item: 'speldosa', say: ['We danced to this tune at our wedding. Can you make it sing once more?', 'Vi dansade till den här melodin på vårt bröllop. Kan du få den att sjunga en gång till?'], thanks: ['Oh … I can hear the dance floor. You have good hands.', 'Åh … jag hör dansgolvet. Du har goda händer.'] },
    ],
  },
  otto: {
    name: ['Otto', 'Otto'], home: null, voice: 'hog',
    look: { body: '#5ba79b', dark: '#36706a', skin: '#f6d2b5', hair: '#b5652f', acc: 'freckles', hat: 'cap' },
    visits: [
      { item: 'tag', say: ['My train fell off the kitchen table. Its wheel came off. Please?', 'Mitt tåg ramlade från köksbordet. Hjulet lossnade. Snälla?'], thanks: ['Choo choo! It is faster than before!', 'Tuff tuff! Det är snabbare än förut!'] },
      { item: 'nalle', say: ['Bruno lost his arm on an adventure. He has been on every adventure I ever had.', 'Bruno tappade armen på ett äventyr. Han har varit med på alla äventyr jag haft.'], thanks: ['Bruno says thank you. He is ready for the next one.', 'Bruno säger tack. Han är redo för nästa.'] },
      { item: 'kompass', say: ['I am going to explore the whole lane. All the way to the lighthouse! But my compass spins.', 'Jag ska utforska hela gatan. Ända bort till fyren! Men min kompass snurrar.'], thanks: ['North is that way. The lighthouse is that way too!', 'Norr är ditåt. Fyren är också ditåt!'] },
    ],
  },
  holm: {
    name: ['Mrs. Holm', 'Fru Holm'], home: null, voice: 'mellan',
    look: { body: '#c06c6f', dark: '#8a4248', skin: '#eec3a4', hair: '#6b4a2f', acc: 'scarf', hat: 'hat' },
    visits: [
      { item: 'kamera', say: ['This camera took every photo in my album. The lane was so bright back then.', 'Den här kameran tog alla bilder i mitt album. Gatan var så ljus på den tiden.'], thanks: ['I will take a new photo of the lane. It is getting bright again.', 'Jag ska ta en ny bild av gatan. Den börjar bli ljus igen.'] },
      { item: 'speldosa', say: ['My music box will not play. My mother gave it to me when I was seven.', 'Min speldosa vill inte spela. Mamma gav mig den när jag var sju.'], thanks: ['The same little song. I am seven again.', 'Samma lilla sång. Jag är sju år igen.'] },
      { item: 'tekopp', say: ['I dropped my mother\'s teacup. Is it silly to cry over a cup?', 'Jag tappade mammas tekopp. Är det dumt att gråta över en kopp?'], thanks: ['It is even prettier with the gold. Like it remembers.', 'Den är ännu vackrare med guldet. Som om den minns.'] },
    ],
  },
  berg: {
    name: ['Baker Berg', 'Bagare Berg'], home: 'bageri', voice: 'lag',
    look: { body: '#f4e6c8', dark: '#c9b083', skin: '#f0c19b', hair: '#3d2a1c', acc: 'moustache', hat: 'chef' },
    visits: [
      { item: 'lykta', say: ['The bakery is open again, thanks to you! But the lantern over the door is all bent.', 'Bageriet är öppet igen, tack vare dig! Men lyktan över dörren är alldeles buckig.'], thanks: ['Now people can find the bread before sunrise.', 'Nu hittar folk brödet före soluppgången.'] },
      { item: 'klocka', say: ['My oven timer is an old alarm clock. It rang once and never again.', 'Min ugnstimer är en gammal väckarklocka. Den ringde en gång och aldrig mer.'], thanks: ['No more burnt buns. Have a cinnamon roll!', 'Inga fler brända bullar. Ta en kanelbulle!'] },
      { item: 'vas', say: ['Elsa\'s Henrik gave me this vase when I took over the bakery. It fell in the flood.', 'Elsas Henrik gav mig den här vasen när jag tog över bageriet. Den föll när vattnet kom.'], thanks: ['It will stand in the window, with fresh flowers every day.', 'Den ska stå i fönstret, med nya blommor varje dag.'] },
    ],
  },
  lina: {
    name: ['Lina', 'Lina'], home: 'bokhandel', voice: 'hog',
    look: { body: '#6aa9d4', dark: '#3e6f95', skin: '#e9b68f', hair: '#2a2230', acc: 'glasses', hat: 'braids' },
    visits: [
      { item: 'kamera', say: ['I found Grandma\'s camera behind the shelves. Maybe there is still a film inside?', 'Jag hittade mormors kamera bakom hyllorna. Kanske finns det fortfarande en film i den?'], thanks: ['Click! I will photograph every shop that opens.', 'Klick! Jag ska fotografera varje butik som öppnar.'] },
      { item: 'cykellampa', say: ['I deliver books on my bike, but it gets dark so early now.', 'Jag kör ut böcker på cykeln, men det blir mörkt så tidigt nu.'], thanks: ['Like a little lighthouse on wheels.', 'Som en liten fyr på hjul.'] },
      { item: 'radio', say: ['The bookshop radio only hisses. Story hour is so quiet without it.', 'Bokhandelns radio bara brusar. Sagostunden är så tyst utan den.'], thanks: ['Music between the shelves again. The children will love it.', 'Musik mellan hyllorna igen. Barnen kommer att älska det.'] },
    ],
  },
  maja: {
    name: ['Maja', 'Maja'], home: 'blommor', voice: 'mellan',
    look: { body: '#73ad5a', dark: '#457a43', skin: '#f3cfb3', hair: '#d88a3a', acc: 'flower', hat: 'none' },
    visits: [
      { item: 'paraply', say: ['It rains every day on Tinker Lane, and my umbrella turned inside out.', 'Det regnar varje dag på Tinker Lane, och mitt paraply vändes ut och in.'], thanks: ['Let it pour! I have flowers to deliver.', 'Låt det ösa! Jag har blommor att leverera.'] },
      { item: 'vas', say: ['My best vase cracked. Flowers deserve a whole home.', 'Min finaste vas sprack. Blommor förtjänar ett helt hem.'], thanks: ['A golden vase for the roses. Come and see!', 'En gyllene vas för rosorna. Kom och titta!'] },
      { item: 'lykta', say: ['I keep this lantern lit for the flowers on cold nights. It went out.', 'Jag håller den här lyktan tänd för blommorna kalla nätter. Den slocknade.'], thanks: ['Warm again. The tulips thank you too.', 'Varmt igen. Tulpanerna tackar också.'] },
    ],
  },
  felix: {
    name: ['Felix', 'Felix'], home: 'kafe', voice: 'mellan',
    look: { body: '#8d66a0', dark: '#5c3f70', skin: '#c98d66', hair: '#1f1a22', acc: 'apron', hat: 'beret' },
    visits: [
      { item: 'tekopp', say: ['The café\'s first cup. It cracked, but I could never throw it away.', 'Kaféets första kopp. Den sprack, men jag kunde aldrig slänga den.'], thanks: ['It goes on the top shelf. Coffee is on the house today!', 'Den ska stå på översta hyllan. Kaffet bjuder jag på i dag!'] },
      { item: 'radio', say: ['A café needs music. My radio has lost its voice.', 'Ett kafé behöver musik. Min radio har tappat rösten.'], thanks: ['Listen! The whole café is humming along.', 'Hör! Hela kaféet nynnar med.'] },
      { item: 'fiol', say: ['I used to play for the guests on Fridays. Then a string snapped, and so did my courage.', 'Jag spelade för gästerna på fredagar. Sedan brast en sträng, och modet med den.'], thanks: ['Friday, then. You are coming, right?', 'På fredag, då. Du kommer väl?'] },
    ],
  },
  ivar: {
    name: ['Old Ivar', 'Gamle Ivar'], home: 'klocktorn', voice: 'lag',
    look: { body: '#3B5A7A', dark: '#26384f', skin: '#e2b08a', hair: '#dcdcdc', acc: 'beard', hat: 'beanie' },
    visits: [
      { item: 'radio', say: ['Fifty years at sea, and this radio told me every storm. Now it says nothing.', 'Femtio år till sjöss, och den här radion berättade om varje storm. Nu säger den ingenting.'], thanks: ['Calm seas tonight, says the radio. Good.', 'Lugnt hav i natt, säger radion. Bra.'] },
      { item: 'kompass', say: ['My compass brought me home through the fog. Now it points everywhere.', 'Min kompass tog mig hem genom dimman. Nu pekar den åt alla håll.'], thanks: ['Home is that way. It always was.', 'Hem är ditåt. Det har det alltid varit.'] },
      { item: 'fickur', say: ['The lighthouse keeper gave me this watch. Svea. Have you met her?', 'Fyrvaktaren gav mig den här klockan. Svea. Har du träffat henne?'], thanks: ['When the lighthouse shines again, I will go and thank her.', 'När fyren lyser igen ska jag gå och tacka henne.'] },
    ],
  },
  nils: {
    name: ['Nils the postman', 'Brevbäraren Nils'], home: 'musik', voice: 'mellan',
    look: { body: '#cc4b3c', dark: '#8e2f27', skin: '#f0c7a4', hair: '#7a4b25', acc: 'bag', hat: 'postcap' },
    visits: [
      { item: 'cykellampa', say: ['Letters do not wait for daylight. My lamp does not shine.', 'Brev väntar inte på dagsljus. Min lampa lyser inte.'], thanks: ['There is a letter for you, by the way. From the lighthouse.', 'Det finns förresten ett brev till dig. Från fyren.'] },
      { item: 'fiol', say: ['The music shop is open, and I want to learn the fiddle. This one was my father\'s.', 'Musikaffären är öppen, och jag vill lära mig fiol. Den här var pappas.'], thanks: ['Squeak! Well … it is in tune. I am not, yet.', 'Gnissel! Tja … den är stämd. Det är inte jag, än.'] },
      { item: 'paraply', say: ['Wind took my umbrella and the post office roof at the same time.', 'Vinden tog mitt paraply och postkontorets tak på samma gång.'], thanks: ['Dry letters, happy people.', 'Torra brev, glada människor.'] },
    ],
  },
  svea: {
    name: ['Captain Svea', 'Kapten Svea'], home: 'posten', voice: 'lag',
    look: { body: '#26384f', dark: '#15151d', skin: '#d9a27c', hair: '#f4e6c8', acc: 'medal', hat: 'captain' },
    visits: [
      { item: 'lykta', say: ['I kept the lighthouse for thirty years. This little lantern lit the stairs.', 'Jag skötte fyren i trettio år. Den här lilla lyktan lyste upp trappan.'], thanks: ['The stairs are bright. Now the top.', 'Trappan är ljus. Nu toppen.'] },
      { item: 'kompass', say: ['The great lens needs a steady hand and a true needle. Start with this.', 'Den stora linsen behöver en stadig hand och en rätt nål. Börja med den här.'], thanks: ['True north. You are ready for the lighthouse.', 'Rätt norr. Du är redo för fyren.'] },
      { item: 'fickur', say: ['The lighthouse turned at the stroke of every hour, timed by this watch.', 'Fyren vände vid varje timslag, efter den här klockan.'], thanks: ['When the light turns again, the whole lane will see it.', 'När ljuset vänder igen kommer hela gatan att se det.'] },
    ],
  },
};
export const PEOPLE_ORDER = ['elsa', 'otto', 'holm', 'berg', 'lina', 'maja', 'felix', 'ivar', 'nils', 'svea'];
// repliker när en bybo kommer igen efter sina tre berättelser
export const AGAIN = [
  [['Me again! Something else broke. It always does.', 'Det är jag igen! Något annat gick sönder. Det gör det alltid.'], ['Good as new. Better, even.', 'Som ny. Bättre, till och med.']],
  [['Could you take a look at this? No rush.', 'Kan du titta på den här? Ingen brådska.'], ['You make it look easy.', 'Du får det att se lätt ut.']],
  [['The whole lane talks about your workshop.', 'Hela gatan pratar om din verkstad.'], ['I will tell everyone.', 'Jag ska berätta för alla.']],
  [['It rattles. It should not rattle.', 'Den skramlar. Den ska inte skramla.'], ['Not a single rattle. Wonderful.', 'Inte ett enda skrammel. Underbart.']],
];
// när en sak kräver ett verktyg spelaren inte har
export const NEED_TOOL = [['I can wait until you have the right tool. I will come back!', 'Jag kan vänta tills du har rätt verktyg. Jag kommer tillbaka!']];

// ---------- gatan: butikerna i ordning från verkstaden bort mot fyren ----------
// need = antal lagade saker medan butiken är nästa på tur, cost = mynt för renoveringen, rare = sällsynta reservdelar
export const SHOPS = [
  { id: 'bageri', name: ['The Bakery', 'Bageriet'], need: 4, cost: 100, rare: 0, col: '#e0898c', roof: '#a95561', sign: '#f4e6c8', about: ['Fresh bread, warm windows.', 'Nybakat bröd och varma fönster.'] },
  { id: 'bokhandel', name: ['The Bookshop', 'Bokhandeln'], need: 6, cost: 180, rare: 0, col: '#5ba79b', roof: '#36706a', sign: '#f7e4a0', about: ['Stories on every shelf.', 'Berättelser på varje hylla.'] },
  { id: 'blommor', name: ['The Florist', 'Blomsterhandeln'], need: 8, cost: 280, rare: 0, col: '#b5d98f', roof: '#457a43', sign: '#f6c2bf', about: ['Colour for a rainy lane.', 'Färg till en regnig gata.'] },
  { id: 'kafe', name: ['The Café', 'Kaféet'], need: 10, cost: 400, rare: 0, col: '#c6a4d6', roof: '#5c3f70', sign: '#f4e6c8', about: ['Coffee and fiddle music on Fridays.', 'Kaffe och fiolmusik på fredagar.'] },
  { id: 'klocktorn', name: ['The Clock Tower', 'Klocktornet'], need: 12, cost: 520, rare: 1, col: '#c9b083', roof: '#6B4A2F', sign: '#f7e4a0', about: ['The whole lane keeps time again.', 'Hela gatan går rätt igen.'] },
  { id: 'musik', name: ['The Music Shop', 'Musikaffären'], need: 14, cost: 650, rare: 0, col: '#f9c46a', roof: '#c47322', sign: '#24283a', about: ['Strings, horns and a piano in the window.', 'Strängar, horn och ett piano i fönstret.'] },
  { id: 'posten', name: ['The Post Office', 'Postkontoret'], need: 16, cost: 800, rare: 1, col: '#ee8b74', roof: '#8e2f27', sign: '#f4e6c8', about: ['Letters, parcels and news from afar.', 'Brev, paket och nyheter långt bortifrån.'] },
  { id: 'fyren', name: ['The Lighthouse', 'Fyren'], need: 20, cost: 1100, rare: 2, col: '#f4e6c8', roof: '#cc4b3c', sign: '#3B5A7A', about: ['The light at the end of Tinker Lane.', 'Ljuset längst bort på Tinker Lane.'] },
];

// ---------- dagens belöning: sju kort, ett per dag man spelar. En missad dag tar inte bort något ----------
export const GIFTS = [{ coins: 40 }, { coins: 50 }, { glue: 1 }, { coins: 70 }, { rare: 1 }, { coins: 90 }, { coins: 150, rare: 1 }];

// ---------- smeknamn till kompislistan (inga riktiga namn) ----------
export const NICK_A = ['Brass', 'Copper', 'Rainy', 'Tiny', 'Cosy', 'Golden', 'Quiet', 'Lucky', 'Velvet', 'Tin', 'Amber', 'Misty'];
export const NICK_B = ['Tinker', 'Gear', 'Spring', 'Hammer', 'Bolt', 'Thimble', 'Lantern', 'Kettle', 'Button', 'Needle', 'Sprocket', 'Clock'];

// «Fler spel från 8bitcat» (ikonerna i img/more/<id>.jpg). Appen själv visas aldrig.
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
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
];
