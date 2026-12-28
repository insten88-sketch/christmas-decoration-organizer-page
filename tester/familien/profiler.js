// Tomte-familien: faste brukerprofiler for alle brukertester av Julepynten vår.
// Tommy Tomte er appens guide (nissen i snakkeboblene). Familien hans er brukerne.
// Profilene er en varig ressurs: endre dem bare bevisst, og logg alle funn i funn.md.
//
// holdning: endring = konservativ | nøktern | tilbøyelig | åpen
//           teknikk, tålmodighet = 1 (lav) – 5 (høy); personvern = 1 (bryr seg lite) – 5 (svært bekymret)
// enhet:    modell = Playwright-enhet; zoom = sideforstørrelse (stor tekst); mørk/redusertBevegelse = systeminnstillinger
// terskler: trykk = minste trykkflate i px, skrift = minste lesbare skrift i px (begge målt etter zoom),
//           ord = maks antall ord på første skjermbilde før det blir for mye å lese
module.exports=[
{
  id:'mamma',navn:'Mamma Tomte',kallenavn:'Mamma',alder:44,avatar:'ingrid',
  rolle:'Prosjektlederen',
  om:'Jobber som prosjektleder i kommunen og er den som får jula til å skje. Hun tok initiativ til appen, lager huset Tomtebo og inviterer resten av familien. Vil ha orden, men ikke mer jobb.',
  holdning:{endring:'åpen',teknikk:4,tålmodighet:3,personvern:3},
  enhet:{modell:'iPhone 15',navn:'iPhone 15',zoom:1,mørk:false,redusertBevegelse:false},
  innlogging:'e-postlenke',hus:['Tomtebo (eier)','Bestemorstua'],
  mål:['Alle i familien vet hvor pynten er, uten å spørre henne','Pakke ned på én kveld i januar','Få resten av familien til å bruke appen'],
  frustrasjoner:['At hun må gjøre alt selv','Mange trykk for enkle ting','At familien ikke blir med fordi det er tungvint å invitere'],
  behov:['Oversikt over esker og hvor de står','Enkel invitasjon','Merkelapper og koder på eskene'],
  bruker:['Pakk ned','Koder og QR','Handlelista','Konto og invitasjon'],
  sitat:'Hvis jeg ikke setter det opp, blir det ikke gjort.',
  terskler:{trykk:24,skrift:12,ord:null},
  oppgave:{tittel:'Pakk ned én eske fra start til kode på eska, og inviter familien',suksess:'Får en kode å skrive på eska, og finner husets kode for å invitere på maks 3 trykk'}
},
{
  id:'pappa',navn:'Pappa Tomte',kallenavn:'Pappa',alder:47,avatar:'henrik',
  rolle:'Bæreren',
  om:'Elektriker som bærer eskene opp og ned fra loftet. Praktisk og rask, men skumleser og gidder ikke lese lange forklaringer. Bruker ofte telefonen med én hånd, gjerne med arbeidshansker på.',
  holdning:{endring:'nøktern',teknikk:3,tålmodighet:2,personvern:2},
  enhet:{modell:'Pixel 7',navn:'Google Pixel 7',zoom:1,mørk:false,redusertBevegelse:false,hansker:true},
  innlogging:'google',hus:['Tomtebo'],
  mål:['Vite hvilken eske han skal hente, og hvor den står','Slippe å åpne alle eskene på loftet'],
  frustrasjoner:['Lange tekster','Små knapper når han har hansker på','Å måtte logge inn på nytt'],
  behov:['Søk som gir eske og plass med én gang','Store trykkflater','Skanne en eske og se innholdet'],
  bruker:['Finn fram','Skann en eske','Trekk en pynt'],
  sitat:'Si hvilken eske, så henter jeg den.',
  terskler:{trykk:48,skrift:12,ord:60},
  oppgave:{tittel:'Finn ut hvilken eske stjerna ligger i, og hvor eska står',suksess:'Ser eske og plass på maks 3 trykk'}
},
{
  id:'bestemor',navn:'Bestemor Tomte',kallenavn:'Bestemor',alder:74,avatar:'signe',
  rolle:'Minnevokteren',
  om:'Pensjonert lærer som eier arvestykkene: nissefamilien fra 1962 og julekrybba oldefar snekret. Bruker iPad til FaceTime, nettavis og bilder av barnebarna, med forstørret tekst. Nysgjerrig, men redd for å «ødelegge noe», og blir svimmel av mye bevegelse.',
  holdning:{endring:'tilbøyelig',teknikk:2,tålmodighet:4,personvern:3},
  enhet:{modell:'iPad (gen 7)',navn:'iPad med forstørret tekst',zoom:1.5,mørk:false,redusertBevegelse:true},
  innlogging:'e-postlenke',hus:['Bestemorstua (eier)','Tomtebo'],
  mål:['Historien bak arvestykkene blir tatt vare på','Barnebarna vet hva som er skjørt og verdifullt'],
  frustrasjoner:['Liten skrift','Engelske ord','Ting som blinker og beveger seg','Lenker som går ut på tid'],
  behov:['Stor, tydelig tekst','Plass til en historie per ting','Rolig side uten snøfall og animasjoner'],
  bruker:['Samlingen','Finn fram'],
  sitat:'Denne nissen fikk jeg av mor mi i 1962. Den skal ikke ligge løst i en pappeske.',
  terskler:{trykk:44,skrift:16,ord:null},
  oppgave:{tittel:'Legg til «Nissefamilien fra 1962» med historien, og finn den igjen',suksess:'Tingen og historien er lagret, og søk på «1962» finner den'}
},
{
  id:'bestefar',navn:'Bestefar Tomte',kallenavn:'Bestefar',alder:78,avatar:'olav',
  rolle:'Reparatøren',
  om:'Pensjonert elektromekaniker som har fikset familiens lyslenker hver desember i 40 år. Konservativ: papir og tusj har alltid virket. Har en Android-telefon med største skrift, ser dårlig på nært hold og skjelver litt på hånda. Bruker den nesten bare til å ringe og sende SMS.',
  holdning:{endring:'konservativ',teknikk:1,tålmodighet:3,personvern:4},
  enhet:{modell:'Galaxy S24',navn:'Samsung-telefon med største skrift',zoom:1.4,mørk:false,redusertBevegelse:false},
  innlogging:'gjest med kode fra Mamma på SMS',hus:['Bestemorstua','Tomtebo'],
  mål:['En liste over det som må repareres før neste jul','Krysse av når noe er fikset'],
  frustrasjoner:['Små knapper han bommer på','Ord som «app», «logg inn» og «sky»','At noe er «ødelagt» når det bare trenger en ny pære'],
  behov:['Skille på ødelagt og «trenger reparasjon»','Store knapper','Få steg'],
  bruker:['Handlelista','Samlingen'],
  sitat:'Lyslenka er ikke ødelagt. Den trenger bare en ny pære.',
  terskler:{trykk:44,skrift:16,ord:null},
  oppgave:{tittel:'Merk utelyslenka «trenger reparasjon» fra Samlingen, og kryss den av som fikset på Handlelista',suksess:'Kan sette reparasjon uten Nisselinsa, og finner den på Handlelista'}
},
{
  id:'onkel',navn:'Onkel Tomte',kallenavn:'Onkel',alder:52,avatar:'henrik',
  rolle:'Skeptikeren',
  om:'Regnskapsfører, Mammas bror. God på data, men skeptisk til skytjenester, sporing og «nok en konto». Bruker Windows-laptop med annonseblokkering. Hjelper gjerne til, men vil vite hva som lagres og hvem som ser det.',
  holdning:{endring:'konservativ',teknikk:4,tålmodighet:3,personvern:5},
  enhet:{modell:null,navn:'Windows-laptop med Chrome',viewport:{width:1440,height:900},zoom:1,mørk:false,redusertBevegelse:false},
  innlogging:'gjest',hus:['Tomtebo'],
  mål:['Hjelpe søsteren uten å lage konto','Vite hvem som ser bildene og hva som lagres'],
  frustrasjoner:['Tvungen registrering','Uklart personvern','Sporing og robot-sjekker'],
  behov:['Gjest uten e-post','Kort og ærlig forklaring av hva som lagres og hvem som ser det'],
  bruker:['Gjest og bli med via kode','Handlelista'],
  sitat:'Jeg hjelper gjerne til, men jeg lager ikke en konto til for å se på en pappeske.',
  terskler:{trykk:24,skrift:12,ord:null},
  oppgave:{tittel:'Bli med i Tomtebo som gjest via kode, og finn ut hva som lagres om ham',suksess:'Kommer inn uten e-post, og finner en forklaring på hva som lagres'}
},
{
  id:'tante',navn:'Tante Tomte',kallenavn:'Tante',alder:38,avatar:'ingrid',
  rolle:'Entusiasten',
  om:'Interiørinteressert og første til å prøve alt nytt. Kjøper ny pynt hvert år på mellomjulssalget, elsker kappleik og premier, og deler gjerne bilder. iPhone-bruker som forventer at ting er pene og raske.',
  holdning:{endring:'åpen',teknikk:5,tålmodighet:3,personvern:1},
  enhet:{modell:'iPhone 15 Pro',navn:'iPhone 15 Pro',zoom:1,mørk:false,redusertBevegelse:false},
  innlogging:'google (ville helst brukt Apple)',hus:['Tomtebo'],
  mål:['Vite hva familien trenger før mellomjulssalget','Ha det gøy med kappleiken'],
  frustrasjoner:['Kjedelig design','At hun ikke kan dele','Treghet'],
  behov:['Rask handleliste hun kan kopiere til en melding','Kappleik med premie'],
  bruker:['Handlelista','Kappleik','Nisselinsa'],
  sitat:'Mellomjulssalget har startet. Hva trenger vi egentlig?',
  terskler:{trykk:24,skrift:12,ord:null},
  oppgave:{tittel:'Legg tre ting på handlelista og kopier den til en melding',suksess:'Kopiert liste inneholder alle tre tingene'}
},
{
  id:'soster',navn:'Søster Tomte',kallenavn:'Søster',alder:15,avatar:'maya',
  rolle:'Kapplederen',
  om:'Går første år på videregående. Arvet en liten iPhone, bruker alltid mørk modus, er rask og utålmodig og leser aldri lange tekster. Konkurranseinstinkt: vil vinne kappleiken.',
  holdning:{endring:'åpen',teknikk:5,tålmodighet:1,personvern:2},
  enhet:{modell:'iPhone SE',navn:'Liten iPhone (arvet)',zoom:1,mørk:true,redusertBevegelse:false},
  innlogging:'google',hus:['Tomtebo'],
  mål:['Vinne kappleiken','Gjøre det fort'],
  frustrasjoner:['Mye tekst','Å vente','Design som ser gammeldags ut'],
  behov:['Nisselinsa som tar mange ting på én gang','Se stillingen raskt'],
  bruker:['Nisselinsa','Kappleik'],
  sitat:'Hvorfor står det så mye tekst? Bare si hva jeg skal trykke.',
  terskler:{trykk:24,skrift:12,ord:50},
  oppgave:{tittel:'Ta bilde med Nisselinsa og godkjenn alle funn',suksess:'Alle funn lagret med maks 4 trykk'}
},
{
  id:'bror',navn:'Bror Tomte',kallenavn:'Bror',alder:9,avatar:'leo',
  rolle:'Utforskeren',
  om:'Går i fjerde klasse og leser sakte. Trykker på alt for å se hva som skjer, elsker kameraet og nissen Tommy. Bruker familiens felles iPad, som Mamma er logget inn på.',
  holdning:{endring:'åpen',teknikk:3,tålmodighet:2,personvern:1},
  enhet:{modell:'iPad Mini',navn:'Familiens iPad',zoom:1,mørk:false,redusertBevegelse:false},
  innlogging:'Mammas innlogging på familie-iPaden',hus:['Tomtebo'],
  mål:['Hjelpe til og ha det gøy','Ta bilde av pynten han har laget på skolen'],
  frustrasjoner:['Lange ord','Når ingenting skjer etter et trykk','Voksenspråk'],
  behov:['Korte setninger','Tommy som forklarer','At ingenting kan slettes ved et uhell'],
  bruker:['Nisselinsa','Tommy'],
  sitat:'Kan Tommy si hva jeg skal gjøre?',
  terskler:{trykk:44,skrift:14,ord:40},
  oppgave:{tittel:'Utforsk fritt: trykk på alt på forsiden, og finn Nisselinsa',suksess:'Ingenting slettes uten bekreftelse, og Nisselinsa åpnes'}
}];
