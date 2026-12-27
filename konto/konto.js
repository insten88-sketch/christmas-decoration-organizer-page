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
// Nisse-avatarer: ulike nisser i begge kjønn og alle aldre, i samme stil som Tommy (lua dekker øynene, ingen munn).
// ID-ene rod, gronn, bla, rosa, gull og pepper er de samme som før, så lagrede valg virker.
// [id, navn, lue [lys, hoved, mørk], hud, hår [type, farge], plagg [farge, mønster], lue-type, ekstra]
const NISSER=[
 ['rod','Bestefar',['#e2574b','#c8322a','#8e1d18'],0,['langt','#f4f1ec'],['#2f4a7a','lus'],'hoy',''],
 ['gronn','Far',['#4fae7d','#2f8a5c','#1c5c3c'],1,['kort','#7a4a2a'],['#c8322a','lus'],'hoy',''],
 ['bla','Mor',['#6497d8','#3f78c0','#264f86'],0,['fletter','#e2bd6e'],['#b3231c','lus'],'hoy',''],
 ['rosa','Jente',['#ec8bbb','#d65f99','#9c3a6a'],1,['musefletter','#7a4a2a'],['#2f8a7a','stripe'],'hoy','sloyfer fregner'],
 ['gull','Gutt',['#f0bd55','#d99a28','#9a6a12'],0,['lugg','#c8642e'],['#2f6a4a','stripe'],'hoy','fregner'],
 ['pepper','Bestemor',['#b077a0','#8a4f7a','#5c2f51'],0,['krøller','#d6d2cb'],['#7a3a5a','sjal'],'hoy',''],
 ['baby','Baby',['#ffffff','#f2ede4','#cfc7b8'],1,['',''],['#e8a0a8',''],'baby',''],
 ['ungdom','Ungdom',['#3a6456','#24433a','#142a24'],2,['hestehale','#2b2220'],['#d99a28','skjerf'],'beanie',''],
 ['tante','Tante',['#a055b0','#7a2a8a','#4e1a5a'],3,['krus','#1f1714'],['#2f8a5c','lus'],'hoy',''],
 ['onkel','Onkel',['#c75a4e','#a3362c','#6e2019'],4,['kort','#4a362b'],['#3f5f8a','stripe'],'hoy','']];
