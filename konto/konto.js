{ // Innlogging, hjem (delt per hus) og skylagring for nettversjonen. Appen (app.js) lastes først når et hjem er valgt.
const $=i=>document.getElementById(i),C=window.JULEPYNT||{},root=document.documentElement;
const lagret=(s,k,v)=>{try{if(v===undefined)return s.getItem(k);v===null?s.removeItem(k):s.setItem(k,v)}catch{return null}};
// Invitasjonslenke: ?kode=ABC123 fyller ut koden (huskes i fanen til innloggingen er ferdig)
{const k=new URLSearchParams(location.search).get('kode');if(k)lagret(sessionStorage,'jp-kode',k.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12))}
const INV=()=>lagret(sessionStorage,'jp-kode')||'',invFerdig=()=>lagret(sessionStorage,'jp-kode',null);
const del=async(tekst,url,ok)=>{const t=window.JP?JP.t(tekst):tekst;try{if(navigator.share){await navigator.share({title:'Christ-Mess?',text:t,url});return}}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(t+(url?' '+url:''));ok?.('Kopiert. Lim det inn i en melding.')}catch{ok?.('Klarte ikke å kopiere. Skriv koden av.')}};
root.dataset.t=lagret(localStorage,'lys')||(matchMedia('(prefers-color-scheme:dark)').matches?'natt':'dag');
const sb=C.url&&C.key?supabase.createClient(C.url,C.key,{auth:{flowType:'pkce'}}):null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const FEIL={captcha_failed:'Robot-sjekken feilet. Last siden på nytt og prøv igjen.',otp_expired:'Lenken er brukt eller utløpt. Be om en ny.',over_email_send_rate_limit:'Det er sendt for mange e-poster nå. Vent litt og prøv igjen.',over_request_rate_limit:'For mange forsøk. Vent litt og prøv igjen.',email_address_invalid:'E-postadressen ser ikke riktig ut.',signup_disabled:'Registrering er stengt akkurat nå.',anonymous_provider_disabled:'Gjeste-innlogging er ikke skrudd på ennå.',P0001:'Du kan være med i opptil tre hjem. Forlat ett først.',P0002:'Fant ingen hus med den koden. Sjekk at den er skrevet riktig.'};
const feil=e=>FEIL[e?.code]||(e?.name==='AuthRetryableFetchError'?'Fikk ikke kontakt. Sjekk nettforbindelsen.':'Noe gikk galt. Prøv igjen.');
// Nisse-avatarer: de seks nisseambassadørene (KI-genererte illustrasjoner). Bildene ligger i img/nisser i tre størrelser.
// [id, navn, rolle, filnavn, kjønn (k/m)]. Id-en er lagret i profilene og skal aldri endres. Bare navnet vises, og det er alltid hentet fra Bibelen.
const NISSER=[
 ['signe','Sara','Bestemor','nisse-01-bestemor','k'],
 ['olav','Johannes','Bestefar','nisse-02-bestefar','m'],
 ['ingrid','Maria','Mor','nisse-03-mor','k'],
 ['henrik','Josef','Far','nisse-04-far','m'],
 ['maya','Ruth','Tenåring','nisse-05-tenaring','k'],
 ['leo','Samuel','Barn','nisse-06-barn','m']];
// Kjønn per nisse. Valgt kjønn løfter fram nissene som passer.
const KJ=Object.fromEntries(NISSER.map(n=>[n[0],n[4]]));
// Profilen til hver nisse, fra karakterarket (fase 5). Hvert felt er [bokmål, nynorsk]. «navnet» sier hvem i Bibelen nissen er oppkalt etter. Aksent = personlig farge.
const PROFIL={
 signe:{alder:78,aksent:'#7A3548',tilnavn:['Hjertet','Hjartet'],
  app:['Ødelagt pynt og reparasjon','Øydelagd pynt og reparasjon'],
  trekk:['Tålmodig, omsorgsfull og flink med hendene.','Tolmodig, omsorgsfull og flink med hendene.'],
  saer:['Klarer aldri å kaste en knust julekule. Hun har en hel skuff med «kanskje-deler» – og glemmer hvor hun la dem.','Klarer aldri å kaste ei knust julekule. Ho har ei heil skuffe med «kanskje-delar» – og gløymer kvar ho la dei.'],
  elsker:['Kjøkkenbordet i desembermørket, med pepperkakedeig, varm kaffe og et barnebarn som hjelper henne å lime gammel pynt.','Kjøkenbordet i desembermørkret, med pepparkakedeig, varm kaffi og eit barnebarn som hjelper henne å lime gammal pynt.'],
  replikk:['Litt lim og litt tålmodighet, så er den finere enn ny.','Litt lim og litt tolmod, så er han finare enn ny.'],
  navnet:['Oppkalt etter Sara i 1. Mosebok. Hun bakte til uventede gjester og lo da hun fikk høre at det ikke var for sent.','Kalla opp etter Sara i 1. Mosebok. Ho baka til uventa gjester og lo då ho fekk høyre at det ikkje var for seint.'],
  alt:['Bestemor-nissen Sara i lusekofte og vevd forkle, med runde messingbriller og rød topplue, reparerer en gammel julekule. (KI-generert illustrasjon)','Bestemor-nissen Sara i lusekofte og vevd forkle, med runde messingbriller og raud topplue, reparerer ei gammal julekule. (KI-generert illustrasjon)']},
 olav:{alder:80,aksent:'#C27D38',tilnavn:['Minnevokteren','Minnevaktaren'],
  app:['Samlingen','Samlinga'],
  trekk:['Lun, fortellerglad og observant.','Lun, forteljarglad og merksam.'],
  saer:['Begynner alltid å fortelle historien bak én julekule når alle skal pakke raskt. Blir stille om noen kaller gammel pynt «skrot».','Byrjar alltid å fortelje soga bak éi julekule når alle skal pakke fort. Blir stille om nokon kallar gammal pynt «skrot».'],
  elsker:['Når eskene åpnes på stuegulvet og barnebarna kjenner igjen pynten fra i fjor.','Når eskene blir opna på stovegolvet og barnebarna kjenner att pynten frå i fjor.'],
  replikk:['Denne kula har hengt på treet lenger enn pappaen din har levd.','Denne kula har hange på treet lenger enn pappaen din har levd.'],
  navnet:['Oppkalt etter Johannes, disippelen som i Bibelen skriver ned det han har sett, så andre kan få del i det.','Kalla opp etter Johannes, disippelen som i Bibelen skriv ned det han har sett, så andre kan få del i det.'],
  alt:['Bestefar-nissen Johannes i grønn strikkevest og topplue sitter i en rullestol av tre og messing med lyslenke, og holder en gammel glasskule. (KI-generert illustrasjon)','Bestefar-nissen Johannes i grøn strikkevest og topplue sit i ein rullestol av tre og messing med lyslenkje, og held ei gammal glaskule. (KI-generert illustrasjon)']},
 ingrid:{alder:40,aksent:'#365B73',tilnavn:['Pakkemesteren','Pakkemeisteren'],
  app:['Esker og merkelapper','Esker og merkelappar'],
  trekk:['Handlekraftig, varm og praktisk.','Handlekraftig, varm og praktisk.'],
  saer:['Ser ut til å ha full kontroll, men leter ofte etter tusjen. Den sitter bak øret.','Ser ut til å ha full kontroll, men leitar ofte etter tusjen. Han sit bak øyret.'],
  elsker:['Det rolige kvarteret sent lille julaften, når siste eske er lukket og huset lukter granbar og klementiner.','Det rolege kvarteret seint veslejulaftan, når siste eska er lukka og huset luktar granbar og klementinar.'],
  replikk:['Skriv nummer på esken med én gang – ellers lover jeg at vi angrer i desember!','Skriv nummer på eska med éin gong – elles lovar eg at me angrar i desember!'],
  navnet:['Oppkalt etter Maria, som svøpte det kjæreste hun hadde, la det i en krybbe og gjemte alt i hjertet.','Kalla opp etter Maria, som sveipte det kjæraste ho hadde, la det i ei krubbe og gøymde alt i hjartet.'],
  alt:['Mor-nissen Maria i vinterblå strikkegenser og grønt arbeidsforkle, med tusj bak øret og en pappeske under armen. (KI-generert illustrasjon)','Mor-nissen Maria i vinterblå strikkegenser og grønt arbeidsforkle, med tusj bak øyret og ei pappeske under armen. (KI-generert illustrasjon)']},
 henrik:{alder:38,aksent:'#B85D3B',tilnavn:['Lysmesteren','Lysmeisteren'],
  app:['Deling og invitasjoner','Deling og invitasjonar'],
  trekk:['Optimistisk, gjestfri og smittende entusiastisk.','Optimistisk, gjestfri og smittande entusiastisk.'],
  saer:['Tror alltid at knuten på lyslenken er lett å løse – og ender viklet inn selv. Tåler ikke at noen blir sittende alene i jula.','Trur alltid at knuten på lyslenkja er lett å løyse – og endar sjølv innvikla. Toler ikkje at nokon blir sitjande åleine i jula.'],
  elsker:['Når ytterdøra går opp, skoene hoper seg opp i gangen og stua fylles av prat på tvers av generasjoner.','Når ytterdøra går opp, skorne hopar seg opp i gangen og stova blir fylt av prat på tvers av generasjonar.'],
  replikk:['Bare gi meg to minutter med denne ledningen, så blir det jul i hele gata!','Berre gjev meg to minutt med denne leidninga, så vert det jul i heile gata!'],
  navnet:['Oppkalt etter Josef, som sto foran fulle hus i Betlehem. Derfor står døra hans alltid åpen.','Kalla opp etter Josef, som stod framfor fulle hus i Betlehem. Difor står døra hans alltid open.'],
  alt:['Far-nissen Josef i kobberfarget strikkegenser og lang rød topplue, viklet inn i en lysende lyslenke, holder fram et støpsel. (KI-generert illustrasjon)','Far-nissen Josef i koparfarga strikkegenser og lang raud topplue, innvikla i ei lysande lyslenkje, held fram eit støpsel. (KI-generert illustrasjon)']},
 maya:{alder:15,aksent:'#6D5485',tilnavn:['Julelyd','Julelyd'],
  app:['Jukeboksen','Jukeboksen'],
  trekk:['Kreativ og lojal, med skarp og varm humor.','Kreativ og lojal, med skarp og varm humor.'],
  saer:['Later som hun er lei av julesanger, men bruker flest timer på den perfekte spillelista – så både bestemor og lillebror smiler.','Lèt som ho er lei av julesongar, men brukar flest timar på den perfekte spelelista – så både bestemor og veslebror smiler.'],
  elsker:['En gammel, knitrende juleplate i skumringen mens snøen faller.','Ei gammal, knitrande juleplate i skumringa medan snøen fell.'],
  replikk:['Jeg hører egentlig ikke på julemusikk – men akkurat denne plata er obligatorisk.','Eg høyrer eigentleg ikkje på julemusikk – men akkurat denne plata er obligatorisk.'],
  navnet:['Oppkalt etter Ruth i Bibelen. Hun ville ikke forlate den hun var glad i, og sanket aks på åkeren til kvelden kom.','Kalla opp etter Ruth i Bibelen. Ho ville ikkje forlate den ho var glad i, og sanka aks på åkeren til kvelden kom.'],
  alt:['Tenåringsnissen Ruth i plommefarget strikkegenser, med fletter, rød topplue og messing-hodetelefoner, og en vinylplate under armen. (KI-generert illustrasjon)','Tenåringsnissen Ruth i plommefarga strikkegenser, med fletter, raud topplue og messing-hovudtelefonar, og ei vinylplate under armen. (KI-generert illustrasjon)']},
 leo:{alder:6,aksent:'#E5A93C',tilnavn:['Oppdageren','Oppdagaren'],
  app:['Nedtellingen og Nisselinsa','Nedteljinga og Nisselinsa'],
  trekk:['Nysgjerrig, undrende og full av glede.','Nysgjerrig, undrande og full av glede.'],
  saer:['Synes venting er verdens vanskeligste jobb. Blir litt mørkredd på loftet, derfor har han alltid med seg messinglykta.','Synest venting er den vanskelegaste jobben i verda. Blir litt mørkredd på loftet, difor har han alltid med seg messinglykta.'],
  elsker:['Å lyse inn i mørke kroker på jakt etter glemte julekuler.','Å lyse inn i mørke krokar på jakt etter gløymde julekuler.'],
  replikk:['Se her! Lykten fant en kule som hadde gjemt seg helt bakerst!','Sjå her! Lykta fann ei kule som hadde gøymt seg heilt bakarst!'],
  navnet:['Oppkalt etter gutten Samuel, som våknet om natta mens lampa ennå brant, og svarte: Her er jeg.','Kalla opp etter guten Samuel, som vakna om natta medan lampa enno brann, og svara: Her er eg.'],
  alt:['Barnenissen Samuel i grønn selebukse, spiss rød og mintgrønn topplue og honninggult skjerf, holder en lysende messinglykt. (KI-generert illustrasjon)','Barnenissen Samuel i grøn selebukse, spiss raud og mintgrøn topplue og honninggult skjerf, held ei lysande messinglykt. (KI-generert illustrasjon)']}};
