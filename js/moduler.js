// Modulregister (fase 15). Én fast adresse for hver modul: område, navn på begge målformer, søkeord, status,
// hvem som ser dataene, kostnad og hvilken side i appen modulen bor på. Bare data – ingenting her tegnes på skjermen.
// Beslutningen og kortkartet står i syntesen F15-06. Nye moduler legges inn her først (modulkontrakten).
(()=>{
// Sju innholdsområder i fast rekkefølge, så den faste rammen og de felles verktøyene
const OMR=[
 ['P','Pynt og lager','Pynt og lager',true],
 ['A','Plan og gaver','Plan og gåver',true],
 ['M','Mat og bakst','Mat og bakst',true],
 ['U','Musikk og moro','Musikk og moro',true],
 ['V','Verksted','Verkstad',true],
 ['F','Familie og minner','Familie og minne',true],
 ['N','Nærmiljø','Nærmiljø',true],
 ['R','Fast ramme','Fast ramme',false],
 ['X','Felles verktøy','Felles verktøy',false]
].map(([id,nb,nn,innhold],i)=>({id,nb,nn,innhold,rekke:i+1}));
// Status: aktiv (finnes i appen), planlagt, pause, kandidat.
// Data: ingen (lagrer ingenting), privat (én person eller enhet), hus (alle i huset), delt (utvalg delt med andre hus), apen (alle kan lese).
// [id, område, bokmål, nynorsk, status, data, side, søkeord, kostnad]
const L=[
 ['K01','P','Pakk ned','Pakk ned','aktiv','hus','pakk',['nedpakking','rydde vekk']],
 ['K02','P','Pakk opp','Pakk opp','aktiv','hus','finn',['oppakking','ta fram']],
 ['K03','X','Nisselinsa','Nisselinsa','aktiv','hus','',['kamera','linse','ta bilde','registrer pynt']],
 ['K04','P','Finn fram','Finn fram','aktiv','hus','finn',['hvor er','let etter']],
 ['K05','P','Samlingen','Samlinga','aktiv','hus','samling',['skattkammeret','all pynt']],
 ['K06','P','Serier','Seriar','aktiv','hus','samling',['samlinger','bestikk','selskapsglass']],
 ['K07','P','Esker','Eskjer','aktiv','hus','koder',['eskemål','eskestørrelse']],
 ['K08','P','Rom og steder','Rom og stader','aktiv','hus','koder',['lagringsplass','hytta','loftet','boden']],
 ['K09','P','Merkelapper til esker','Merkelappar til eskjer','aktiv','hus','koder',['QR','QR-kode','tusjkode','etiketter','PDF']],
 ['K10','P','Les eskekode','Les eskekode','aktiv','hus','finn',['skann','QR']],
 ['K11','P','Reparasjoner','Reparasjonar','aktiv','hus','handle',['ødelagt','fikse','reparere']],
 ['K12','X','Handleliste','Handleliste','aktiv','hus','handle',['handlelista','lister','kjøpe','skaffe']],
 ['K13','X','Bildeforbedring','Biletforbetring','aktiv','hus','',['lysere bilde','originalbilde']],
 ['K14','P','Linsas ordbok','Ordboka til linsa','aktiv','hus','',['ordbok','navn linsa kjenner']],
 ['K15','R','Hjem','Heim','aktiv','ingen','hjem',['forside','start']],
 ['K16','A','Nedtelling og merkedager','Nedteljing og merkedagar','aktiv','privat','',['nedteller','dager til jul']],
 ['K17','X','Søk','Søk','aktiv','hus','',['finn','let']],
 ['K18','R','Min konto','Min konto','aktiv','privat','',['profil','avatar','nisseambassadør']],
 ['K19','R','Huset og medlemmer','Huset og medlemer','aktiv','hus','',['inviter','familiekode','invitasjon']],
 ['K20','R','Innlogging, gjest og kikk','Innlogging, gjest og kikk','aktiv','privat','',['logg inn','gjest','Nysgjerrigper','se deg rundt']],
 ['K21','R','Hjelp fra Tommy','Hjelp frå Tommy','aktiv','ingen','',['Tommy','hjelp','tips']],
 ['K22','R','Meld fra','Meld frå','aktiv','privat','',['feil','forslag','tilbakemelding']],
 ['K23','R','Språk og visning','Språk og vising','aktiv','privat','',['nynorsk','bokmål','dag','natt','målform']],
 ['K24','R','Hjelpemidler','Hjelpemiddel','aktiv','privat','',['tekststørrelse','stor tekst','kontrast','rolig side','les opp']],
 ['K25','X','Snø og musikk','Snø og musikk','aktiv','privat','',['snøfall','minispiller']],
 ['K26','R','Legg på hjemskjermen','Legg på heimeskjermen','aktiv','ingen','',['last ned appen','installer','app']],
 ['K27','U','Jukeboksen og julesanger','Jukeboksen og julesongar','aktiv','ingen','jukeboks',['Jukeboksen','allsang','sangtekst']],
 ['K28','X','Vis på TV','Vis på TV','aktiv','ingen','jukeboks',['casting','skjermdeling','TV']],
 ['K29','V','Juleverksted','Juleverkstad','aktiv','privat','verksted',['snølykter','byggeprosjekt']],
 ['K30','A','Juleplan','Juleplan','planlagt','hus','',['gjøremål','hvem gjør hva']],
 ['K31','A','Julepakker','Julepakkar','planlagt','hus','',['gaver','gaveliste','gjemmested']],
 ['K32','A','Julebesøk','Julebesøk','planlagt','hus','',['besøk','romjulsbesøk']],
 ['K33','M','Julemat','Julemat','planlagt','hus','',['oppskrifter','julemeny','steketid']],
 ['K34','X','Handleliste til mat','Handleliste til mat','planlagt','hus','handle',['matliste','ingredienser']],
 ['K35','M','Julebakst','Julebakst','planlagt','hus','',['de sju slagene','kaker','bakeplan']],
 ['K36','F','Juletradisjoner','Juletradisjonar','planlagt','hus','',['skikker','norsk jul']],
 ['K37','F','Juleminner','Juleminne','planlagt','hus','',['bilder fra jula','historier']],
 ['K38','F','Familiesider','Familiesider','planlagt','hus','',['familien','roller','allergier']],
 ['K39','U','Julefilm og -TV','Julefilm og -TV','planlagt','hus','',['filmkveld','sendetider']],
 ['K40','U','Kulespill og kappleik','Kulespel og kappleik','planlagt','hus','',['spill','poeng','lek']],
 ['K41','U','Spillelister','Spelelister','planlagt','hus','jukeboks',['flere julesanger']],
 ['K42','U','Stemning på TV','Stemning på TV','planlagt','ingen','',['peis','stemningsskjerm'],true],
 ['K43','U','Musikkboks','Musikkboks','planlagt','privat','',['kjøleskapsmagnet','bestilling'],true],
 ['K44','V','Juleverksted videre','Juleverkstad vidare','planlagt','privat','verksted',['maler','byggebok','materialer']],
 ['K45','R','Guidet tur','Guida tur','planlagt','privat','',['omvisning','første gang']],
 ['K46','R','Demofilm','Demofilm','planlagt','ingen','',['video','landingsside']],
 ['K47','R','Engelsk','Engelsk','pause','privat','',['English']],
 ['K48','X','Gjenkjenning på nett','Attkjenning på nett','planlagt','hus','',['nettversjon','kamera på nett'],true],
 ['K49','X','Fjern bakgrunn','Fjern bakgrunn','planlagt','hus','',['bakgrunnsfjerning'],true],
 ['K50','X','Se nærmere','Sjå nærare','planlagt','hus','',['full oppløsning','detaljer']],
 ['K51','X','Varsel ved mørkt bilde','Varsel ved mørkt bilete','planlagt','ingen','',['uskarpt','for mørkt']],
 ['K52','R','Effekter og spillifisering','Effektar og spelifisering','planlagt','privat','',['magi','effekter']],
 ['K53','F','Adventskalender','Adventskalender','kandidat','hus','',['luker','advent']],
 ['K54','A','Julebudsjett','Julebudsjett','kandidat','privat','',['budsjett','penger']],
 ['K55','A','Ønskelister','Ønskjelister','kandidat','delt','',['ønsker','ønskeliste']],
 ['K56','A','Nissekamerat','Nissekamerat','kandidat','delt','',['hemmelig gavebytte','secret santa']],
 ['K57','F','Julekort og hilsener','Julekort og helsingar','kandidat','hus','',['julekort','takkeliste']],
 ['K58','N','Lokale arrangementer','Lokale arrangement','kandidat','apen','',['julemarked','juletretenning','konsert','gudstjeneste']],
 ['K59','N','Dugnad og frivillighet','Dugnad og frivilligheit','kandidat','apen','',['dugnad','vakt','frivillig']],
 ['K60','N','Brukt pynt','Brukt pynt','kandidat','apen','',['låne','bytte','gi bort','selge']],
 ['K61','A','Delt jul','Delt jul','kandidat','delt','',['to hjem','annenhver jul']],
 ['K62','X','Påminnelser','Påminningar','kandidat','hus','',['varsler','frister']],
 ['K63','P','Juletreet','Juletreet','kandidat','hus','',['juletre','juletrefot','hogst']],
 ['K64','P','Gjenbruk og sortering','Attbruk og sortering','kandidat','hus','',['bærekraft','kildesortering','gjenbruk']],
 ['N01','R','Innhold','Innhald','aktiv','ingen','innhold',['alle områder','utforsk','alt']],
 ['N02','R','Mine snarveier','Mine snarvegar','planlagt','privat','',['favoritter','snarvei']],
 ['N03','X','Del med','Del med','planlagt','delt','',['deling','del']],
 ['N04','R','Personvern og trygghet','Personvern og tryggleik','planlagt','privat','',['samtykke','barn og bilder']],
 ['N05','X','Skriv ut','Skriv ut','kandidat','ingen','',['papir','storskrift','PDF']],
 ['N06','R','Lån bort skjermen','Lån bort skjermen','kandidat','privat','',['barnemodus','voksenlås']],
 ['N07','A','Byttelapp- og gavekortvakt','Byttelapp- og gåvekortvakt','kandidat','hus','',['byttelapp','gavekort','kvittering']]
];
const MOD=L.map(([id,omr,nb,nn,status,data,side,sok,kost])=>Object.freeze({id,omr,nb,nn,status,data,side,sok:Object.freeze(sok),kost:!!kost}));
const AV=new Map(MOD.map(m=>[m.id,m])),lav=s=>String(s||'').toLowerCase();
window.MODULER=Object.freeze({
 OMR:Object.freeze(OMR.map(Object.freeze)),MOD:Object.freeze(MOD),
 mod:id=>AV.get(id)||null,
 iOmr:o=>MOD.filter(m=>m.omr===o),
 forSide:s=>MOD.filter(m=>m.side===s),
 navn:(id,sprak)=>{const m=AV.get(id);return m?(sprak==='nn'?m.nn:m.nb):''},
 // treff på navn og søkeord i begge målformer, for søket senere
 finn:q=>{const t=lav(q).trim();return t?MOD.filter(m=>[m.nb,m.nn,...m.sok].some(x=>lav(x).includes(t))):[]}
});
})();