// Kjønn per nisse (k, m, eller tomt for begge). Valgt kjønn løfter fram nissene som passer.
const KJ={rod:'m',gronn:'m',bla:'k',rosa:'k',gull:'m',pepper:'k',baby:'',ungdom:'',tante:'k',onkel:'m'};
// Tomt kallenavn: registrerte får et tilfeldig julenavn, gjester får «Gjest» og tre sifre
const JULENAVN=['Rudolf','Komet','Kupido','Danser','Lyn','Torden','Grinchen','Miss Sophie','Hovmester James','Admiral von Schneider','Sir Toby','Mr. Pommeroy','Mr. Winterbottom','Snekker Andersen','Askepott','Prinsesse Gulltopp','Nøtteknekkeren','Julebukken','Marsipangrisen','Mandelvinneren','Stjernegutten','Lucia','Grautnissen','Pepperkakebakeren','Lussekatten','Pinnekjøttprinsen','Ribbedronninga','Kransekaka','Gløggmesteren','Snøengelen'];
const trekk=ikke=>{let n;do n=JULENAVN[Math.floor(Math.random()*JULENAVN.length)];while(n===ikke);return n},gjestNavn=()=>'Gjest'+(100+Math.floor(Math.random()*900));
const HUD=[['#f8d0bd','#eeab95','#c97a63'],['#eec3a3','#d99c78','#a86a4c'],['#e0ab85','#c4885f','#8e5a3a'],['#b98262','#8c5a3c','#5e3a24'],['#94654a','#6b4029','#40230f']];
const nisseAv=a=>NISSER.find(x=>x[0]===a)||NISSER[0];let nisseNr=0;
function figur(id,s=60){
  if(!id)return `<svg class="nisse-fig tom" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IKO.lue}</svg>`; // ingen nisse valgt ennå
  // ID-ene i defs må være unike per tegning: Chrome tegner ikke en gradient som bare finnes i et skjult element
  const[k,,L,h,[ht,hf],[pf,pm],lt,ex]=nisseAv(id),H=HUD[h],P='n-'+k+(++nisseNr)+'-',u=[];
  const fur=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${P}f)"/>`;
  u.push(`<defs><linearGradient id="${P}l" x2="1"><stop offset="0" stop-color="${L[0]}"/><stop offset=".55" stop-color="${L[1]}"/><stop offset="1" stop-color="${L[2]}"/></linearGradient><radialGradient id="${P}n" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${H[0]}"/><stop offset=".6" stop-color="${H[1]}"/><stop offset="1" stop-color="${H[2]}"/></radialGradient><linearGradient id="${P}f" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8d2c8"/></linearGradient><linearGradient id="${P}h" y2="1"><stop offset="0" stop-color="${hf||'#fff'}"/><stop offset="1" stop-color="${hf||'#fff'}" stop-opacity=".82"/></linearGradient></defs>`);
  // kropp og genser
  u.push(`<path d="M14 100C14 84 28 76 50 76S86 84 86 100Z" fill="${pf}"/><path d="M50 76C70 76 86 84 86 100H66C66 88 60 80 50 76Z" fill="#000" opacity=".14"/>`);
  if(pm==='lus'){u.push(`<path d="M20 90C32 83 68 83 80 90M18 97C32 90 68 90 82 97" stroke="#f4f1ec" stroke-width="1.6" fill="none"/>`);for(let x=26;x<=74;x+=8)u.push(`<path d="M${x} ${91.5-Math.abs(50-x)*.06}h3M${x+1.5} ${90-Math.abs(50-x)*.06}v3" stroke="#f4f1ec" stroke-width="1.2"/>`)}
  if(pm==='stripe')u.push(`<path d="M17 90C30 84 70 84 83 90M16 96C30 90 70 90 84 96" stroke="#f4f1ec" stroke-width="3" fill="none" opacity=".9"/>`);
  if(pm==='sjal')u.push(`<path d="M16 86C28 78 72 78 84 86L50 100Z" fill="#c9a24a"/><path d="M16 86C28 78 72 78 84 86" stroke="#8a6a22" stroke-width="1.2" fill="none"/><circle cx="50" cy="88" r="3.2" fill="#d03a2f" stroke="#f0bf6d" stroke-width="1.2"/>`+[28,36,44,56,64,72].map(x=>`<path d="M${x} ${86+(x<50?(x-16)*.4:(84-x)*.4)}l${x<50?1:-1} 4" stroke="#8a6a22" stroke-width="1"/>`).join(''));
  if(pm==='skjerf')u.push(`<path d="M28 74C36 80 64 80 72 74L74 82C64 88 36 88 26 82Z" fill="#c8322a"/><path d="M60 82L66 99H58L54 84Z" fill="#c8322a"/><path d="M30 78L70 78M59 90h6M60 94h6" stroke="#f4f1ec" stroke-width="1.6"/>`);
  // hår bak hodet
  if(ht==='fletter')for(const sd of[-1,1])for(let i=0;i<6;i++)u.push(`<ellipse cx="${50+sd*(22+i*.9)}" cy="${60+i*5.6}" rx="5" ry="3.8" fill="url(#${P}h)" stroke="#9a7a3a" stroke-width=".7"/>`);
  if(ht==='fletter')u.push(`<path d="M25 92l-3 6h8zM75 92l3 6h-8z" fill="${hf}"/><rect x="23" y="89" width="6" height="2.6" rx="1" fill="#b3231c"/><rect x="71" y="89" width="6" height="2.6" rx="1" fill="#b3231c"/>`);
  if(ht==='musefletter')u.push(`<path d="M26 56C18 58 12 64 10 72C16 70 22 66 28 62Z" fill="${hf}"/><path d="M74 56C82 58 88 64 90 72C84 70 78 66 72 62Z" fill="${hf}"/><path d="M8 68l6 4-6 4zM20 70l-6 2 6 4zM92 68l-6 4 6 4zM80 70l6 2-6 4z" fill="#d03a2f"/>`);
  if(ht==='hestehale')u.push(`<path d="M72 54C86 58 90 74 84 90C82 80 78 70 70 64Z" fill="${hf}"/><path d="M74 58C82 64 84 74 83 84" stroke="#000" stroke-opacity=".25" fill="none"/>`);
  if(ht==='krøller')for(const[x,y]of[[22,58],[19,64],[24,67],[78,58],[81,64],[76,67],[28,63],[72,63]])u.push(`<circle cx="${x}" cy="${y}" r="4.4" fill="${hf}" stroke="#a9a39a" stroke-width=".7"/>`);
  if(ht==='krus')for(const[x,y,r]of[[18,58,7],[14,66,6],[20,72,6],[82,58,7],[86,66,6],[80,72,6],[26,66,5],[74,66,5]])u.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${hf}"/>`);
  if(ht==='lugg')u.push(`<path d="M20 54l-5 7 7-2-2 6 7-6zM80 54l5 7-7-2 2 6-7-6z" fill="${hf}"/>`);
  // ansikt eller skjegg
  if(ht==='langt')u.push(`<path d="M26 55C22 74 36 94 50 99C64 94 78 74 74 55Z" fill="url(#${P}h)"/>`+[[38,62,36,88],[46,64,46,96],[54,64,54,96],[62,62,64,88]].map(([a,b,c,d])=>`<path d="M${a} ${b}C${a-2} ${(b+d)/2} ${c+1} ${d-6} ${c} ${d}" stroke="#a9a39a" stroke-width=".9" fill="none" opacity=".7"/>`).join(''));
  else if(ht==='kort')u.push(`<path d="M27 55C26 70 38 84 50 86C62 84 74 70 73 55Z" fill="url(#${P}h)"/><path d="M36 70C40 78 46 82 50 83M64 70C60 78 54 82 50 83" stroke="#000" stroke-opacity=".2" fill="none"/>`);
  else u.push(`<path d="M31 56C31 71 40 79 50 79S69 71 69 56Z" fill="${H[1]}"/><circle cx="38" cy="66" r="4.6" fill="#e0645c" opacity=".45"/><circle cx="62" cy="66" r="4.6" fill="#e0645c" opacity=".45"/>`);
  if(ht==='langt'||ht==='kort')u.push(`<path d="M50 64C44 61 35 63 31 70C39 70 45 68 50 66C55 68 61 70 69 70C65 63 56 61 50 64Z" fill="${ht==='langt'?'#e9e5de':hf}" stroke="#000" stroke-opacity=".15" stroke-width=".8"/>`);
  if(/fregner/.test(ex))for(const[x,y]of[[36,64],[39,67],[35,68],[64,64],[61,67],[65,68]])u.push(`<circle cx="${x}" cy="${y}" r=".9" fill="#a0583a"/>`);
  // skygge under lua
  u.push(`<path d="M24 57C34 62 66 62 76 57V60C66 66 34 66 24 60Z" fill="#000" opacity=".16"/>`);
  // lua
  if(lt==='hoy'){
    u.push(`<path d="M19 50C23 32 36 14 56 6C64 3 72 6 77 13C69 12 62 16 62 24C64 34 72 42 81 50Z" fill="url(#${P}l)"/>`);
    u.push([`M28 50C32 36 41 22 54 10`,`M38 50C41 38 47 25 57 13`,`M48 50C50 40 54 28 59 18`,`M58 50C58 42 59 34 61 26`,`M68 50C66 44 63 38 62 30`].map(d=>`<path d="${d}" stroke="${L[2]}" stroke-width="1.1" opacity=".28" fill="none"/>`).join(''));
    u.push(`<path d="M56 6C61 10 63 16 62 24" stroke="${L[2]}" stroke-width="2.2" opacity=".55" fill="none"/>`);
    for(let i=0;i<10;i++){const a=i*.628;u.push(fur((77+Math.cos(a)*5.2).toFixed(1),(14+Math.sin(a)*5.2).toFixed(1),2.4))}
    u.push(`<circle cx="77" cy="14" r="5.4" fill="url(#${P}f)"/>`);
  }else if(lt==='beanie'){
    u.push(`<path d="M22 50C22 28 34 16 50 16S78 28 78 50Z" fill="url(#${P}l)"/><path d="M24 40C36 34 64 34 76 40M23 31C36 25 64 25 77 31" stroke="#f4f1ec" stroke-width="3.2" fill="none" opacity=".85"/>`);
    for(let i=0;i<10;i++){const a=i*.628;u.push(fur((50+Math.cos(a)*5).toFixed(1),(13+Math.sin(a)*5).toFixed(1),2.4))}
    u.push(`<circle cx="50" cy="13" r="5.4" fill="url(#${P}f)"/>`);
  }else{
    u.push(`<path d="M20 52C20 30 33 18 50 18S80 30 80 52L79 70C74 71 71 66 71 58H29C29 66 26 71 21 70Z" fill="url(#${P}l)"/><path d="M24 40C36 33 64 33 76 40M22 30C36 23 64 23 78 30" stroke="#d03a2f" stroke-width="3" fill="none" opacity=".75"/><path d="M22 70C20 78 24 84 28 88M78 70C80 78 76 84 72 88" stroke="#cfc7b8" stroke-width="1.5" fill="none"/>`);
    for(let i=0;i<10;i++){const a=i*.628;u.push(fur((50+Math.cos(a)*5).toFixed(1),(15+Math.sin(a)*5).toFixed(1),2.4))}
    u.push(`<circle cx="50" cy="15" r="5.4" fill="url(#${P}f)"/>`);
  }
  // pelskant eller strikket kant
  if(lt==='beanie'){u.push(`<rect x="18" y="45" width="64" height="13" rx="6.5" fill="${L[2]}"/>`+[24,30,36,42,48,54,60,66,72,78].map(x=>`<path d="M${x} 47V56" stroke="${L[1]}" stroke-width="1.6"/>`).join(''))}
  else{u.push(`<path d="M16 52C16 46 22 45 50 45S84 46 84 52 78 59 50 59 16 58 16 52Z" fill="url(#${P}f)"/>`);for(let x=18,i=0;x<=82;x+=5,i++){u.push(fur(x,46+(i%2)*.8,3.1),fur(x+2.5,57.6-(i%3)*.5,2.8))}}
  // nese
  u.push(`<ellipse cx="50" cy="61" rx="7.6" ry="6.9" fill="url(#${P}n)"/><ellipse cx="47.4" cy="58.6" rx="2.2" ry="1.6" fill="#fff" opacity=".55"/>`);
  return `<svg class="nisse-fig" viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${u.join('')}</svg>`;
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
const kanVelgeHus=h=>!bruker.is_anonymous&&h.rolle==='eier'&&!!window.HUS3D;
const husBilde=h=>window.HUS3D?`<canvas class="hj-bilde hj-3d" width="280" height="210" data-hus="${husAv(h)}" role="img" aria-label="${esc(husNavn(husAv(h)))} i julepynt"></canvas>`:HUSBILDE;
let snurrer=[];
function husSnurr(stopp){snurrer.forEach(s=>s.stopp());snurrer=[];if(stopp||!window.HUS3D)return;
  document.querySelectorAll('#konto canvas[data-hus]').forEach(cv=>{if(cv.offsetParent)snurrer.push(HUS3D.snurr(cv,cv.dataset.hus,{fart:cv.closest('#ko-husvalg')?.35:.5}))})}