const nn=()=>window.JP?.inn?.sprak==='nn',L=p=>p[nn()?1:0];
// De gamle, tegnede nissene peker på den nye nissen som ligner mest, så lagrede valg virker.
const GAMLE={rod:'olav',gronn:'henrik',bla:'ingrid',rosa:'maya',gull:'leo',pepper:'signe',baby:'leo',ungdom:'maya',tante:'ingrid',onkel:'henrik'};
// Tomt kallenavn: registrerte får et tilfeldig julenavn, gjester får «Gjest» og tre sifre
const JULENAVN=['Rudolf','Komet','Kupido','Danser','Lyn','Torden','Grinchen','Miss Sophie','Hovmester James','Admiral von Schneider','Sir Toby','Mr. Pommeroy','Mr. Winterbottom','Snekker Andersen','Askepott','Prinsesse Gulltopp','Nøtteknekkeren','Julebukken','Marsipangrisen','Mandelvinneren','Stjernegutten','Lucia','Grautnissen','Pepperkakebakeren','Lussekatten','Pinnekjøttprinsen','Ribbedronninga','Kransekaka','Gløggmesteren','Snøengelen'];
const trekk=ikke=>{let n;do n=JULENAVN[Math.floor(Math.random()*JULENAVN.length)];while(n===ikke);return n},gjestNavn=()=>'Gjest'+(100+Math.floor(Math.random()*900));
const nokkel=a=>String(a||'').split('~')[0]; // garderoben står bak nøkkelen: «henrik~213»
const nisseAv=a=>{const k=nokkel(a);return NISSER.find(x=>x[0]===(GAMLE[k]||k))||NISSER[0]};
function figur(id,s=60){
  if(!id)return `<svg class="nisse-fig tom" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IKO.lue}</svg>`; // ingen nisse valgt ennå
  const n=nisseAv(id),f='img/nisser/'+n[3]+'-avatar-',D=draktAv(id),lag=D.l||D.b||D.s?draktLag(n,D,'a'):'';
  const img=`<img class="nisse-fig" src="${f}96x96.png" srcset="${f}48x48.png 48w,${f}96x96.png 96w,${f}192x192.png 192w" sizes="${s}px" width="${s}" height="${s}" alt="" decoding="async" draggable="false">`;
  return lag?`<span class="nisse-drakt" style="width:${s}px;height:${s}px">${img}${lag}</span>`:img;
}
// ---- Garderobe: luefarge, briller og skjerf. Lagres bak nøkkelen i avatar-feltet («henrik~213»), så den følger kontoen og vises for huset.
const LUER=[['',['Rød','Raud']],['#2f8a4c',['Grønn','Grøn']],['#2d63b8',['Blå','Blå']],['#8048b0',['Lilla','Lilla']],['#e0a81e',['Gull','Gull']]];
const BRILLER=[['',['Ingen','Ingen']],['runde',['Runde','Runde']],['stjerne',['Stjerner','Stjerner']]];
const SKJERF=[['',['Ingen','Ingen']],['#c8322b',['Rødt','Raudt']],['#2f8a4c',['Grønt','Grønt']],['#2d63b8',['Blått','Blått']],['#e0a81e',['Gult','Gult']]];
// Ankerpunkter i bildene: øynene (to punkter) og halsen (midtpunkt og bredde), for portrett (192×192) og helfigur (504×700).
// Bestemor (signe) har alltid brillene sine på, og barnet (leo) har alltid skjerfet sitt.
const ANKER={
 signe:{a:{s:[100,133,70]},h:{s:[258,222,80]}},
 olav:{a:{o:[[81,89],[112,92]],s:[98,150,80]},h:{o:[[237,126],[265,129]],s:[266,200,80]}},
 ingrid:{a:{o:[[77,90],[108,90]],s:[93,139,62]},h:{o:[[216,136],[258,132]],s:[248,191,70]}},
 henrik:{a:{o:[[89,86.5],[111.5,86]],s:[100,133,64]},h:{o:[[234,112],[265,108]],s:[242,176,74]}},
 maya:{a:{o:[[73,90],[106,88]],s:[90,141,60]},h:{o:[[226,124],[265,120]],s:[245,184,68]}},
 leo:{a:{o:[[79.5,91.6],[112,91.8]]},h:{o:[[223,201],[280,201]]}}};