function visHusvalg(){const h=hjem.find(x=>x.id===aktivt),boks=$('ko-husvalg'),apen=boks.hidden;boks.hidden=!apen;document.querySelector('[data-husvalg]')?.setAttribute('aria-expanded',String(apen));
  if(apen){const v=husAv(h);$('hv-liste').innerHTML=HUS3D.liste.map(x=>`<button type="button" class="hv-knapp${x.id===v?' valgt':''}" data-hus-id="${x.id}" aria-pressed="${x.id===v}"><canvas width="240" height="180" data-hus="${x.id}" aria-hidden="true"></canvas><small>${esc(x.navn)}</small></button>`).join('')}
  husSnurr();if(apen)boks.scrollIntoView({block:'nearest',behavior:'smooth'})}
$('ko-husvalg').addEventListener('click',async e=>{const id=e.target.closest('[data-hus-id]')?.dataset.husId;if(!id)return;const h=hjem.find(x=>x.id===aktivt);if(!h||id===husAv(h))return;
  const{error}=await sb.from('hjem').update({hus:id}).eq('id',h.id);if(error){$('ko-feil').textContent=feil(error);return}h.hus=id;visKonto();$('ko-feil').textContent=window.JP?JP.t('Huset er byttet.'):'Huset er byttet.'});
// Ikon i same stil som merkevarepakken (strek, 24 × 24, raud detalj i class="a")
const IKO={lue:'<path d="M5 17C6 10 10 5 15 3C17 2.4 19.5 3 20 5.5C18 5.5 16.8 6.6 17 8.5C17.6 11.5 18.6 14.5 19 17"/><circle cx="20" cy="5.5" r="1.7"/><path class="a" d="M3 17H21V21H3Z"/>',rediger:'<path d="M3 21L4 15L17 2L22 7L9 20Z"/><path class="a" d="M14 5L19 10"/>',nissehus:'<path d="M4 11V21H20V11L12 4Z"/><path class="a" d="M2 12L12 3L22 12"/><circle cx="12" cy="12" r="2.2"/><path d="M8 21V20A4 4 0 0 1 16 20V21Z"/>',kopier:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5A2 2 0 0 0 14 3H6A2 2 0 0 0 4 5V15A2 2 0 0 0 6 17H8"/><path class="a" d="M11 13H17M11 17H15"/>',del:'<path d="M8 10.5L15 6.5M8 13.5L15 17.5"/><circle cx="5.5" cy="12" r="3"/><circle class="a" cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/>',heim:'<path d="M2 11L12 3L22 11H20V21H4V11Z"/><path class="a" d="M9 21V14H15V21"/>',forlat:'<path d="M4 11V21H14"/><path d="M2 12L12 3L18 8.5"/><path class="a" d="M15 17H23M20 14L23 17L20 20"/>',leggtil:'<circle cx="12" cy="12" r="9"/><path class="a" d="M7.5 12H16.5M12 7.5V16.5"/>',loggut:'<path d="M10 4H5V20H10"/><path class="a" d="M10 12H21M17 8L21 12L17 16"/>',lukk:'<circle cx="12" cy="12" r="9"/><path class="a" d="M8.5 8.5L15.5 15.5M15.5 8.5L8.5 15.5"/>',slett:'<path d="M5 7H19L18 21H6Z"/><path class="a" d="M9 6V3H15V6M3 7H21"/><path d="M10 11V17M14 11V17"/>'};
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
let valgtAvatar=null,valgtNavn='',valgtKjonn=null,forslag='';
const SLAG={ned:['Pakket ned','📦'],opp:['Funnet fram','🎄'],scan:['Scannet','📸'],lagt:['Lagt til','✨']};
const KLASS=(o,n)=>{if(!o)return n.photo?'scan':'lagt';if(n.photo&&n.photo!==o.photo)return'scan';if(n.out===false&&n.box&&(o.out!==false||o.box!==n.box))return'ned';if(n.out===true&&o.out!==true)return'opp';return null};
async function lastHjem(){
  const uid=bruker.id;
  const[{data:pr},{data:ms}]=await Promise.all([
    sb.from('profil').select('avatar,navn,aktivt_hjem,kjonn').eq('user_id',uid).maybeSingle(),
    sb.from('medlem').select('rolle,hjem:hjem_id(id,navn,adresse,kode,hus)').eq('user_id',uid)]);
  hjem=(ms||[]).map(m=>({...m.hjem,rolle:m.rolle})).filter(h=>h.id);valgtAvatar=pr?.avatar||null;valgtNavn=pr?.navn||'';valgtKjonn=pr?.kjonn||null;
  aktivt=hjem.find(h=>h.id===pr?.aktivt_hjem)?.id||hjem[0]?.id||null;
}
function visAvatarvalg(container,valgt){
  // Med valgt kjønn kommer nissene som passer først, og de andre blir svakere
  const kj=valgtKjonn,pass=k=>!kj||!KJ[k]||KJ[k]===kj,l=[...NISSER].sort((a,b)=>pass(b[0])-pass(a[0]));
  container.innerHTML=l.map(([k,navn])=>`<button type="button" class="av-knapp${k===valgt?' valgt':''}${kj&&KJ[k]===kj?' fram':''}${pass(k)?'':' svak'}" data-av="${k}" aria-pressed="${k===valgt}">${figur(k,52)}<small>${navn}</small></button>`).join('');
}
// Oppsett for nye: bare et valgfritt kallenavn (og kode hvis de er invitert). Nisse, kjønn og hus kan registrerte velge senere.
const forslagVis=()=>{const tom=!$('o-kallenavn').value.trim();$('o-forslag').hidden=!tom;$('o-forslag').innerHTML=`Står feltet tomt, heter du <b translate="no">${esc(forslag)}</b>.`};
function visOppsett(){
  const reg=!bruker.is_anonymous;
  $('k-kort').hidden=true;$('oppsett').hidden=false;$('inn').hidden=false;document.body.classList.add('ute');
  forslag=reg?trekk():gjestNavn();$('o-kallenavn').value=valgtNavn;$('o-kallenavn').placeholder=forslag;$('o-trekk').hidden=!reg;$('o-senere').hidden=!reg;forslagVis();
  if(INV()&&!$('o-kode').value)$('o-kode').value=INV();$('o-kodeboks').open=!!$('o-kode').value;$('o-feil').textContent='';
}
$('o-kallenavn')?.addEventListener('input',forslagVis);
$('o-trekk')?.addEventListener('click',()=>{forslag=trekk(forslag);$('o-kallenavn').placeholder=forslag;forslagVis()});
for(const i of['o-kallenavn','o-kode'])$(i)?.addEventListener('keydown',e=>{if(e.key==='Enter')$('o-start').click()});
$('ko-kallenavn')?.addEventListener('change',async e=>{valgtNavn=e.target.value.trim().slice(0,40);navnTopp();await lagreAvatar()});
async function lagreAvatar(){try{await sb.from('profil').upsert({user_id:bruker.id,avatar:valgtAvatar,navn:valgtNavn||null,kjonn:valgtKjonn})}catch{}}
$('o-start')?.addEventListener('click',async()=>{
  const reg=!bruker.is_anonymous,kode=$('o-kode').value.trim();valgtNavn=$('o-kallenavn').value.trim().slice(0,40)||forslag;
  $('o-start').disabled=true;$('o-feil').textContent='';await lagreAvatar();
  // Uten kode får alle et eget hus i bakgrunnen, så pynten har et sted å bo
  const{data,error}=kode?await sb.rpc('bli_med',{p_kode:kode}):await sb.rpc('lag_hjem',{p_navn:reg?'Nissehuset til '+valgtNavn:'Gjestehuset',p_adresse:''});
  $('o-start').disabled=false;if(error)return void($('o-feil').textContent=feil(error));
  if(kode)invFerdig();aktivt=data;await lastHjem();startApp();
});
// ---- Skylagring, delt per hjem. Samme grensesnitt som appen bruker.
function sky(hjemId,uid){
  const M={},subs={},ko={},urls=new Map;let vent=0,runde=0,signert=0;const T=()=>sb.from('pynt');
  const si=c=>{if(ko[c])return;ko[c]=1;setTimeout(()=>{ko[c]=0;const s={metadata:{fromCache:false},docs:[...M[c]].map(([id,d])=>({id,data:()=>d}))};subs[c]?.forEach(f=>f(s))})};
  async function lenker(m){
    if(Date.now()-signert>432e5){urls.clear();signert=Date.now()}
    const n=[...m.values()].map(d=>d.photo).filter(p=>p&&!urls.has(p));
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
  $('b-konto').hidden=false;$('b-kapp').hidden=false;visKonto();$('b-konto-fig').innerHTML=figur(valgtAvatar,30);
  if(INV()){if(hjem.some(h=>h.kode===INV()))invFerdig();else setTimeout(()=>{$('b-konto').click();$('ko-legg').click();$('kn-kode').value=INV();$('ko-feil').textContent='Du er invitert til et hus. Trykk «Bli med».'},300)}
}
// ---- Kontodialog: avatar, hjem, invitasjonskode, bytte/forlate, logg ut, slett
// Kallenavnet står under nissen i topplinja
const navnTopp=()=>{$('b-konto-navn').textContent=valgtNavn||'Nissehuset';$('b-konto').setAttribute('aria-label',valgtNavn?'Nissehuset: kontoen til '+valgtNavn:'Nissehuset: kontoen din')};
function visKonto(){navnTopp();
  $('ko-avatar').innerHTML=figur(valgtAvatar,76);$('b-konto-fig').innerHTML=figur(valgtAvatar,30);
  $('ko-e').textContent=bruker.email||(bruker.is_anonymous?'Gjest – ikke lagret ennå':'Innlogget');
  $('ko-gjest').hidden=!bruker.is_anonymous;
  // Hovedhjemmet (det aktive) får et stort bilde, de andre et lite husikon foran navnet
  $('ko-hjem').innerHTML=hjem.map(h=>{const na=h.id===aktivt,info=`<b translate="no">${na?'':ik('nissehus')}${esc(h.navn)}</b>${h.adresse?`<small>${esc(h.adresse)}</small>`:''}<span class="kode">Kode: <b translate="no">${esc(h.kode)}</b></span>`,del=`<span class="hj-del"><button data-kopi="${esc(h.kode)}">${ik('kopier')}Kopier</button><button data-del="${esc(h.kode)}" data-navn="${esc(h.navn)}">${ik('del')}Del invitasjon</button></span>`;
    return na?`<div class="hj-rad na"><div class="hj-info">${info}</div><div class="hj-bildeboks">${husBilde(h)}<span class="namerke">Aktivt</span>${kanVelgeHus(h)?`<button class="hj-velg" data-husvalg aria-expanded="false" aria-controls="ko-husvalg">${ik('nissehus')}Velg hus</button>`:''}</div>${del}<button class="plain hj-forlat" data-forlat="${h.id}">${ik('forlat')}Forlat</button></div>`
      :`<div class="hj-rad"><div>${info}${del}</div><div class="hj-akt"><button data-bytt="${h.id}">${ik('heim')}Bytt hit</button><button class="plain" data-forlat="${h.id}">${ik('forlat')}Forlat</button></div></div>`}).join('')||'<p class="pk-tips">Du har ingen hjem ennå.</p>';
  $('ko-legg').hidden=hjem.length>=3;$('ko-husvalg').hidden=true;
  if($('konto').open)husSnurr();
}
$('b-konto').onclick=()=>{
  // Gjester har ikke nisse, kjønn eller egne hus, men kan bli med i et hus med kode
  const reg=!bruker.is_anonymous;$('ko-reg').hidden=!reg;$('kn-lagboks').hidden=!reg;$('ko-legg').lastChild.textContent=reg?'Legg til et hjem':'Bli med i et hus';
  document.querySelectorAll('#ko-kjonn input').forEach(r=>r.checked=r.value===(valgtKjonn||''));$('ko-husvalg').hidden=true;
  $('ko-sl').hidden=true;$('ko-ny').hidden=true;$('ko-feil').textContent='';$('ko-kallenavn').value=valgtNavn;visAvatarvalg($('ko-avatarvalg'),valgtAvatar);$('konto').showModal();husSnurr()};
$('konto').addEventListener('close',()=>husSnurr(true));
$('ko-kjonn').addEventListener('change',async e=>{valgtKjonn=e.target.value||null;visAvatarvalg($('ko-avatarvalg'),valgtAvatar);await lagreAvatar()});
$('ko-lukk').onclick=()=>$('konto').close();
$('ko-avatarvalg').addEventListener('click',async e=>{const k=e.target.closest('[data-av]')?.dataset.av;if(!k)return;valgtAvatar=k;visAvatarvalg($('ko-avatarvalg'),k);$('ko-avatar').innerHTML=figur(k,76);$('b-konto-fig').innerHTML=figur(k,30);await lagreAvatar()});
$('ko-hjem').addEventListener('click',async e=>{
  const bytt=e.target.closest('[data-bytt]')?.dataset.bytt,forlat=e.target.closest('[data-forlat]')?.dataset.forlat,kopi=e.target.closest('[data-kopi]')?.dataset.kopi,dl=e.target.closest('[data-del]');
  if(e.target.closest('[data-husvalg]')){visHusvalg();return}
  const sagt=t=>{const f=$('ko-feil');f.textContent=window.JP?JP.t(t):t;f.classList.add('ok');clearTimeout(f.tid);f.tid=setTimeout(()=>{f.classList.remove('ok');f.textContent=''},5000)};
  if(kopi){try{await navigator.clipboard.writeText(kopi);sagt('Koden er kopiert.')}catch{sagt('Klarte ikke å kopiere. Skriv koden av.')}return}
  if(dl){await del(`Bli med i nissehuset «${dl.dataset.navn}» i Christ-Mess?, så har vi oversikt over julepynten sammen. Koden er ${dl.dataset.del}.`,location.origin+'/?kode='+encodeURIComponent(dl.dataset.del),sagt);return}
  if(bytt){e.target.disabled=true;await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:bytt});location.reload()}
  if(forlat){if(!confirm('Forlate dette hjemmet? Du mister tilgang til pynten der.'))return;const{error}=await sb.rpc('forlat',{p_hjem:forlat});if(error){$('ko-feil').textContent=feil(error);return}location.reload()}
});
$('ko-legg').onclick=()=>{$('ko-ny').hidden=false;$('ko-feil').textContent='';(bruker.is_anonymous?$('kn-kode'):$('kn-navn')).focus()};
$('kn-lag').onclick=async()=>{const navn=$('kn-navn').value.trim();if(!navn)return void($('ko-feil').textContent='Gi huset et navn.');$('kn-lag').disabled=true;const{data,error}=await sb.rpc('lag_hjem',{p_navn:navn,p_adresse:$('kn-adresse').value.trim()});$('kn-lag').disabled=false;if(error)return void($('ko-feil').textContent=feil(error));await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:data});location.reload()};
$('kn-bli').onclick=async()=>{const kode=$('kn-kode').value.trim();if(!kode)return void($('ko-feil').textContent='Skriv koden.');$('kn-bli').disabled=true;const{data,error}=await sb.rpc('bli_med',{p_kode:kode});$('kn-bli').disabled=false;if(error)return void($('ko-feil').textContent=feil(error));invFerdig();
  // En gjest som blir med i familiens hus, trenger ikke det tomme gjestehuset lenger
  if(bruker.is_anonymous)for(const h of hjem)if(h.navn==='Gjestehuset'&&h.id!==data)try{const[{count:n},{count:m}]=await Promise.all([sb.from('pynt').select('id',{count:'exact',head:true}).eq('hjem_id',h.id),sb.from('medlem').select('user_id',{count:'exact',head:true}).eq('hjem_id',h.id)]);if(n===0&&m===1)await sb.rpc('forlat',{p_hjem:h.id})}catch{}
  await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:data});location.reload()};