const draktAv=a=>{const k=String(a||'').split('~')[1]||'',t=i=>+k[i]||0;return{l:t(0)%LUER.length,b:t(1)%BRILLER.length,s:t(2)%SKJERF.length}};
const draktKode=D=>D.l||D.b||D.s?`~${D.l}${D.b}${D.s}`:'';
const r1=n=>Math.round(n*10)/10;
function mork(hex,f=.62){const v=parseInt(hex.slice(1),16);return'#'+[16,8,0].map(s=>Math.round(((v>>s)&255)*f).toString(16).padStart(2,'0')).join('')}
function brilleSvg(stil,[[x1,y1],[x2,y2]]){
  const d=Math.hypot(x2-x1,y2-y1),h=d/2,r=d*.43,w=Math.max(1,d*.062),a=r1(Math.atan2(y2-y1,x2-x1)*57.2958);
  const arm=`M${r1(-h-r)} ${r1(-r*.1)}l${r1(-r*.75)} ${r1(-r*.25)}M${r1(h+r)} ${r1(-r*.1)}l${r1(r*.75)} ${r1(-r*.25)}`;
  let g;
  if(stil==='runde')g=`<g fill="#ffffff30" stroke="#2b211c"><circle cx="${r1(-h)}" r="${r1(r)}"/><circle cx="${r1(h)}" r="${r1(r)}"/></g><path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${r1(w*.7)}" d="M${r1(-h-r*.55)} ${r1(-r*.35)}q${r1(r*.25)} ${r1(-r*.35)} ${r1(r*.65)} ${r1(-r*.4)}M${r1(h-r*.55)} ${r1(-r*.35)}q${r1(r*.25)} ${r1(-r*.35)} ${r1(r*.65)} ${r1(-r*.4)}"/><path fill="none" stroke="#2b211c" d="M${r1(-h+r)} ${r1(-r*.2)}Q0 ${r1(-r*.6)} ${r1(h-r)} ${r1(-r*.2)}${arm}"/>`;
  else{const st=cx=>{let p=[];for(let i=0;i<10;i++){const R=i%2?r*.6:r*1.28,v=Math.PI*(i/5-.5);p.push(r1(cx+R*Math.cos(v))+','+r1(R*Math.sin(v)))}return`<polygon points="${p.join(' ')}"/>`};
    g=`<g fill="#ffe07a3a" stroke="#c98f12">${st(-h)}${st(h)}</g><path fill="none" stroke="#c98f12" d="M${r1(-h+r*.7)} ${r1(-r*.15)}Q0 ${r1(-r*.5)} ${r1(h-r*.7)} ${r1(-r*.15)}${arm}"/>`}
  return`<g class="nd-brille" transform="translate(${r1((x1+x2)/2)} ${r1((y1+y2)/2)}) rotate(${a})" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round">${g}</g>`;
}
function skjerfSvg(farge,[cx,cy,w]){
  // Et tykt strikkeskjerf: bånd rundt halsen, knute og to haler med frynser. Skygge og lys med halvgjennomsiktige lag, så det ikke trengs id-er.
  const h=w*.3,m=mork(farge),sw=r1(Math.max(.7,w*.016)),P=(x,y)=>r1(cx+x*w)+' '+r1(cy+y*w);
  const band=`M${P(-.5,-.09)}Q${P(0,.2)} ${P(.5,-.09)}Q${P(.53,.06)} ${P(.46,.2)}Q${P(0,.5)} ${P(-.46,.2)}Q${P(-.53,.06)} ${P(-.5,-.09)}Z`;
  const lys=`M${P(-.44,-.04)}Q${P(0,.24)} ${P(.44,-.04)}Q${P(0,.33)} ${P(-.44,-.04)}Z`;
  const skygge=`M${P(-.44,.19)}Q${P(0,.47)} ${P(.44,.19)}Q${P(0,.53)} ${P(-.44,.19)}Z`;
  const hale=(x,y,l,b,v)=>{const c=Math.cos(v),s=Math.sin(v),Q=(u,t)=>P(x+u*c-t*s,y+u*s+t*c);
    let fr='';for(let i=0;i<5;i++){const u=-b/2+b*(i+.5)/5;fr+=`M${Q(u,l-.005)}L${Q(u,l+.07)}`}
    return`<path d="M${Q(-b/2,0)}L${Q(b/2,0)}L${Q(b*.56,l)}L${Q(-b*.56,l)}Z" fill="${farge}" stroke="${m}" stroke-width="${sw}"/><path d="M${Q(-b*.55,l*.72)}L${Q(b*.55,l*.72)}M${Q(-b*.56,l*.86)}L${Q(b*.56,l*.86)}" stroke="#fff8ec" stroke-width="${r1(w*.045)}" opacity=".9"/><path d="M${Q(0,.01)}L${Q(0,l*.66)}" stroke="#000" stroke-opacity=".15" stroke-width="${r1(b*w*.85)}" stroke-dasharray="${r1(w*.011)} ${r1(w*.02)}"/><path d="${fr}" stroke="${farge}" stroke-width="${r1(w*.028)}" stroke-linecap="round"/>`};
  return`<g class="nd-skjerf" stroke-linejoin="round">${hale(.12,.3,.5,.19,.06)}<g opacity=".85">${hale(.26,.27,.42,.17,-.14)}</g><path d="${band}" fill="${farge}" stroke="${m}" stroke-width="${sw}"/><path d="${lys}" fill="#fff" opacity=".13"/><path d="${skygge}" fill="#000" opacity=".18"/><path d="M${P(-.47,.05)}Q${P(0,.35)} ${P(.47,.05)}" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="${r1(w*.2)}" stroke-dasharray="${r1(w*.011)} ${r1(w*.02)}"/><path d="M${P(-.45,.17)}Q${P(0,.47)} ${P(.45,.17)}" fill="none" stroke="#fff8ec" stroke-width="${r1(w*.028)}" opacity=".8"/><ellipse cx="${r1(cx+w*.19)}" cy="${r1(cy+w*.29)}" rx="${r1(w*.12)}" ry="${r1(w*.09)}" fill="${farge}" stroke="${m}" stroke-width="${sw}"/><ellipse cx="${r1(cx+w*.17)}" cy="${r1(cy+w*.27)}" rx="${r1(w*.06)}" ry="${r1(w*.035)}" fill="#fff" opacity=".25"/></g>`;
}
// Lagene over bildet: farget lue (maske og fargeblanding), og briller og skjerf som tegning i bildets egne koordinater
function draktLag(n,D,t){
  const A=ANKER[n[0]]?.[t]||{},v=t==='a'?'0 0 192 192':'0 0 504 700';let s='',o='';
  if(D.l){const u=`img/nisser/${n[3]}-lue-${t==='a'?'avatar':'helfigur'}.png`;const mk=`-webkit-mask-image:url(${u});mask-image:url(${u})`;o+=`<span class="nd-lue" style="background:${LUER[D.l][0]};${mk}"></span>`+(D.l===4?`<span class="nd-lue lys" style="${mk}"></span>`:'')}
  if(D.s&&A.s)s+=skjerfSvg(SKJERF[D.s][0],A.s);
  if(D.b&&A.o)s+=brilleSvg(BRILLER[D.b][0],A.o);
  return o+(s?`<svg class="nd-svg" viewBox="${v}" aria-hidden="true">${s}</svg>`:'');
}
// Bilde av hovedhjemmet: rødt trehus i snø med lys i vinduene, krans på døra og lysslynge under taket.
const HUSBILDE=`<svg class="hj-bilde" viewBox="0 0 160 120" role="img" aria-label="Bilde av hjemmet"><defs><linearGradient id="hb-h" y2="1"><stop offset="0" stop-color="#10261f"/><stop offset="1" stop-color="#2d5249"/></linearGradient><radialGradient id="hb-g"><stop offset="0" stop-color="#ffd77a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd77a" stop-opacity="0"/></radialGradient><clipPath id="hb-k"><rect width="160" height="120" rx="14"/></clipPath></defs><g clip-path="url(#hb-k)">
<rect width="160" height="120" fill="url(#hb-h)"/><circle cx="134" cy="22" r="9" fill="#f5ecdd" opacity=".92"/><circle cx="138" cy="19" r="8" fill="#163029"/>
<g fill="#f5ecdd">${[[14,14],[30,30],[52,10],[96,16],[112,36],[150,44],[8,52],[70,22]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g>
<path d="M0 90C30 80 60 86 90 82S140 84 160 80V120H0Z" fill="#dfe8e4"/>
${[[16,96,1],[146,94,.85],[30,100,.7]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-46L-14-18H-6L-18 4H18L6-18H14Z" fill="#1f4a3c" stroke="#10261f" stroke-width="1.5" stroke-linejoin="round"/><path d="M0-46L-6-34L0-36L6-34ZM-10-20L0-24L10-20L6-18H-6ZM-14 2L0-4L14 2" fill="#f5f7f5"/><rect x="-2.5" y="4" width="5" height="6" fill="#5c3a26"/></g>`).join('')}
<circle cx="66" cy="73" r="16" fill="url(#hb-g)"/><circle cx="102" cy="73" r="16" fill="url(#hb-g)"/>
<rect x="96" y="30" width="10" height="18" fill="#6b4a3c" stroke="#1c2a26" stroke-width="2"/><path d="M94 30h14v-4h-14z" fill="#f5f7f5"/><path d="M101 24C96 18 106 14 100 8" stroke="#dfe8e4" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
<rect x="44" y="56" width="72" height="44" fill="#b3231c" stroke="#1c2a26" stroke-width="2.5"/>
<path d="M52 56V100M60 56V100M68 56V100M92 56V100M100 56V100M108 56V100" stroke="#8e1d18" stroke-width="1" opacity=".7"/>
<rect x="44" y="56" width="4" height="44" fill="#f5ecdd"/><rect x="112" y="56" width="4" height="44" fill="#f5ecdd"/>
<path d="M36 60L80 28L124 60Z" fill="#3a2a24" stroke="#1c2a26" stroke-width="2.5" stroke-linejoin="round"/><path d="M36 60L80 28L124 60L118 61L80 35L42 61Z" fill="#f5f7f5"/>
${[[46,59,'#ff847b'],[54,53,'#f0bf6d'],[62,47,'#8ccfb0'],[70,41,'#ff847b'],[80,35,'#f0bf6d'],[90,41,'#8ccfb0'],[98,47,'#ff847b'],[106,53,'#f0bf6d'],[114,59,'#8ccfb0']].map(([x,y,f])=>`<circle cx="${x}" cy="${y+3}" r="1.6" fill="${f}"/>`).join('')}
<g stroke="#1c2a26" stroke-width="2"><rect x="58" y="66" width="16" height="15" fill="#f7c95e"/><rect x="94" y="66" width="16" height="15" fill="#f7c95e"/><path d="M66 66V81M58 73.5H74M102 66V81M94 73.5H110" stroke-width="1.6"/><rect x="74" y="76" width="16" height="24" fill="#2f5a4a"/></g>
<circle cx="82" cy="84" r="4.6" fill="none" stroke="#2f8a5c" stroke-width="2.6"/><path d="M80 87l2-2 2 2-2 1z" fill="#d03a2f"/><circle cx="87" cy="90" r=".9" fill="#f0bf6d"/>
<path d="M0 100C40 95 120 95 160 100V120H0Z" fill="#f5f7f5"/><path d="M76 100h12l4 20h-20z" fill="#e4ebe7"/>
<g fill="#ffffff" opacity=".8">${[[20,40],[44,22],[60,46],[88,14],[120,30],[130,60],[140,72],[10,70],[34,64],[150,100],[124,108]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g></g></svg>`;
// ---- Julehus i 3D (Min heim): eieren av et hjem kan velge blant seks hus. Uten valg vises det hvite bolighuset.
const HUSID=['bolig1','bolig2','hytte1','hytte2','smaa1','smaa2'],husAv=h=>HUSID.includes(h?.hus)?h.hus:'bolig1';
const husNavn=id=>window.HUS3D?.liste.find(x=>x.id===id)?.navn||'Julehus';
const kanVelgeHus=h=>h.rolle==='eier'&&!!window.HUS3D;
// Adressen vises kort: bare gate og nummer, uten postnummer og sted. Husnummeret står på skiltet ved døra.
const kortAdr=a=>String(a||'').replace(/\s+\d{4}\s+\D.*$/,'').split(',').map(x=>x.trim()).filter((x,i)=>x&&(!i||/^\D.*\d/.test(x))).join(', ');
const husNr=a=>{const m=kortAdr(a).match(/\D\s*(\d{1,4})\s?([a-zæøå])?$/i);return m?m[1]+(m[2]||'').toUpperCase():''};
const husBilde=h=>window.HUS3D?`<canvas class="hj-bilde hj-3d" width="640" height="480" data-hus="${husAv(h)}" data-nr="${husNr(h.adresse)}" role="img" aria-label="${esc(husNavn(husAv(h)))} i julepynt"></canvas>`:HUSBILDE;
let snurrer=[];
const roligSide=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('rolig');
const tt=x=>window.JP?JP.t(x):x;
const skarp=cv=>{const w=Math.round(Math.min(2,(window.devicePixelRatio||1)*(parseFloat(getComputedStyle(document.documentElement).zoom)||1))*cv.clientWidth);if(w&&Math.abs(cv.width-w)>2){cv.width=w;cv.height=Math.round(w*.75)}}; // like mange piksler som skjermen viser
function husSnurr(stopp){snurrer.forEach(s=>s.stopp());snurrer=[];if(stopp||!window.HUS3D)return;
  document.querySelectorAll('#konto canvas[data-hus]').forEach(cv=>{if(!cv.offsetParent)return;if(cv.dataset.nr!==undefined)skarp(cv);snurrer.push(HUS3D.snurr(cv,cv.dataset.hus,{fart:cv.closest('#ko-husvalg')?.15:.2,rolig:roligSide(),nr:cv.dataset.nr}))})}
const lukkHusvalg=()=>{$('ko-husvalg').hidden=true;$('hv-liste').innerHTML='';document.querySelector('[data-husvalg]')?.setAttribute('aria-expanded','false')};
function visHusvalg(){const h=hjem.find(x=>x.id===aktivt),boks=$('ko-husvalg'),apen=boks.hidden;lukkRediger();if(!apen)lukkHusvalg();else{boks.hidden=false;document.querySelector('[data-husvalg]')?.setAttribute('aria-expanded','true')}
  if(apen){const v=husAv(h);$('hv-liste').innerHTML=HUS3D.liste.map(x=>`<button type="button" class="hv-knapp${x.id===v?' valgt':''}" data-hus-id="${x.id}" aria-pressed="${x.id===v}"><canvas width="240" height="180" data-hus="${x.id}" aria-hidden="true"></canvas><small>${esc(x.navn)}</small></button>`).join('')}
  husSnurr();if(apen)boks.scrollIntoView({block:'nearest',behavior:'smooth'})}
$('ko-husvalg').addEventListener('click',async e=>{const id=e.target.closest('[data-hus-id]')?.dataset.husId;if(!id)return;const h=hjem.find(x=>x.id===aktivt);if(!h||id===husAv(h))return;
  const{error}=await sb.from('hjem').update({hus:id}).eq('id',h.id);if(error){$('ko-feil').textContent=feil(error);return}h.hus=id;visKonto();$('ko-feil').textContent=window.JP?JP.t('Huset er byttet.'):'Huset er byttet.'});
// Ikon i same stil som merkevarepakken (strek, 24 × 24, raud detalj i class="a")
const IKO={sted:'<path d="M12 21C7 15.5 5 12.5 5 9.5A7 7 0 0 1 19 9.5C19 12.5 17 15.5 12 21Z"/><circle class="a" cx="12" cy="9.5" r="2.6"/>',lue:'<path d="M5 17C6 10 10 5 15 3C17 2.4 19.5 3 20 5.5C18 5.5 16.8 6.6 17 8.5C17.6 11.5 18.6 14.5 19 17"/><circle cx="20" cy="5.5" r="1.7"/><path class="a" d="M3 17H21V21H3Z"/>',rediger:'<path d="M3 21L4 15L17 2L22 7L9 20Z"/><path class="a" d="M14 5L19 10"/>',nissehus:'<path d="M4 11V21H20V11L12 4Z"/><path class="a" d="M2 12L12 3L22 12"/><circle cx="12" cy="12" r="2.2"/><path d="M8 21V20A4 4 0 0 1 16 20V21Z"/>',kopier:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5A2 2 0 0 0 14 3H6A2 2 0 0 0 4 5V15A2 2 0 0 0 6 17H8"/><path class="a" d="M11 13H17M11 17H15"/>',del:'<path d="M8 10.5L15 6.5M8 13.5L15 17.5"/><circle cx="5.5" cy="12" r="3"/><circle class="a" cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/>',heim:'<path d="M2 11L12 3L22 11H20V21H4V11Z"/><path class="a" d="M9 21V14H15V21"/>',forlat:'<path d="M4 11V21H14"/><path d="M2 12L12 3L18 8.5"/><path class="a" d="M15 17H23M20 14L23 17L20 20"/>',leggtil:'<circle cx="12" cy="12" r="9"/><path class="a" d="M7.5 12H16.5M12 7.5V16.5"/>',loggut:'<path d="M10 4H5V20H10"/><path class="a" d="M10 12H21M17 8L21 12L17 16"/>',lukk:'<circle cx="12" cy="12" r="9"/><path class="a" d="M8.5 8.5L15.5 15.5M15.5 8.5L8.5 15.5"/>',slett:'<path d="M5 7H19L18 21H6Z"/><path class="a" d="M9 6V3H15V6M3 7H21"/><path d="M10 11V17M14 11V17"/>'};
const ik=n=>`<svg class="ko-ik" viewBox="0 0 24 24" aria-hidden="true">${IKO[n]}</svg>`;
document.querySelectorAll('[data-kik]').forEach(e=>e.insertAdjacentHTML('afterbegin',ik(e.dataset.kik)));
// steg: [overskrift, tekst, knapp, felt]
const STEG={start:['Christ-Mess?','Pakk ned, finn fram, og ha orden på julepynten år etter år.'],ny:['Lag en nissekonto','Det er gratis, og pynten deles bare med hjemmet ditt.','Send meg en lenke','e'],inn:['Logg inn','Velkommen tilbake!','Send meg en lenke','e'],post:['Sjekk e-posten','']};
let steg='',kilder=[],epost=false,bruker=null,hjem=[],aktivt=null;
function vis(s,tekst){
  steg=s;const[h,t,k,f='']=STEG[s];$('k-h').textContent=h;if(h==='Christ-Mess?')$('k-h').innerHTML='Christ-Mess<svg class="spm" viewBox="0 0 14 24" aria-hidden="true"><path d="M3.4 7.4a3.6 3.6 0 1 1 5.7 2.9c-1.3.9-2.1 1.6-2.1 3.1v1"/><rect x="5.1" y="14.5" width="3.8" height="2" rx=".6"/><circle cx="7" cy="20.1" r="3.6"/><circle cx="5.8" cy="18.9" r="1" class="gl"/></svg><span class="vh">?</span>';$('k-t').textContent=tekst||t;$('k-valg').hidden=s!=='start';$('k-feil').textContent='';
  const to=s==='ny'||s==='inn';$('k-med').hidden=!to||!kilder.length;$('k-eller').hidden=!to||!kilder.length||!epost;$('kf').hidden=!f||to&&!epost;
  $('k-e').closest('label').hidden=!f.includes('e');$('k-e').disabled=!f.includes('e');$('k-ok').textContent=k||'';
  $('k-bytt').hidden=s==='start';$('k-bytt').textContent=s==='inn'?'Ny her? Lag en konto':'Har du konto? Logg inn';
}
const travel=b=>{for(const e of $('inn').querySelectorAll('button'))e.disabled=b};
const LOGO={google:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 019.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 000 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>'};
async function med(provider){
  if(/^#eske-[\w-]+$/.test(location.hash))lagret(sessionStorage,'mål',location.hash);travel(true);
  const{error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+'/'}});if(error){travel(false);$('k-feil').textContent=feil(error)}
}
// ---- Robot-sjekk (Cloudflare Turnstile): bare når konfig.js har captcha-nøkkel. Hvert token brukes én gang.
let capT='',capW,capV=[];
function capLast(){
  if(!C.captcha||$('cap-js'))return;
  window.capKlar=()=>{capW=turnstile.render('#k-cap',{sitekey:C.captcha,appearance:'interaction-only',callback:t=>{capT=t;capV.splice(0).forEach(f=>f(t))},'expired-callback':()=>{capT=''},'error-callback':()=>{capT=''}})};
  const s=document.createElement('script');s.id='cap-js';s.async=true;s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=capKlar';document.head.append(s);
}
const capToken=()=>!C.captcha?Promise.resolve(undefined):capT?Promise.resolve(capT):new Promise(f=>{$('k-feil').textContent='Et øyeblikk – sjekker at du ikke er en robot …';capV.push(f);setTimeout(()=>f(''),15000)});
const capBrukt=()=>{capT='';if(capW!==undefined)window.turnstile?.reset(capW)};
const capFeil=()=>{travel(false);$('k-feil').textContent='Robot-sjekken ble ikke ferdig. Last siden på nytt og prøv igjen.'};
async function gjest(){
  if(/^#eske-[\w-]+$/.test(location.hash))lagret(sessionStorage,'mål',location.hash);travel(true);$('k-feil').textContent='';
  const captchaToken=await capToken();if(captchaToken==='')return capFeil();$('k-feil').textContent='';
  let r;try{r=await sb.auth.signInAnonymously({options:{captchaToken}})}catch(x){r={error:x}}
  capBrukt();travel(false);if(r.error)return void($('k-feil').textContent=feil(r.error));apne(r.data.user)
}
$('k-valg').onclick=e=>{const s=e.target.closest('button')?.dataset.steg;if(s){vis(s);($('k-med').querySelector('button')||$('k-e')).focus()}};
$('k-med').onclick=e=>{const p=e.target.closest('button')?.dataset.med;if(p)med(p)};
$('k-gjest').onclick=gjest;
const spSync=()=>document.querySelectorAll('#k-sprak [data-sprak]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sprak===(window.JP?.inn.sprak||'nb')));spSync();
$('k-sprak').onclick=e=>{const v=e.target.closest('[data-sprak]')?.dataset.sprak;if(v&&window.JP){JP.sett('sprak',v);spSync()}};
window.tommyEkstra={faq:[
 ['lagres','Hvor lagres pynten, og hva lagres om meg?','Pynten og bildene lagres i huset ditt, og bare de som er med i huset, ser dem. Om deg lagres bare kallenavnet, nissen du valgte, kjønn hvis du oppga det, og e-posten hvis du logget inn med den. Gjester har ingen e-post. Du kan slette kontoen din i <b>Nissehuset</b> øverst.<br><br><b>Hvem lagrer hva?</b> Supabase lagrer kontoen, pynten og bildene på servere i Stockholm (EU). Cloudflare Turnstile sjekker at det er et menneske som logger inn, uten informasjonskapsler for reklame. Vercel leverer selve nettsiden. Appen har ingen sporing og ingen reklame.'],
 ['inviter','Hvordan blir familien med?','Trykk på <b>Nissehuset</b> øverst. Der står koden til huset. Send koden til familien. De velger <b>Fortsett som gjest</b> eller logger inn, og skriver koden under <b>Har du en kode fra familien?</b>'],
 ['bilde','Hvordan legger jeg inn pynt med bilde?','Åpne <b>Samlingen</b> og trykk <b>Ta bilde</b>. Ta bilde av pynten og gi den et navn. Ingenting lagres før du godkjenner det.']],
 sider:[['x:konto','Nissehuset','Kontoen din, huset og koden til familien']],hus:()=>hjem.find(h=>h.id===aktivt)?.navn||'',gjor:id=>{if(id==='konto')$('b-konto').click()}};
$('k-tommy').onclick=()=>{const t=$('k-tips'),vis=t.hidden;t.hidden=!vis;$('k-tommy').setAttribute('aria-expanded',vis)};
$('k-bytt').onclick=()=>vis(steg==='inn'?'ny':'inn');
$('kf').onsubmit=async e=>{
  e.preventDefault();const email=$('k-e').value.trim(),s=steg;$('k-feil').textContent='';travel(true);let r;
  const captchaToken=await capToken();if(captchaToken==='')return capFeil();$('k-feil').textContent='';
  try{r=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/',captchaToken}})}catch(x){r={error:x}}
  capBrukt();travel(false);if(r.error)return void($('k-feil').textContent=feil(r.error));
  vis('post',`Vi har sendt en lenke til ${email}. Trykk på den for å ${s==='ny'?'fullføre nissekontoen':'logge inn'}. Lenken virker en liten stund.`);
};
// ---- Hjem: last profil + medlemskap, og vis oppsett hvis det trengs
let valgtAvatar=null,valgtNavn='',valgtKjonn=null,forslag='',valgtDrakt=draktAv('');
const meg=()=>valgtAvatar?valgtAvatar+draktKode(valgtDrakt):null; // min nisse med garderoben
const SLAG={ned:['Pakket ned','📦'],opp:['Funnet fram','🎄'],scan:['Scannet','📸'],lagt:['Lagt til','✨']};
const KLASS=(o,n)=>{if(!o)return n.photo?'scan':'lagt';if(n.photo&&n.photo!==o.photo)return'scan';if(n.out===false&&n.box&&(o.out!==false||o.box!==n.box))return'ned';if(n.out===true&&o.out!==true)return'opp';return null};
async function lastHjem(){
  const uid=bruker.id;
  const[{data:pr},{data:ms}]=await Promise.all([
    sb.from('profil').select('avatar,navn,aktivt_hjem,kjonn').eq('user_id',uid).maybeSingle(),
    sb.from('medlem').select('rolle,hjem:hjem_id(id,navn,adresse,kode,hus)').eq('user_id',uid)]);
  hjem=(ms||[]).map(m=>({...m.hjem,rolle:m.rolle})).filter(h=>h.id);{const k=nokkel(pr?.avatar);valgtAvatar=GAMLE[k]||k||null;valgtDrakt=draktAv(pr?.avatar)}valgtNavn=pr?.navn||'';valgtKjonn=pr?.kjonn||null;
  aktivt=hjem.find(h=>h.id===pr?.aktivt_hjem)?.id||hjem[0]?.id||null;
}
const rekke=()=>{const kj=valgtKjonn,pass=k=>!kj||!KJ[k]||KJ[k]===kj;return[...NISSER].sort((a,b)=>pass(b[0])-pass(a[0]))};
function visAvatarvalg(container,valgt){
  // Med valgt kjønn kommer nissene som passer først, og de andre blir svakere
  const kj=valgtKjonn,pass=k=>!kj||!KJ[k]||KJ[k]===kj,l=rekke();
  container.innerHTML=l.map(([k,navn,rolle])=>`<button type="button" class="av-knapp${k===valgt?' valgt':''}${kj&&KJ[k]===kj?' fram':''}${pass(k)?'':' svak'}" data-av="${k}" aria-pressed="${k===valgt}" title="${navn}, ${rolle.toLowerCase()}">${figur(k,52)}<small translate="no">${navn}</small></button>`).join('');
}
// Oppsett for nye: bare et valgfritt kallenavn (og kode hvis de er invitert). Nisse, kjønn og hus kan registrerte velge senere.
const forslagVis=()=>{const tom=!$('o-kallenavn').value.trim();$('o-forslag').hidden=!tom;$('o-forslag').innerHTML=`Står feltet tomt, heter du <b translate="no">${esc(forslag)}</b>.`};
function visOppsett(){
  const reg=!bruker.is_anonymous;
  $('k-kort').hidden=true;$('oppsett').hidden=false;$('inn').hidden=false;$('inn').classList.remove('lp-pa');document.body.classList.add('ute');
  forslag=reg?trekk():gjestNavn();$('o-kallenavn').value=valgtNavn;$('o-kallenavn').placeholder=forslag;$('o-trekk').hidden=!reg;$('o-senere').hidden=false;forslagVis();
  if(INV()&&!$('o-kode').value)$('o-kode').value=INV();$('o-kodeboks').open=!!$('o-kode').value;$('o-feil').textContent='';
}
$('o-kallenavn')?.addEventListener('input',forslagVis);
$('o-trekk')?.addEventListener('click',()=>{forslag=trekk(forslag);$('o-kallenavn').placeholder=forslag;forslagVis()});
for(const i of['o-kallenavn','o-kode'])$(i)?.addEventListener('keydown',e=>{if(e.key==='Enter')$('o-start').click()});
$('ko-kallenavn')?.addEventListener('change',async e=>{valgtNavn=e.target.value.trim().slice(0,40);navnTopp();await lagreAvatar()});
async function lagreAvatar(){try{await sb.from('profil').upsert({user_id:bruker.id,avatar:meg(),navn:valgtNavn||null,kjonn:valgtKjonn})}catch{}}
$('o-start')?.addEventListener('click',async()=>{
  const reg=!bruker.is_anonymous,kode=$('o-kode').value.trim();valgtNavn=$('o-kallenavn').value.trim().slice(0,40)||forslag;
  $('o-start').disabled=true;$('o-feil').textContent='';await lagreAvatar();
  // Uten kode får alle et eget hus i bakgrunnen, så pynten har et sted å bo
  const{data,error}=kode?await sb.rpc('bli_med',{p_kode:kode}):await sb.rpc('lag_hjem',{p_navn:reg?'Nissehuset til '+valgtNavn:'Gjestehuset',p_adresse:''});
  $('o-start').disabled=false;if(error)return void($('o-feil').textContent=feil(error));
  if(kode)invFerdig();aktivt=data;await lastHjem();startApp();forstProfil();
});
// ---- Skylagring, delt per hjem. Samme grensesnitt som appen bruker.
function sky(hjemId,uid){
  const M={},subs={},ko={},urls=new Map;let vent=0,runde=0,signert=0;const T=()=>sb.from('pynt');
  const si=c=>{if(ko[c])return;ko[c]=1;setTimeout(()=>{ko[c]=0;const s={metadata:{fromCache:false},docs:[...M[c]].map(([id,d])=>({id,data:()=>d}))};subs[c]?.forEach(f=>f(s))})};
  async function lenker(m){
    if(Date.now()-signert>432e5){urls.clear();signert=Date.now()}
    const n=[...m.values()].flatMap(d=>[d.photo,d.alt]).filter(p=>p&&!urls.has(p)); // alt = originalen før bildeforbedring
    for(let i=0;i<n.length;i+=200){const{data}=await sb.storage.from('bilder').createSignedUrls(n.slice(i,i+200).map(p=>hjemId+'/'+p),86400);data?.forEach(x=>{if(x.signedUrl)urls.set(x.path.split('/')[1],x.signedUrl)})}
  }
  async function hent(c){
    const r=runde,m=new Map;
    for(let a=0;;a+=1000){const{data,error}=await T().select('id,data').eq('hjem_id',hjemId).eq('samling',c).order('id').range(a,a+999);if(error)throw error;data.forEach(x=>m.set(x.id,x.data));if(data.length<1000)break}
    if(c==='items')await lenker(m);if(M[c]&&(vent||r!==runde))return;M[c]=m;si(c);
  }
  async function lagre(c,id,d){
    const old=M[c].get(id),slag=d&&c==='items'?KLASS(old,d):null;d?M[c].set(id,d):M[c].delete(id);si(c);vent++;runde++;
    try{const{error}=d?await T().upsert({hjem_id:hjemId,samling:c,id,data:d,endret_av:uid,endret:new Date().toISOString()},{onConflict:'hjem_id,samling,id'}):await T().delete().eq('hjem_id',hjemId).eq('samling',c).eq('id',id);if(error)throw error;if(slag)sb.from('aktivitet').insert({hjem_id:hjemId,user_id:uid,slag}).then(()=>{},()=>{})}
    catch(e){old?M[c].set(id,old):M[c].delete(id);si(c);throw e}finally{vent--}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const c in M)hent(c).catch(()=>{})});
  const B=()=>sb.storage.from('bilder'),ting={
    db:{collection:c=>({onSnapshot(f,no){(subs[c]??=[]).push(f);hent(c).catch(no)}}),doc:k=>{const[c,id]=k.split('/');return{set:d=>lagre(c,id,d),delete:()=>lagre(c,id,null)}}},
    assets:{async upload(b){const id=crypto.randomUUID(),{error}=await B().upload(hjemId+'/'+id,b,{contentType:'image/jpeg'});if(error)throw{code:/exceeded|quota/i.test(error.message)?'quota_or_state':'upload_failed'};urls.set(id,URL.createObjectURL(b));return{id}},async delete(id){await B().remove([hjemId+'/'+id])}},
    downloads:{async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}}};
  return{use:async k=>ting[k]||null,bilde:id=>urls.get(id)||''};
}
let oppe='',appLastet=false;
async function apne(u){
  if(oppe)return;oppe=u.id;bruker=u;
  // «Meld fra» i hovedmenyen: meldingen lagres i databasen, knyttet til kontoen. Bare de som lager appen, kan lese den.
  window.jpMeld=async m=>{const{error}=await sb.from('meldinger').insert({slag:m.slag,tekst:m.tekst,side:String(m.side||'').slice(0,40),teknisk:m.teknisk?String(m.teknisk).slice(0,4000):null});if(error)throw error};
  $('k-feil').textContent='';try{await lastHjem()}catch{oppe='';$('k-feil').textContent='Fikk ikke kontakt. Sjekk nettforbindelsen.';return}
  if(!aktivt)return visOppsett();
  startApp();
}
function lastApp(){
  if(!appLastet){appLastet=true;const s=document.createElement('script');s.src='js/app.js';s.onload=()=>{document.body.classList.remove('ute');$('inn').hidden=true};s.onerror=()=>{appLastet=false;vis('start');$('k-feil').textContent='Siden lot seg ikke laste. Prøv igjen.'};document.body.append(s)}
  else{document.body.classList.remove('ute');$('inn').hidden=true}
}
function startApp(){
  $('oppsett')&&($('oppsett').hidden=true);
  window.claude=sky(aktivt,bruker.id);
  const m=lagret(sessionStorage,'mål');lagret(sessionStorage,'mål',null);if(m)history.replaceState(null,'','/'+m);else if(location.search)history.replaceState(null,'','/'+location.hash);
  lastApp();
  $('b-konto').hidden=false;$('b-kapp').hidden=false;visKonto();$('b-konto-fig').innerHTML=figur(meg(),30);
  if(INV()){if(hjem.some(h=>h.kode===INV()))invFerdig();else setTimeout(()=>{$('b-konto').click();$('ko-legg').click();$('kn-kode').value=INV();$('ko-feil').textContent='Du er invitert til et hus. Trykk «Bli med».'},300)}
}
// ---- Kontodialog: avatar, hjem, invitasjonskode, bytte/forlate, logg ut, slett
// Kallenavnet står under nissen i topplinja
const navnTopp=()=>{$('b-konto-navn').textContent=tt('Min konto');$('b-konto').setAttribute('aria-label',tt('Min konto')+(valgtNavn?': '+valgtNavn:''))};
function visKonto(){navnTopp();visProfil();
  $('ko-avatar').innerHTML=figur(meg(),76);$('b-konto-fig').innerHTML=figur(meg(),30);
  $('ko-e').textContent=bruker.email||(bruker.is_anonymous?'Gjest':'Innlogget');$('ko-hvem').textContent=bruker.is_anonymous?'Du er gjest. Registrer deg øverst for å beholde pynten.':bruker.email?'Innlogget med '+bruker.email+'.':'Innlogget.';
  $('ko-gjest').hidden=!bruker.is_anonymous;
  // Hovedhjemmet (det aktive) står øverst med et stort hus og alle i huset foran. De andre hjemmene er rader med små portretter.
  const kode=h=>`<span class="kode">Kode: <b translate="no">${esc(h.kode)}</b></span>`,del=h=>`<span class="hj-del"><button data-kopi="${esc(h.kode)}">${ik('kopier')}Kopier</button><button data-del="${esc(h.kode)}" data-navn="${esc(h.navn)}">${ik('del')}Del invitasjon</button></span>`;
  const adr=h=>kortAdr(h.adresse)?`<small class="hj-adr" translate="no">${esc(kortAdr(h.adresse))}</small>`:'';
  const kort=[...hjem].sort((a,b)=>(b.id===aktivt)-(a.id===aktivt)).map(h=>h.id===aktivt
    ?`<div class="hj-rad na"><div class="hj-info"><b translate="no">${esc(h.navn)}</b>${hjem.length>1?'<span class="namerke">Aktivt</span>':''}</div>${h.rolle==='eier'?`<button type="button" class="hj-red" data-rediger aria-expanded="false" aria-controls="ko-rediger" translate="no">${ik('rediger')}${L(['Rediger','Rediger'])}</button>`:''}${adr(h)}<div class="hj-scene"><button type="button" class="hj-stor" data-stor aria-label="${esc(tt('Se huset større'))}">${husBilde(h)}</button><div class="hj-tun" data-folk="${h.id}" translate="no"></div></div>${kanVelgeHus(h)?`<button type="button" class="hj-velg" data-husvalg aria-expanded="false" aria-controls="ko-husvalg">${ik('nissehus')}Velg hus</button>`:''}${kode(h)}${del(h)}${hjem.length>1?`<button class="plain hj-forlat" data-forlat="${h.id}">${ik('forlat')}Forlat</button>`:''}</div>`
    :`<div class="hj-rad"><div><b translate="no">${ik('nissehus')}${esc(h.navn)}</b>${adr(h)}<span class="hf-sma" data-folk="${h.id}" data-liten translate="no"></span>${kode(h)}${del(h)}</div><div class="hj-akt"><button data-bytt="${h.id}">${ik('heim')}Bytt hit</button><button class="plain" data-forlat="${h.id}">${ik('forlat')}Forlat</button></div></div>`);
  {const red=$('ko-rediger'),hv=$('ko-husvalg'),H=$('ko-hjem');H.after(red,hv);H.innerHTML=kort.join('')||'<p class="pk-tips">Du har ingen hjem ennå.</p>';H.querySelector('.hj-scene')?.before(red);H.querySelector('[data-husvalg]')?.after(hv)} // redigeringen og husvelgeren åpner seg inne i kortet, rett under knappen
  lukkRediger();visFolk();
  $('ko-legg').hidden=hjem.length>=3;lukkHusvalg();
  if($('konto').open)husSnurr();
}
$('b-konto').onclick=()=>{
  // Gjester kan velge nisse, kjønn og hus, men lager ikke nye hjem. De kan bli med i et hus med kode.
  const reg=!bruker.is_anonymous;$('kn-lagboks').hidden=!reg;$('ko-oppgr-boks').hidden=true;$('ko-oppgr').setAttribute('aria-expanded','false');fane(lagret(sessionStorage,'jp-fane')||'hjem');$('ko-legg').lastChild.textContent=reg?'Legg til et hjem':'Bli med i et hus';
  document.querySelectorAll('#ko-kjonn input').forEach(r=>r.checked=r.value===(valgtKjonn||''));$('ko-husvalg').hidden=true;
  $('ko-sl').hidden=true;$('ko-ny').hidden=true;$('ko-feil').textContent='';$('ko-kallenavn').value=valgtNavn;visAvatarvalg($('ko-avatarvalg'),valgtAvatar);visKonto();$('konto').showModal();$('ko-h').focus();husSnurr();hentFolk()};
$('konto').addEventListener('close',()=>husSnurr(true));
$('ko-kjonn').addEventListener('change',async e=>{valgtKjonn=e.target.value||null;visAvatarvalg($('ko-avatarvalg'),valgtAvatar);await lagreAvatar()});
$('ko-lukk').onclick=$('ko-x').onclick=()=>$('konto').close();
// Faner: Nissen min, Hjemmet og Konto. Piltastene flytter mellom fanene.
function fane(n){if(!['meg','hjem','konto'].includes(n))n='hjem';document.querySelectorAll('#konto [role=tab]').forEach(b=>{const p=b.dataset.fane===n;b.setAttribute('aria-selected',p);b.tabIndex=p?0:-1;$('kp-'+b.dataset.fane).hidden=!p});lagret(sessionStorage,'jp-fane',n);$('ko-feil').textContent='';if($('konto').open){visFolk();husSnurr()}}
document.querySelector('#konto .ko-faner').addEventListener('click',e=>{const n=e.target.closest('[data-fane]')?.dataset.fane;if(n)fane(n)});
document.querySelector('#konto .ko-faner').addEventListener('keydown',e=>{const l=[...document.querySelectorAll('#konto [role=tab]')],i=l.indexOf(document.activeElement);if(i<0||!['ArrowLeft','ArrowRight'].includes(e.key))return;const n=l[(i+(e.key==='ArrowRight'?1:l.length-1))%l.length];fane(n.dataset.fane);n.focus()});
// Gjest -> nissekonto: samme bruker, så pynten, hjemmet og nissen blir med
$('ko-oppgr').onclick=async()=>{const b=$('ko-oppgr-boks'),apen=b.hidden;b.hidden=!apen;$('ko-oppgr').setAttribute('aria-expanded',String(apen));if(!apen)return;
  if(!kilder.length)try{const r=await fetch(C.url+'/auth/v1/settings',{headers:{apikey:C.key}});const x=(await r.json()).external||{};kilder=['google'].filter(k=>x[k])}catch{}
  $('ko-oppgr-med').innerHTML=kilder.map(k=>`<button type="button" data-koble="${k}">${LOGO[k]}${esc(tt('Fortsett med Google'))}</button>`).join('');b.scrollIntoView({block:'nearest',behavior:'smooth'})};
$('ko-oppgr-med').onclick=async e=>{const p=e.target.closest('[data-koble]')?.dataset.koble;if(!p)return;e.target.closest('button').disabled=true;
  const{error}=await sb.auth.linkIdentity({provider:p,options:{redirectTo:location.origin+'/'}});if(error){e.target.closest('button').disabled=false;$('ko-feil').textContent=tt(error.code==='manual_linking_disabled'?'Kobling med Google er ikke skrudd på ennå. Bruk e-post i stedet.':feil(error))}};
$('ko-oppgr-f').onsubmit=async e=>{e.preventDefault();const email=$('ko-oppgr-e').value.trim();$('ko-oppgr-ok').disabled=true;$('ko-feil').classList.remove('ok');
  let r;try{r=await sb.auth.updateUser({email},{emailRedirectTo:location.origin+'/'})}catch(x){r={error:x}}$('ko-oppgr-ok').disabled=false;
  if(r.error)return void($('ko-feil').textContent=tt(r.error.code==='email_exists'?'Denne e-posten har allerede en nissekonto. Logg ut og logg inn med den. Pynten fra gjestekontoen blir ikke med.':feil(r.error)));
  $('ko-oppgr-boks').hidden=true;$('ko-feil').classList.add('ok');$('ko-feil').textContent=tt('Sjekk e-posten. Trykk på lenken vi sendte til '+email+', så blir gjestekontoen din en nissekonto.')};
// ---- Alle i huset: frilagte nisser for alle som bor der eller er med i huset, samlet i snøen foran huset. Eieren står først, så i den rekkefølgen de ble med.
let folk={};
async function hentFolk(){
  const ids=hjem.map(h=>h.id);if(!ids.length)return;
  try{
    const{data:ms,error}=await sb.from('medlem').select('hjem_id,user_id,rolle,blitt').in('hjem_id',ids);if(error)throw error;
    const r=await sb.from('profil').select('user_id,avatar,navn').in('user_id',[...new Set(ms.map(m=>m.user_id))]);if(r.error)throw r.error;
    const P=Object.fromEntries(r.data.map(p=>[p.user_id,p])),tid=m=>m.rolle==='eier'?'':String(m.blitt||'~');folk={};
    for(const m of ms.sort((a,b)=>tid(a)<tid(b)?-1:tid(a)>tid(b)?1:0))(folk[m.hjem_id]??=[]).push({id:m.user_id,eier:m.rolle==='eier',avatar:P[m.user_id]?.avatar||null,navn:P[m.user_id]?.navn||'Nisse'});
  }catch{for(const i of ids)folk[i]??=null}
  visFolk();
}
const folkAv=h=>folk[h]?.map(p=>p.id===bruker.id?{...p,navn:valgtNavn||L(['Deg','Deg']),avatar:meg(),deg:true}:p); // mitt eget valg vises med en gang
const TOMNISSE='<svg class="hf-tom" viewBox="0 0 72 100" aria-hidden="true"><path d="M37 14C29 26 24.5 35 23 46H49C47.5 35 44 26 37 14Z"/><circle cx="36" cy="53" r="10.5"/><path d="M19 94C19 74 25 63 36 63S53 74 53 94Z"/></svg>';
const helNisse=a=>{if(!a)return TOMNISSE;const n=nisseAv(a);return`<span class="nk-lag"><img src="${helfig(a).replace('helfigur-504x700','fri-252x350')}" alt="" width="252" height="350" decoding="async" draggable="false">${draktLag(n,draktAv(a),'h')}</span>`};
function folkHtml(id,liten){
  const l=folkAv(id);if(!l)return folk[id]===null&&!liten?`<p class="hf-tekst">${L(['Fikk ikke hentet hvem som er i huset. Prøv igjen senere.','Fekk ikkje henta kven som er i huset. Prøv igjen seinare.'])}</p>`:'';
  const antall=l.length+' '+L(['i huset','i huset']);
  if(liten)return`${l.slice(0,5).map(p=>figur(p.avatar,30)).join('')}<span>${antall}</span>`;
  const k=l.length<4?l.length:[5,6,9].includes(l.length)?3:4; // jevne rekker: 3+2, 3+3, 4+3, 4+4, 3+3+3
  const m=document.createElement('canvas').getContext('2d');m.font='700 14.5px '+getComputedStyle(document.body).fontFamily;const ord=Math.max(...l.flatMap(p=>p.navn.split(/\s/).map(o=>m.measureText(o).width))); // plassen er minst så bred at det lengste navnet ikke deles
  return`<ul class="hf-rad" style="--k:${k};--min:${Math.min(130,Math.max(62,Math.ceil(ord)-8))}px" aria-label="${L(['Alle i huset','Alle i huset'])}">${l.map((p,i)=>{const rolle=[p.deg&&valgtNavn?L(['deg','deg']):'',p.eier?L(['eier','eigar']):''].filter(Boolean).join(', ');
    return`<li><button type="button" class="hf" data-hf="${i}" aria-label="${esc([p.navn,rolle,p.avatar?L(['nissen ','nissen '])+nisseAv(p.avatar)[1]:L(['har ikke valgt nisse','har ikkje valt nisse'])].filter(Boolean).join(', '))}"><span class="hf-fig">${helNisse(p.avatar)}</span><b>${esc(p.navn)}</b>${rolle?`<small>${rolle}</small>`:''}</button></li>`}).join('')}</ul><span class="nv-boble hf-boble" aria-live="polite" hidden></span><p class="hf-tekst">${l.length>1?antall:L(['Bare deg her ennå. Send koden til familien, så kommer de også.','Berre deg her enno. Send koden til familien, så kjem dei òg.'])}</p>`;
}
function visFolk(){document.querySelectorAll('[data-folk]').forEach(e=>{e.innerHTML=folkHtml(e.dataset.folk,e.dataset.liten!==undefined)})}
// Trykk på en i huset: nissen hilser, og boblen sier hvem det er
function hilsFolk(b){const tun=b.closest('[data-folk]'),p=folkAv(tun.dataset.folk)?.[b.dataset.hf];if(!p)return;
  const bo=tun.querySelector('.hf-boble');
  if(p.avatar)uttrykk(p.avatar,b.querySelector('.hf-fig'),bo,{tegn:false,linje:`${p.navn}: «${L(tilf(UTTRYKK[nisseAv(p.avatar)[0]].linjer))}»`});
  else snakk(bo,L([`${p.navn} har ikke valgt nisse ennå.`,`${p.navn} har ikkje valt nisse enno.`]));
  // boblen står rett over hodet, holder seg innenfor tunet, og pila peker på den som snakker
  const x=b.offsetLeft+b.offsetWidth/2,w=bo.offsetWidth/2,v=Math.min(Math.max(x,w),tun.offsetWidth-w);bo.style.left=v+'px';bo.style.top=b.offsetTop-bo.offsetHeight-4+'px';bo.style.setProperty('--pil',Math.min(Math.max(x-v+w,18),2*w-18)+'px')}
for(const d of['ko-hjem','hs-folk'])$(d).addEventListener('click',e=>{const x=e.target.closest('[data-hf]');if(x)hilsFolk(x)});
// ---- Adresse fra posisjon, når et hus legges til eller redigeres. Posisjonen går bare til Kartverkets åpne adressetjeneste og lagres ikke.
async function adrNaer({latitude,longitude,accuracy}){
  const sok=async r=>{const u=new URL('https://ws.geonorge.no/adresser/v1/punktsok');for(const[k,v]of Object.entries({lat:latitude.toFixed(5),lon:longitude.toFixed(5),radius:Math.round(r),utkoordsys:4258,treffPerSide:50}))u.searchParams.set(k,v);
    const s=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(10000)});if(!s.ok)throw 0;const sett=new Set;
    return((await s.json()).adresser||[]).filter(a=>a.objtype==='Vegadresse'&&a.adressenavn&&a.nummer).map(a=>({t:`${a.adressenavn} ${a.nummer}${a.bokstav||''}`,m:a.meterDistanseTilPunkt||0})).sort((a,b)=>a.m-b.m).filter(a=>!sett.has(a.t)&&sett.add(a.t))};
  const r=Math.min(500,Math.max(60,accuracy*1.5||60));let l=await sok(r);if(!l.length)l=await sok(Math.max(500,r)+250);return l;
}
function adrHjelp(felt,boks,id){
  if(!navigator.geolocation){boks.hidden=true;return}
  boks.innerHTML=`<button type="button" class="adr-finn">${ik('sted')}<span>${L(['Finn adressen','Finn adressa'])}</span></button><p class="adr-sv" role="status"></p><div class="adr-valg" hidden></div><small>${L(['Virker best når du er ved huset. Posisjonen brukes bare til å slå opp adressen hos Kartverket, og den lagres ikke.','Verkar best når du er ved huset. Posisjonen blir berre brukt til å slå opp adressa hos Kartverket, og han blir ikkje lagra.'])}</small>`;
  const kn=boks.querySelector('.adr-finn'),sv=boks.querySelector('.adr-sv'),vl=boks.querySelector('.adr-valg'),si=p=>{sv.textContent=L(p)};
  const merk=()=>vl.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.adr===felt.value.trim()));
  vl.onclick=e=>{const a=e.target.closest('[data-adr]')?.dataset.adr;if(a){felt.value=a;merk();si([`Valgt: ${a}.`,`Vald: ${a}.`])}};felt.oninput=merk;
  async function finn(selv){
    if(kn.getAttribute('aria-busy')==='true')return;kn.setAttribute('aria-busy','true');vl.hidden=true;si(['Finner adressen …','Finn adressa …']);const for0=felt.value;
    try{
      const pos=await new Promise((f,n)=>navigator.geolocation.getCurrentPosition(f,n,{enableHighAccuracy:true,timeout:15000,maximumAge:selv?60000:0}));
      const l=await adrNaer(pos.coords),n=pos.coords.accuracy||0,hit=l[0];if(!boks.isConnected)return;
      if(!hit)si(['Fant ingen gateadresse her. Skriv den selv, eller la feltet stå tomt.','Fann inga gateadresse her. Skriv ho sjølv, eller lat feltet stå tomt.']);
      else{
        // Fyller bare inn når posisjonen er nøyaktig nok, og aldri et annet av husene dine (da er du nok ikke ved det nye huset)
        const annet=hjem.find(h=>h.id!==id&&kortAdr(h.adresse).toLowerCase()===hit.t.toLowerCase()),sikker=!annet&&n<=150&&hit.m<=Math.max(80,n*1.2)&&felt.value===for0;
        vl.innerHTML=l.slice(0,5).map(a=>`<button type="button" data-adr="${esc(a.t)}" aria-pressed="false">${esc(a.t)}</button>`).join('');vl.hidden=sikker&&l.length===1;
        if(sikker)felt.value=hit.t;merk();
        if(annet)si([`Du er ved ${annet.navn} nå. Skriv adressen til dette huset selv, eller prøv igjen når du er der.`,`Du er ved ${annet.navn} no. Skriv adressa til dette huset sjølv, eller prøv igjen når du er der.`]);
        else if(!sikker)si(['Posisjonen er litt upresis. Hvilken adresse er riktig?','Posisjonen er litt upresis. Kva adresse er rett?']);
        else si(l.length>1?[`Fant ${hit.t}. Feil hus? Velg riktig under.`,`Fann ${hit.t}. Feil hus? Vel rett under.`]:[`Fant ${hit.t}.`,`Fann ${hit.t}.`]);
      }
    }catch(x){si(x?.code===1?['Appen får ikke bruke posisjonen din. Tillat det i nettleseren, eller skriv adressen selv.','Appen får ikkje bruke posisjonen din. Tillat det i nettlesaren, eller skriv adressa sjølv.']
      :x?.code?['Fant ikke posisjonen din. Prøv igjen, eller skriv adressen selv.','Fann ikkje posisjonen din. Prøv igjen, eller skriv adressa sjølv.']
      :['Fikk ikke kontakt med Kartverket. Prøv igjen, eller skriv adressen selv.','Fekk ikkje kontakt med Kartverket. Prøv igjen, eller skriv adressa sjølv.'])}
    kn.removeAttribute('aria-busy');
  }
  kn.onclick=()=>finn(); // et trykk henter alltid en fersk posisjon, så «prøv igjen» kan gi et bedre svar
  // Har du alt sagt ja til posisjon, finner appen adressen av seg selv når feltet er tomt. Ellers spør nettleseren først når du trykker.
  if(!felt.value.trim())navigator.permissions?.query({name:'geolocation'}).then(p=>{if(p.state==='granted'&&!felt.value.trim()&&boks.offsetParent)finn(true)},()=>{});
}
// ---- Rediger huset: eieren kan endre navn og adresse
function lukkRediger(){const f=$('ko-rediger');f.hidden=true;f.innerHTML='';document.querySelector('[data-rediger]')?.setAttribute('aria-expanded','false')}
function visRediger(){const h=hjem.find(x=>x.id===aktivt),f=$('ko-rediger');if(!h||h.rolle!=='eier')return;if(!f.hidden){lukkRediger();return}
  lukkHusvalg();f.hidden=false;document.querySelector('[data-rediger]').setAttribute('aria-expanded','true');
  f.setAttribute('aria-label',L(['Rediger huset','Rediger huset']));
  f.innerHTML=`<label class="f">${L(['Navn på huset','Namn på huset'])}<input id="kr-navn" maxlength="60" required value="${esc(h.navn)}"></label><label class="f">${L(['Adresse (valgfritt)','Adresse (valfritt)'])}<input id="kr-adresse" maxlength="200" autocomplete="street-address" value="${esc(h.adresse||'')}"></label><div class="adr" id="kr-adr"></div><div class="acts"><button class="go" id="kr-lagre">${L(['Lagre','Lagre'])}</button><button type="button" id="kr-avbryt">${L(['Avbryt','Avbryt'])}</button></div>`;
  $('kr-avbryt').onclick=()=>{lukkRediger();document.querySelector('[data-rediger]')?.focus()};
  adrHjelp($('kr-adresse'),$('kr-adr'),h.id);husSnurr();f.scrollIntoView({block:'nearest',behavior:roligSide()?'instant':'smooth'});f.focus({preventScroll:true})} // fokus på skjemaet, så tastaturet ikke dekker det med en gang
$('ko-rediger').addEventListener('submit',async e=>{e.preventDefault();const h=hjem.find(x=>x.id===aktivt),navn=$('kr-navn').value.trim(),adresse=$('kr-adresse').value.trim()||null,F=$('ko-feil');if(!h)return;F.classList.remove('ok');
  if(!navn)return void(F.textContent=L(['Gi huset et navn.','Gi huset eit namn.']));
  $('kr-lagre').disabled=true;let r;try{r=await sb.from('hjem').update({navn,adresse}).eq('id',h.id)}catch(x){r={error:x}}
  if(r.error){$('kr-lagre').disabled=false;return void(F.textContent=feil(r.error))}
  h.navn=navn;h.adresse=adresse;visKonto();document.querySelector('[data-rediger]')?.focus();sagt(L(['Huset er lagret.','Huset er lagra.']))});
// Stort hus: trykk på huset for å se det større, og dra for å snu det
let stort=null;
function visStort(){const h=hjem.find(x=>x.id===aktivt);if(!h||!window.HUS3D)return;const id=husAv(h),cv=$('hs-cv');cv.dataset.hus=id;cv.setAttribute('aria-label',tt(husNavn(id)+' i julepynt'));$('hs-h').textContent=h.navn;$('hs-adr').textContent=kortAdr(h.adresse);$('hs-adr').hidden=!$('hs-adr').textContent;$('hs-folk').dataset.folk=h.id;visFolk();$('husstor').showModal();skarp(cv);const nr=husNr(h.adresse);
  let v=-.6,t0=performance.now(),sist=t0,dra=null,pause=0;const rolig=roligSide();
  const steg=n=>{if(!stort)return;const dt=(n-sist)/1000;sist=n;if(!dra&&!rolig&&n>pause)v+=dt*.15;HUS3D.tegn(cv,id,v,rolig?0:(n-t0)/1000,{nr});stort.rf=requestAnimationFrame(steg)};
  stort={rf:requestAnimationFrame(steg)};
  cv.onpointerdown=e=>{dra=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(dra===null)return;v+=(e.clientX-dra)*.012;dra=e.clientX};cv.onpointerup=cv.onpointercancel=()=>{dra=null;pause=performance.now()+2500}}
$('husstor').addEventListener('close',()=>{if(stort)cancelAnimationFrame(stort.rf);stort=null});
$('hs-lukk').onclick=$('hs-x').onclick=()=>$('husstor').close();
// ---- Profilen: min nisse øverst i «Min profil», og et nissekort med stort bilde når du trykker på en nisse
const helfig=k=>'img/nisser/'+nisseAv(k)[3]+'-helfigur-504x700.webp';
const minNisse=k=>!!valgtAvatar&&nisseAv(valgtAvatar)[0]===nisseAv(k)[0];
function visProfil(){
  const p=$('pf-topp');if(!p)return;$('pf-hint').textContent=L(['Trykk på en nisse for å se den stort og bli kjent med den.','Trykk på ein nisse for å sjå han stort og bli kjend med han.']);
  visGard();
  if(!valgtAvatar){p.innerHTML=`<div class="pf-tom"><p>${L(['Du har ikke valgt nisse ennå. Trykk på en nisse under for å se den stort og bli kjent med den.','Du har ikkje valt nisse enno. Trykk på ein nisse under for å sjå han stort og bli kjend med han.'])}</p></div>`;return}
  const n=nisseAv(valgtAvatar),P=PROFIL[n[0]];
  p.innerHTML=`<div class="pf-kort" style="--nk-a:${P.aksent}"><button type="button" class="pf-fig" data-nk="${n[0]}" aria-label="${esc(L(['Se profilen til ','Sjå profilen til '])+n[1])}">${figur(meg(),96)}</button><div class="pf-info"><b class="pf-navn">${esc(valgtNavn||L(['Deg','Deg']))}</b><span>${L(['Nissen din','Nissen din'])}: <b>${n[1]}</b>, «${L(P.tilnavn)}»</span><span>${L(['Passer på','Passar på'])}: ${L(P.app)}</span><button type="button" class="pf-se" data-nk="${n[0]}">${L(['Se hele profilen','Sjå heile profilen'])}</button></div><span class="nv-boble" id="pf-boble" aria-live="polite" hidden></span></div>`;
}
let nkK='';
function nkVis(k,d=0){
  nkK=k;const n=nisseAv(k),P=PROFIL[n[0]],l=rekke(),i=l.findIndex(x=>x[0]===n[0]),D=$('nissekort'),b=$('nk-img');
  D.style.setProperty('--nk-a',P.aksent);D.style.setProperty('--nk-dx',d*40+'px');
  b.src=helfig(n[0]);b.alt=L(P.alt);$('nk-drakt').innerHTML=minNisse(n[0])?draktLag(n,valgtDrakt,'h'):'';D.classList.remove('nk-bytt');if(d){void D.offsetWidth;D.classList.add('nk-bytt')}
  $('nk-rolle').textContent=`${n[2]} · ${P.alder} år`;
  $('nk-h').innerHTML=`${n[1]} <small>«${L(P.tilnavn)}»</small>`;
  $('nk-app').innerHTML=`${L(['Passer på i appen','Passar på i appen'])}: <b>${L(P.app)}</b>`;
  $('nk-sitat').textContent=`«${L(P.replikk)}»`;
  $('nk-dl').innerHTML=[[['Personlighet','Personlegdom'],P.trekk],[['Særdrag','Særdrag'],P.saer],[['Elsker mest med jula','Elskar mest med jula'],P.elsker],[['Navnet','Namnet'],P.navnet]].map(([t,v])=>`<dt>${L(t)}</dt><dd>${L(v)}</dd>`).join('');
  $('nk-pos').textContent=`${i+1} av ${l.length}`;
  $('nk-forr').setAttribute('aria-label',L(['Forrige nisse','Førre nisse']));$('nk-neste').setAttribute('aria-label',L(['Neste nisse','Neste nisse']));$('nk-x').setAttribute('aria-label',L(['Lukk','Lukk']));$('nk-lukk').textContent=L(['Lukk','Lukk']);
  const min=minNisse(n[0]);$('nk-velg').disabled=min;$('nk-velg').textContent=min?`${n[1]} ${L(['er nissen din','er nissen din'])}`:L([`Velg ${n[1]} som nissen min`,`Vel ${n[1]} som nissen min`]);
}
const hils=d=>setTimeout(()=>{if($('nissekort').open)uttrykk(nkK,$('nk-fig'),$('nk-boble'),{bev:UTTRYKK[nisseAv(nkK)[0]].gang,tegn:false})},d?280:150);
function apneKort(k){nkVis(k);if(!$('nissekort').open)$('nissekort').showModal();$('nk-h').focus();hils()}
const nkGaa=d=>{const l=rekke(),i=l.findIndex(x=>x[0]===nisseAv(nkK)[0]);nkVis(l[(i+d+l.length)%l.length][0],d);hils(d)};
$('ko-avatarvalg').addEventListener('click',e=>{const k=e.target.closest('[data-av]')?.dataset.av;if(k)apneKort(k)});
$('pf-topp').addEventListener('click',e=>{const k=e.target.closest('[data-nk]')?.dataset.nk;if(k)apneKort(k)});
$('nk-forr').onclick=()=>nkGaa(-1);$('nk-neste').onclick=()=>nkGaa(1);
$('nk-lukk').onclick=$('nk-x').onclick=()=>$('nissekort').close();
$('nissekort').addEventListener('close',()=>{$('nk-fig').classList.remove(...BEV.map(x=>'nv-'+x));$('nk-boble').hidden=true});
$('nissekort').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.target.closest('input,textarea'))return;e.preventDefault();nkGaa(e.key==='ArrowRight'?1:-1)}});
// Sveip sidelengs på bildet for neste eller forrige nisse
{let x0=0,y0=0;const B=document.querySelector('#nissekort .nk-bilde');B.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});B.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))nkGaa(dx<0?1:-1)},{passive:true})}
$('nk-velg').onclick=()=>{const k=nisseAv(nkK)[0];$('nissekort').scrollTo({top:0,behavior:stille()?'instant':'smooth'}); // jubelen vises øverst på bildet
  valgtAvatar=k;visAvatarvalg($('ko-avatarvalg'),k);$('ko-avatar').innerHTML=figur(meg(),76);$('b-konto-fig').innerHTML=figur(meg(),30);visProfil();nkVis(k);lagreAvatar();
  uttrykk(k,$('nk-fig'),$('nk-boble'),{bev:'hopp',tegn:9,linje:L([`Hei${valgtNavn?', '+valgtNavn:''}! Nå er vi et lag.`,`Hei${valgtNavn?', '+valgtNavn:''}! No er me eit lag.`])});
  setTimeout(()=>{if(!$('nissekort').open||nisseAv(nkK)[0]!==k)return;$('nissekort').close();const f=document.querySelector('#pf-topp .pf-fig');f?.focus();uttrykk(k,f,null,{bev:'hopp',tegn:5,linje:false})},1400)};
$('nk-fig').onclick=()=>uttrykk(nkK,$('nk-fig'),$('nk-boble'));
// ---- Garderoben i «Min profil»: lue, briller og skjerf. Valget lagres med nissen, og nissen svarer.
function visGard(){
  const g=$('pf-gard');if(!g)return;g.hidden=!valgtAvatar;if(!valgtAvatar)return;
  const n=nisseAv(valgtAvatar),A=ANKER[n[0]].a,D=valgtDrakt,navn=n[1];
  const rad=(f,t,liste,farge,merk)=>`<fieldset class="kj gd-rad"><legend class="o-merk">${L(t)}</legend>${merk?`<p class="gd-merk">${L(merk)}</p>`:liste.map(([c,v],i)=>`<label><input type="radio" name="gd-${f}" value="${i}"${i===D[f]?' checked':''}><span>${farge&&(c||f==='l')?`<i class="gd-prikk" style="background:${c||'#c8322b'}"></i>`:''}${L(v)}</span></label>`).join('')}</fieldset>`;
  g.innerHTML=`<h3 class="gd-h">${L(['Garderoben','Garderoben'])}</h3><p class="pf-hint">${L([`Kle opp ${navn}. Alle i huset ser det samme.`,`Kle opp ${navn}. Alle i huset ser det same.`])}</p>`
   +rad('l',['Luefarge','Luefarge'],LUER,true)
   +rad('b',['Briller','Briller'],BRILLER,false,A.o?null:[`${navn} har alltid brillene sine på.`,`${navn} har alltid brillene sine på.`])
   +rad('s',['Skjerf','Skjerf'],SKJERF,true,A.s?null:[`${navn} har alltid skjerfet sitt på.`,`${navn} har alltid skjerfet sitt på.`]);
}
$('pf-gard').addEventListener('change',e=>{const f=e.target.name?.slice(3);if(!e.target.name?.startsWith('gd-')||!valgtAvatar)return;
  valgtDrakt={...valgtDrakt,[f]:+e.target.value};
  const fig=document.querySelector('#pf-topp .pf-fig');if(fig)fig.innerHTML=figur(meg(),96);$('ko-avatar').innerHTML=figur(meg(),76);$('b-konto-fig').innerHTML=figur(meg(),30);lagreAvatar();
  const lin={l:['Passer fargen meg?','Passar fargen meg?'],b:['Nå ser jeg alt!','No ser eg alt!'],s:['Godt og varmt!','Godt og varmt!']}[f];
  uttrykk(valgtAvatar,fig,$('pf-boble'),{bev:'hopp',tegn:4,linje:+e.target.value?L(lin):L(['Sånn, ja.','Sånn, ja.'])})});
// ---- Levende nisser: små bevegelser, drys og snakkebobler ved trykk, valg og av seg selv i profilen. «Rolig side» gir bare snakkeboblen.
const UTTRYKK={
 signe:{gang:'vugg',tegn:'❤',linjer:[['Den kan limes!','Han kan limast!'],['Har du sett brillene mine?','Har du sett brillene mine?'],['Kaffe og pepperkaker?','Kaffi og pepparkaker?']]},
 olav:{gang:'nikk',tegn:'✦',linjer:[['Har jeg fortalt om denne kula?','Har eg fortalt om denne kula?'],['Gammelt er ikke skrot.','Gammalt er ikkje skrot.'],['Kom, sett deg ned litt.','Kom, set deg ned litt.']]},
 ingrid:{gang:'hopp',tegn:'✓',linjer:[['Esken først, så kaffe!','Eska først, så kaffi!'],['Hvor ble det av tusjen?','Kvar vart det av tusjen?'],['Alt har en plass.','Alt har ein plass.']]},
 henrik:{gang:'vink',tegn:'✦',linjer:[['Skal vi tenne lysene?','Skal me tenne lysa?'],['Bare to minutter til!','Berre to minutt til!'],['Alle er velkomne!','Alle er velkomne!']]},
 maya:{gang:'dans',tegn:'♪',linjer:[['Denne låta er obligatorisk.','Denne låta er obligatorisk.'],['Skru opp litt!','Skru opp litt!'],['Ok, litt julemusikk, da.','Ok, litt julemusikk, då.']]},
 leo:{gang:'hopp',tegn:'★',linjer:[['Hvor mange dager er det igjen?','Kor mange dagar er det att?'],['Jeg fant noe!','Eg fann noko!'],['Bli med opp på loftet!','Bli med opp på loftet!']]}};
const stille=()=>document.documentElement.classList.contains('rolig')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const BEV=['hopp','vugg','nikk','dans','vink'],tilf=a=>a[Math.floor(Math.random()*a.length)],bobleT=new WeakMap;
function beveg(el,b){if(!el)return;el.classList.remove(...BEV.map(x=>'nv-'+x));if(stille())return;void el.offsetWidth;el.classList.add('nv-'+b);el.addEventListener('animationend',()=>el.classList.remove('nv-'+b),{once:true})}
function drys(el,tegn,n){if(!el||stille())return;const r=el.closest('.nk-bilde,.pf-kort');for(let i=0;i<n;i++){const d=document.createElement('span');d.className='nv-drys';d.textContent=tegn;d.setAttribute('aria-hidden','true');d.style.cssText=`left:${el===$('nk-fig')?30+Math.random()*40:8+Math.random()*16}%;top:${25+Math.random()*30}%;--dx:${Math.round((Math.random()*2-1)*60)}px;--rot:${Math.round((Math.random()*2-1)*40)}deg;animation-delay:${i*60}ms`;r.append(d);setTimeout(()=>d.remove(),1400+i*60)}}
function snakk(b,tekst,ms=2600){if(!b)return;b.textContent=tekst;b.hidden=false;b.classList.remove('ut');clearTimeout(bobleT.get(b));bobleT.set(b,setTimeout(()=>{b.classList.add('ut');bobleT.set(b,setTimeout(()=>{b.hidden=true},300))},ms))}
function uttrykk(k,fig,boble,{bev,linje,tegn}={}){const U=UTTRYKK[nisseAv(k)[0]];beveg(fig,bev||tilf([U.gang,...BEV]));if(tegn!==false)drys(fig,U.tegn,tegn||5);if(linje!==false)snakk(boble,linje||L(tilf(U.linjer)))}
// Av seg selv: hvert 5.–12. sekund gjør nissen i profilen noe, av og til med en replikk
let spontT=0;
function spont(){clearTimeout(spontT);spontT=setTimeout(()=>{if(!$('konto').open)return;const f=document.querySelector('#pf-topp .pf-fig');if(!stille()&&!$('kp-meg').hidden&&!$('nissekort').open&&!document.hidden&&f&&valgtAvatar)uttrykk(valgtAvatar,f,$('pf-boble'),{linje:Math.random()<.45?undefined:false,tegn:Math.random()<.5?4:false});spont()},(5000+Math.random()*7000)/(window.JP_NISSE_TEMPO||1))}
$('b-konto').addEventListener('click',()=>spont());
addEventListener('jp-tilpass',e=>{if(e.detail?.k!=='sprak')return;visProfil();velkVis();if($('nissekort').open)nkVis(nkK)});
// Rett etter at kontoen er laget: neste side er profilen, med velkomst og nissene
const velkVis=()=>{const v=$('pf-velkommen');if(v.hidden)return;v.innerHTML=`<p>${L([`Velkommen, <b>${esc(valgtNavn)}</b>! Dette er profilen din. Trykk på en nisse for å se den stort og bli kjent med den, og velg hvem som skal være deg i appen.`,`Velkomen, <b>${esc(valgtNavn)}</b>! Dette er profilen din. Trykk på ein nisse for å sjå han stort og bli kjend med han, og vel kven som skal vere deg i appen.`])}</p><button type="button" class="go" id="pf-gaa">${L(['Gå til appen','Gå til appen'])}</button>`};
function forstProfil(){$('b-konto').click();fane('meg');$('pf-velkommen').hidden=false;velkVis();$('ko-h').focus()}
$('pf-velkommen').addEventListener('click',e=>{if(e.target.closest('#pf-gaa'))$('konto').close()});
$('konto').addEventListener('close',()=>{if(!$('pf-velkommen').hidden)lagret(sessionStorage,'jp-fane',null);$('pf-velkommen').hidden=true;clearTimeout(spontT)}); // velkomsten husker ikke fanen: neste gang åpner Hjemmet
const sagt=t=>{const f=$('ko-feil');f.textContent=window.JP?JP.t(t):t;f.classList.add('ok');clearTimeout(f.tid);f.tid=setTimeout(()=>{f.classList.remove('ok');f.textContent=''},5000)};
$('ko-hjem').addEventListener('click',async e=>{
  const bytt=e.target.closest('[data-bytt]')?.dataset.bytt,forlat=e.target.closest('[data-forlat]')?.dataset.forlat,kopi=e.target.closest('[data-kopi]')?.dataset.kopi,dl=e.target.closest('[data-del]');
  if(e.target.closest('[data-husvalg]')){visHusvalg();return}
  if(e.target.closest('[data-rediger]')){visRediger();return}
  if(e.target.closest('[data-stor]')){visStort();return}
  if(kopi){try{await navigator.clipboard.writeText(kopi);sagt('Koden er kopiert.')}catch{sagt('Klarte ikke å kopiere. Skriv koden av.')}return}
  if(dl){await del(`Bli med i nissehuset «${dl.dataset.navn}» i Christ-Mess?, så har vi oversikt over julepynten sammen. Koden er ${dl.dataset.del}.`,location.origin+'/?kode='+encodeURIComponent(dl.dataset.del),sagt);return}
  if(bytt){e.target.disabled=true;await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:bytt});location.reload()}
  if(forlat){if(!confirm(tt('Vil du forlate hjemmet? Du mister tilgang til pynten der.')))return;const{error}=await sb.rpc('forlat',{p_hjem:forlat});if(error){$('ko-feil').textContent=feil(error);return}location.reload()}
});
$('ko-legg').onclick=()=>{$('ko-ny').hidden=false;$('ko-feil').textContent='';if(!bruker.is_anonymous)adrHjelp($('kn-adresse'),$('kn-adr'),null);(bruker.is_anonymous?$('kn-kode'):$('kn-navn')).focus()};
$('kn-lag').onclick=async()=>{const navn=$('kn-navn').value.trim();if(!navn)return void($('ko-feil').textContent='Gi huset et navn.');$('kn-lag').disabled=true;const{data,error}=await sb.rpc('lag_hjem',{p_navn:navn,p_adresse:$('kn-adresse').value.trim()});$('kn-lag').disabled=false;if(error)return void($('ko-feil').textContent=feil(error));await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:data});location.reload()};
$('kn-bli').onclick=async()=>{const kode=$('kn-kode').value.trim();if(!kode)return void($('ko-feil').textContent='Skriv koden.');$('kn-bli').disabled=true;const{data,error}=await sb.rpc('bli_med',{p_kode:kode});$('kn-bli').disabled=false;if(error)return void($('ko-feil').textContent=feil(error));invFerdig();
  // En gjest som blir med i familiens hus, trenger ikke det tomme gjestehuset lenger
  if(bruker.is_anonymous)for(const h of hjem)if(h.navn==='Gjestehuset'&&h.id!==data)try{const[{count:n},{count:m}]=await Promise.all([sb.from('pynt').select('id',{count:'exact',head:true}).eq('hjem_id',h.id),sb.from('medlem').select('user_id',{count:'exact',head:true}).eq('hjem_id',h.id)]);if(n===0&&m===1)await sb.rpc('forlat',{p_hjem:h.id})}catch{}
  await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:data});location.reload()};
$('ko-ut').onclick=async()=>{if(bruker.is_anonymous&&!confirm(tt('Du er gjest. Logger du ut, kommer du ikke tilbake til pynten din. Registrer deg først for å beholde den. Vil du logge ut likevel?')))return;await sb.auth.signOut({scope:'local'});location.replace('/')};
$('ko-slett').onclick=()=>{$('ko-sl').hidden=false;$('ko-ja').focus()};
$('ko-ja').onclick=async()=>{
  $('ko-ja').disabled=true;const B=sb.storage.from('bilder');
  try{
    for(const h of hjem){const{count}=await sb.from('medlem').select('user_id',{count:'exact',head:true}).eq('hjem_id',h.id);if(count!==1)continue;
      for(;;){const{data,error}=await B.list(h.id,{limit:500});if(error)throw error;if(!data.length)break;const r=await B.remove(data.map(f=>h.id+'/'+f.name));if(r.error)throw r.error;if(!r.data?.length)throw 0}}
    const{error}=await sb.rpc('slett_meg');if(error)throw error;await sb.auth.signOut({scope:'local'});location.replace('/');
  }catch{$('ko-feil').textContent='Kontoen ble ikke slettet helt. Prøv igjen.';$('ko-ja').disabled=false}
};
// ---- Kappleiken: stilling mellom medlemmene, og familiens oppsett (premie + utfordringer) ----
let kl={utfordringer:['ned','opp','scan'],premie:'',fra:null,til:null};
const innafor=t=>{const d=String(t).slice(0,10);return(!kl.fra||d>=kl.fra)&&(!kl.til||d<=kl.til)};
const navnAv=(id,p)=>p?.navn||(id===bruker.id?(bruker.email?.split('@')[0]||'Du'):'Nisse');
async function visKappleik(){
  const H=aktivt;$('kp-feil').textContent='';$('kp-stilling').innerHTML='<p class="pk-tips">Henter stillingen …</p>';
  let ms,akt,klr;
  try{[{data:ms},{data:akt},{data:klr}]=await Promise.all([
    sb.from('medlem').select('user_id').eq('hjem_id',H),
    sb.from('aktivitet').select('user_id,slag,tid').eq('hjem_id',H),
    sb.from('kappleik').select('premie,utfordringer,fra,til').eq('hjem_id',H).maybeSingle()])}
  catch{$('kp-stilling').innerHTML='';$('kp-feil').textContent='Fikk ikke kontakt. Prøv igjen.';return}
  kl=klr||{utfordringer:['ned','opp','scan'],premie:'',fra:null,til:null};
  const ids=(ms||[]).map(m=>m.user_id);
  const{data:prs}=await sb.from('profil').select('user_id,avatar,navn').in('user_id',ids);
  const prof=Object.fromEntries((prs||[]).map(p=>[p.user_id,p])),utf=kl.utfordringer||[];
  const tall={};ids.forEach(i=>tall[i]={ned:0,opp:0,scan:0,lagt:0,sum:0});
  (akt||[]).filter(a=>innafor(a.tid)).forEach(a=>{const t=tall[a.user_id];if(!t)return;t[a.slag]=(t[a.slag]||0)+1;if(utf.includes(a.slag))t.sum++});
  const rang=ids.map(i=>({i,p:prof[i],t:tall[i]})).sort((x,y)=>y.t.sum-x.t.sum),led=rang[0]?.t.sum||0;
  $('kp-premie-vis').innerHTML=kl.premie?`🏆 Premie: <b>${esc(kl.premie)}</b>`:'<span class="pk-tips">Ingen premie valgt ennå – familien bestemmer!</span>';
  $('kp-per').textContent=kl.fra||kl.til?`Teller ${kl.fra?'fra '+kl.fra:''}${kl.til?' til '+kl.til:''}`.trim():'Teller alt som er registrert';
  $('kp-stilling').innerHTML=rang.map((r,n)=>`<div class="kp-rad${n===0&&led>0?' leder':''}"><span class="kp-nr">${n===0&&led>0?'👑':n+1}</span><span class="kp-fig">${figur(r.p?.avatar,40)}</span><div class="kp-navn"><b translate="no">${esc(navnAv(r.i,r.p))}</b><small>${utf.map(k=>`${SLAG[k][1]} ${r.t[k]}`).join('   ')}</small></div><span class="kp-sum">${r.t.sum}</span></div>`).join('')||'<p class="pk-tips">Ingen medlemmer ennå.</p>';
  $('kp-premie').value=kl.premie||'';$('kp-fra').value=kl.fra||'';$('kp-til').value=kl.til||'';
  [...$('kp-utf').querySelectorAll('input')].forEach(c=>c.checked=utf.includes(c.value));
}
$('b-kapp').onclick=()=>{$('kp-opp').hidden=true;$('kapp').showModal();visKappleik()};
$('kp-lukk').onclick=()=>$('kapp').close();
$('kp-endre').onclick=()=>{$('kp-opp').hidden=!$('kp-opp').hidden};
$('kp-lagre').onclick=async()=>{
  const utfordringer=[...$('kp-utf').querySelectorAll('input:checked')].map(c=>c.value);
  if(!utfordringer.length)return void($('kp-feil').textContent='Velg minst én utfordring.');
  $('kp-lagre').disabled=true;$('kp-feil').textContent='';
  const{error}=await sb.from('kappleik').upsert({hjem_id:aktivt,premie:$('kp-premie').value.trim()||null,utfordringer,fra:$('kp-fra').value||null,til:$('kp-til').value||null,endret:new Date().toISOString()});
  $('kp-lagre').disabled=false;if(error)return void($('kp-feil').textContent=feil(error));$('kp-opp').hidden=true;visKappleik();
};
// ---- Bare kikk rundt: appen med eksempelpynt i minnet, uten innlogging. Ingenting blir lagret.
function demo(){
  const d={},b=(id,no,code,kat,place,name='')=>d['boxes/'+id]={no,code,kat,name,place,note:'',early:false,closed:true},
    I=(name,room,kat,box,x={})=>d['items/d'+Object.keys(d).length]={name,room,kat,qty:1,box,note:'',out:!box,lost:false,photo:'',...x};
  b('b1',1,'TRE 1','tre','Loftet');b('b2',2,'NISSE 1','nisse','Loftet','Nissene fra bestemor');b('b3',3,'LYS 1','lys','Boden');b('b4',4,'KJØKKEN 1','kjokken','Kjelleren');
  I('Røde julekuler','Stue','tre','b1',{qty:24});I('Glasskuler i gull','Stue','tre','b1',{qty:12});I('Trestjerne','Stue','tre','b1',{note:'Batteri AA'});I('Glitterlenke','Stue','tre','b1');
  I('Rød filtnisse','Stue','nisse','b2',{qty:2});I('Halmbukk','Gang','nisse','b2');I('Nissefamilie i tre','Stue','nisse','b2',{qty:4});
  I('Lyslenke, varmhvit','Ute','lys','b3');I('Adventsstake','Kjøkken','lys','b3');I('Papirstjerne til vinduet','Stue','lys','b3');
  I('Pepperkakeformer','Kjøkken','kjokken','b4',{qty:9});I('Juleduk med rødt mønster','Kjøkken','kjokken','b4');
  I('Dørkrans','Gang','krans','');I('Julekrybbe','Stue','krybbe','');I('Engel i glass','Stue','engel','');
  return d;
}
function kikk(){
  lagret(sessionStorage,'jp-kikk','1');const M={},subs={};
  for(const[k,v]of Object.entries(demo())){const[c,id]=k.split('/');(M[c]??=new Map).set(id,v)}
  const si=c=>setTimeout(()=>{const s={metadata:{fromCache:false},docs:[...(M[c]??=new Map)].map(([id,d])=>({id,data:()=>d}))};subs[c]?.forEach(f=>f(s))});
  const db={collection:c=>({onSnapshot(f){(subs[c]??=[]).push(f);si(c)}}),doc:k=>{const[c,id]=k.split('/');return{set:async d=>{(M[c]??=new Map).set(id,d);si(c)},delete:async()=>{M[c]?.delete(id);si(c)}}}};
  window.claude={use:async k=>k==='db'?db:null,bilde:()=>''};lastApp();
  const t=s=>window.JP?JP.t(s):s;$('b-konto').hidden=false;$('b-konto-fig').innerHTML=figur(null,30);$('b-konto-navn').textContent=t('Min konto');$('b-konto').setAttribute('aria-label',t('Min konto: du kikker bare'));
  $('b-konto').onclick=()=>$('kikkd').showModal();if(!lagret(sessionStorage,'jp-kikket')){lagret(sessionStorage,'jp-kikket','1');$('kikkd').showModal()}
}
$('k-kikk').onclick=kikk;
$('kk-lukk').onclick=()=>$('kikkd').close();
$('kk-ut').onclick=()=>{lagret(sessionStorage,'jp-kikk',null);location.replace('/')};
// ---- Landingssiden (fase 12, B v2): vises for den som ikke er logget inn, foran innloggingskortet.
// Knappene går rett til kortet (registrer, logg inn, gjest) eller til kikkemodus. Teksten har egen nynorsk i data-nn.
const lp=$('lp'),q0=new URLSearchParams(location.search),lpPa=()=>$('inn').classList.contains('lp-pa'),
 lpHopp=()=>!lp||!!lagret(sessionStorage,'jp-lp')||!!INV()||/^#eske-[\w-]+$/.test(location.hash)||['error','error_code','code'].some(k=>q0.has(k));
function lpSprak(){if(!lp)return;const nn=(window.JP?.inn.sprak||'nn')==='nn',natt=root.dataset.t==='natt';
  lp.querySelectorAll('[data-nn]').forEach(e=>{e.dataset.nb??=e.textContent;e.textContent=nn?e.dataset.nn:e.dataset.nb});
  $('lp-lang').textContent=nn?'BM':'NN';$('lp-lang').setAttribute('aria-label',nn?'Byt til bokmål':'Bytt til nynorsk');lp.querySelector('nav').setAttribute('aria-label',nn?'Hovudmeny':'Hovedmeny');
  $('lp-theme').setAttribute('aria-label',(nn?'Byt til ':'Bytt til ')+(natt?'dagmodus':'nattmodus'))}
function lpVis(){lagret(sessionStorage,'jp-lp',null);$('inn').classList.add('lp-pa');lpSprak();scrollTo(0,0);$('lp-hoved').focus({preventScroll:true})}
function lpTil(s){lagret(sessionStorage,'jp-lp','1');$('inn').classList.remove('lp-pa');capLast();vis(s==='gjest'?'start':s);history.pushState({jpKort:1},'');scrollTo(0,0);
  if(s==='gjest')gjest();else(s==='start'?$('k-valg').querySelector('button'):$('k-med').querySelector('button')||$('k-e')).focus()}
let lpSteg=0;
function lpDemo(i,start){const d=$('lp-demo'),reg=$('lp-next').nextElementSibling;if(start){lpSteg=0;d.showModal()}else lpSteg+=i;
  d.querySelectorAll('.lp-slide').forEach((x,k)=>x.hidden=k!==lpSteg);$('lp-prev').disabled=lpSteg===0;$('lp-next').hidden=lpSteg===2;reg.hidden=lpSteg!==2;
  if(start)$('lp-demo-h').focus();else if(lpSteg===2)reg.focus();else if(lpSteg===0)$('lp-next').focus()}
if(lp){
  const hot=lp.querySelector('.lp-hot'),boks=$('lp-inside'),eske=apen=>{boks.hidden=!apen;hot.setAttribute('aria-expanded',String(apen))};
  hot.onclick=()=>eske(boks.hidden);
  lp.addEventListener('click',e=>{
    if(!boks.hidden&&!e.target.closest('.lp-reveal'))eske(false);
    const a=e.target.closest('a[href^="#lp-"]');if(a){e.preventDefault();const m=$(a.getAttribute('href').slice(1));if(!m)return;if(!m.hasAttribute('tabindex'))m.tabIndex=-1;m.scrollIntoView({behavior:roligSide()?'auto':'smooth'});m.focus({preventScroll:true});return}
    const v=e.target.closest('[data-lp]')?.dataset.lp;if(!v)return;if(v==='demo')return lpDemo(0,true);
    if($('lp-demo').open)$('lp-demo').close();if(v==='kikk')return kikk();lpTil(v)});
  lp.addEventListener('keydown',e=>{if(e.key==='Escape'&&!boks.hidden){eske(false);hot.focus()}});
  lp.querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>{const etter=b.dataset.state==='1';lp.querySelector('.lp-after').hidden=!etter;lp.querySelector('.lp-before').hidden=etter;lp.querySelectorAll('[data-state]').forEach(k=>k.setAttribute('aria-pressed',String(k===b)))});
  $('lp-prev').onclick=()=>lpDemo(-1);$('lp-next').onclick=()=>lpDemo(1);$('lp-demo').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
  $('lp-theme').onclick=()=>{const t=root.dataset.t==='natt'?'dag':'natt';root.dataset.t=t;lagret(localStorage,'lys',t);lpSprak()};
  $('lp-lang').onclick=()=>window.JP?.sett('sprak',JP.inn.sprak==='nn'?'nb':'nn');
  addEventListener('jp-tilpass',()=>{lpSprak();spSync()});
  $('k-lp').hidden=false;$('k-lp').onclick=lpVis;
  addEventListener('popstate',()=>{if(!bruker&&!lpPa()&&!$('inn').hidden&&!$('k-kort').hidden)lpVis()});
}
(async()=>{
  vis('start');if(lpHopp())$('inn').classList.remove('lp-pa');lpSprak();if(!sb){$('inn').classList.remove('lp-pa');$('k-valg').hidden=true;$('k-gjest').hidden=true;$('k-t').textContent='Innloggingen er ikke koblet til ennå.';return}
  const{data}=await sb.auth.getSession();if(data.session)return apne(data.session.user);
  if(lagret(sessionStorage,'jp-kikk'))return kikk();
  if(!lpPa())capLast();
  try{const r=await fetch(C.url+'/auth/v1/settings',{headers:{apikey:C.key}});if(!r.ok)throw 0;const x=(await r.json()).external||{};kilder=['google'].filter(k=>x[k]);epost=x.email!==false;if(steg==='ny'||steg==='inn')vis(steg)}catch{epost=true;$('k-feil').textContent='Fikk ikke kontakt. Sjekk nettforbindelsen.'}
  $('k-med').innerHTML=kilder.map(k=>`<button type="button" data-med="${k}">${LOGO[k]}Fortsett med Google</button>`).join('');
  if(INV())$('k-t').textContent='Du er invitert til et nissehus! Fortsett som gjest eller logg inn, så fyller jeg ut koden for deg.';
  const q=new URLSearchParams(location.search);
  if(q.has('error')||q.has('error_code'))$('k-feil').textContent=q.get('error')==='access_denied'&&!q.has('error_code')?'Innloggingen ble avbrutt.':'Lenken er brukt eller utløpt. Be om en ny.';
})();
// Installerbar app. Chrome, Edge og Android gir eget installvindu. På iPhone og iPad viser vi hvordan det gjøres i Safari.
// «Last ned appen» ([data-inst]) ligger på landingssiden og i hovedmenyen, og vises bare når appen kan installeres og ikke alt er åpnet som app.
{let inst=null;const erApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
 ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
 vis=()=>{const ut=erApp()||!(inst||ios);$('ko-app').hidden=ut;document.querySelectorAll('[data-inst],[data-inst-rad]').forEach(e=>e.hidden=ut)},
 hent=async ellers=>{if(!inst)return ellers();const e=inst;inst=null;try{await e.prompt();await e.userChoice}catch{}vis()};
 addEventListener('beforeinstallprompt',e=>{inst=e;vis()});addEventListener('appinstalled',()=>{inst=null;vis()});
 $('ko-inst').onclick=()=>hent(()=>{const p=$('ko-ios'),a=p.hidden;p.hidden=!a;$('ko-inst').setAttribute('aria-expanded',a)});
 document.addEventListener('click',e=>{if(e.target.closest('button[data-inst]'))hent(()=>$('inst-ios').showModal())});vis();
 if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}
}