$('ko-ut').onclick=async()=>{await sb.auth.signOut({scope:'local'});location.replace('/')};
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
  const t=s=>window.JP?JP.t(s):s;$('b-konto').hidden=false;$('b-konto-fig').innerHTML=figur(null,30);$('b-konto-navn').textContent=t('Kikker');$('b-konto').setAttribute('aria-label',t('Du kikker bare'));
  $('b-konto').onclick=()=>$('kikkd').showModal();if(!lagret(sessionStorage,'jp-kikket')){lagret(sessionStorage,'jp-kikket','1');$('kikkd').showModal()}
}
$('k-kikk').onclick=kikk;
$('kk-lukk').onclick=()=>$('kikkd').close();
$('kk-ut').onclick=()=>{lagret(sessionStorage,'jp-kikk',null);location.replace('/')};
(async()=>{
  vis('start');if(!sb){$('k-valg').hidden=true;$('k-gjest').hidden=true;$('k-t').textContent='Innloggingen er ikke koblet til ennå.';return}
  const{data}=await sb.auth.getSession();if(data.session)return apne(data.session.user);
  if(lagret(sessionStorage,'jp-kikk'))return kikk();
  capLast();
  try{const r=await fetch(C.url+'/auth/v1/settings',{headers:{apikey:C.key}});if(!r.ok)throw 0;const x=(await r.json()).external||{};kilder=['google'].filter(k=>x[k]);epost=x.email!==false}catch{epost=true;$('k-feil').textContent='Fikk ikke kontakt. Sjekk nettforbindelsen.'}
  $('k-med').innerHTML=kilder.map(k=>`<button type="button" data-med="${k}">${LOGO[k]}Fortsett med Google</button>`).join('');
  if(INV())$('k-t').textContent='Du er invitert til et nissehus! Fortsett som gjest eller logg inn, så fyller jeg ut koden for deg.';
  const q=new URLSearchParams(location.search);
  if(q.has('error')||q.has('error_code'))$('k-feil').textContent=q.get('error')==='access_denied'&&!q.has('error_code')?'Innloggingen ble avbrutt.':'Lenken er brukt eller utløpt. Be om en ny.';
})();
}
