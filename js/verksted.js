// Juleverkstedet, fase 1: tre snølykter med steg for steg og avkryssing.
// Innholdet (tekst, mål og bilder) er prosjekteierens eget juleverksted, laget med ChatGPT. Bildene er KI-illustrasjoner.
// Fremdriften lagres på enheten (jv-steg), og valgt lykt huskes (jv-valgt).
// app.js ligger i en egen blokk, så dette skriptet har sine egne små hjelpere. Bare jvVis er felles (window).
const $jv=i=>document.getElementById(i),LSjv={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}},roligJv=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('rolig');
const JV_BOK={1:'Lyktehuset i Sandviken',4:'H · Gavl og loftsvinduer',5:'P1 · Ytterbue',6:'P2 · Portalvindu',8:'P4 · Engel og stjerne',15:'Koblingsskjema',16:'Fem minutters prøve',17:'Monter kassen',19:'Lys og sluttkontroll',20:'Feilsøking',22:'A · Snøkammer'};
const JV=[
{navn:'Julenatt',type:'Klassisk lykt',bilde:'julenatt',mal:['19','14','32'],
intro:'Mørkegrønn lykt med en liten stall, engel og Betlehemsstjerne. Bygg med filt og tre eller bruk papirfigurene i mal E. Høyden er uten pyntering.'},
{navn:'Lyktehuset i Sandviken',type:'Trehus med saltak',bilde:'lyktehuset',mal:['19','15','41,5'],
intro:'Et lite hvitt hus med vinrødt tak. Gjennom det store vinduet ser du snøen dale foran julekrybben. En åpning i lokket slipper lys opp mot loftsvinduene.'},
{navn:'Betlehemsportalen',type:'Buet englelykt',bilde:'portalen',mal:['26','16','39'],
intro:'En gyllen stjerne over en midnattsblå bue. Engelen står foran to lag med hus og åser. Snøen faller i et eget kammer foran vingene.'}];
// Et steg er [navn, bilde, tekst]. Bildet er enten et utsnitt (steg-…) eller en side fra byggeboken (tall).
function jvSteg(n){
 const kasse=['Kutt fot og lokk på 190 × 140. Sentrer kassen med 5 mm overheng.','Kutt foten på 190 × 140 og lokket på 180 × 130. Sentrer kassen på foten. Bruk gavlene i stedet for taktrinn.','Lim to plater på 260 × 160 sammen til foten. Kutt lokket på 180 × 130. Merk av skallet med 10 mm kant rundt. Kassen skal starte 47 mm fra fotens venstre side og 15 mm fra forkanten. Prøv hele skallet før du limer.'][n];
 const base=[
 ['Kontroller delene','steg-deler','Skriv ut A og B i 100 %. Mål kontrollinjen på 50 mm. Velg en radialvifte med rektangulært sideutløp. Prøv passformen med de to rutene før du limer.'],
 ['Bygg snøkammeret',22,'Legg bakruten på mal A. Begge rutene er 160 × 226 med 15 mm fri dybde. Lim tre lag av hver trekant og dekk skråflatene med glatt plast. Sett listene på høykant. Hold passasjen under skilleveggen fri.'],
 ['Fest nett og vifte','steg-nett','Fest nett under dysen på 12 × 15 og over åpningen på 110 × 15. Brett en krage rundt viftens utløp. Tilpass høyden til kammeret og tett kantene. Hold det runde inntaket åpent.'],
 ['Koble 12 V',15,'Følg koblingsskjemaet. Trekk ut adapteren før kobling. Én klemme samler pluss, en annen samler minus. LED og vifte skal begge ha 12 V. Isoler frie ender hver for seg og kontroller kabelavlastningen.'],
 ['Prøv med 20 kuler',16,'Start uten snø. Slå av, koble fra og fyll 20 kuler over et dypt brett. Forsegl nettet før start. Prøv i fem minutter og start tre ganger fra stillstand. Hold kulene unna barn og dyr. Bruk prøveklokken under.','klokke'],
 ['Skjær til kasse og fot','steg-kutt',kasse+' Lag front og rygg på 180 × 300 og to sider på 120 × 300. Kutt vinduet etter mal C. Husk begge luftespaltene bak.'],
 ['Monter kammer og gulv',17,'Sett kammerets bunn 64 over foten og venstre kant 14 fra kassens venstre ytterkant. Fremre rute står 17 bak utsiden av frontplaten. Fest viften slik at innsuget er åpent. Lim bærelister med overkant 109 over foten. Gulvets overkant havner da på 114.']];
 const krybbe=['Lag julekrybben','steg-krybbe','Fest bakgrunnen på scenegulvet 5 mm inn fra venstre. Lim tynne trepinner på den trykte stallen om ønskelig. Brett føttene på papirfigurene bakover. Plasser Jesusbarnet under stjernen, Maria til venstre og Josef til høyre.'];
 const lys=['Plasser lyset',19,'Legg lysbroen med undersiden 294 over foten, forkanten 44 fra fronten. Fest LED-en under listen, midt over vinduet 83 fra kassens venstre side. Før ledningen ned til høyre. Sjekk at alle luftåpninger er frie.'];
 const slutt=['Sluttkontroll',20,'Lukk lykten og kjør den under oppsyn i 30 minutter. Se til den etter 5, 15 og 30 minutter. Koble fra ved lukt, skrapelyd, viftestans, lekkasje eller unormal varme. Trekk ut adapteren når du går eller legger deg.'];
 if(n===0)return[...base,krybbe,lys,['Bygg det trinnvise taket','steg-tak','Sentrer de to takplatene på 160 × 110 og 130 × 80 på lokket på 190 × 140. Fest lokket så det kan tas av. Pynteringen er dekor. Løft under foten.'],slutt];
 if(n===1)return[...base,krybbe,lys,['Lag loftsvinduene',4,'Skjær en åpning på 70 × 30 i lokket. Mål 55 fra venstre og 74 fra fronten. Skjær to gavler på 180 × 105 fra mal H. Skjær ut de to vinduene på 22 × 36 i fremre gavl. Kle dem med gjennomskinnelig papir og lim på 2 mm sprosser.'],
  ['Brett taket og kle huset',1,'Sett gavlene langs for- og bakkanten på lokket, med 120 fri avstand. Brett et vinrødt ark på 292 × 150 ved 146. La taket stikke 10 ut foran og bak. Kle innsiden hvit for å reflektere lys. Lim på hvite strimler nedenfra og opp og fest kransen under vinduet. Behold loftet avtakbart.'],slutt];
 return[...base,['Skjær ut buen',5,'Bruk to plater på 240 × 380. Tegn halvparten etter P1, speilvend malen og tegn resten. Den ytre buen har radius 120 og sentrum 260 over foten. Skjær ut midten av bakrammen langs linjen med radius 110. La baksiden være åpen.'],
  ['Skjær vinduet og kle buen',6,'Legg P2 midt på fronten, med åpningen 116 over foten. Kutt etter blå strek. Kassen skal stå 37 fra portalens venstre kant. Sett sidene på 260 × 130 mellom platene. Bøy kartong på 390 × 140 over toppen, prøv og trim til ca. 377. Tegn gullstrålene etter malen.'],
  ['Monter byen og engelen',8,'Plasser himmelkortet fra P3 bakerst på gulvet, 5 mm inn fra venstre. Mål fra bakkanten av gulvet og sett byrekken 22 frem og engelen fra P4 48 frem. Midten av engelen skal stå 77 fra gulvets venstre kant. Bruk gjerne avstandsbiter bak vingene.'],lys,slutt];
}
var jvN=0,jvKl=null,jvIgjen=300,jvLaget=-1; // var: jvVis kan kalles fra app.js før resten av skriptet har kjørt
const jvHent=()=>{try{const v=JSON.parse(LSjv.get('jv-steg')||'{}');return v&&typeof v==='object'?v:{}}catch{return{}}};
const jvFerdig=n=>{const a=jvHent()[n];return Array.isArray(a)?a:[]};
{const v=+LSjv.get('jv-valgt');if(v>=0&&v<3)jvN=v}
const jvBildeUrl=b=>'img/verksted/'+(typeof b==='number'?'bok-'+String(b).padStart(2,'0'):b)+'.webp';
function jvTid(){const m=Math.floor(jvIgjen/60),s=jvIgjen%60,t=$jv('jv-tid');if(t)t.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function jvStopp(){clearInterval(jvKl);jvKl=null;const b=$jv('jv-start');if(b)b.textContent=jvIgjen<300&&jvIgjen>0?'Fortsett prøven':'Start prøve'}
// Tegnes bare når siden åpnes eller lykta byttes, så åpne steg og klokka står i ro.
function jvVis(på){if(!på){jvLaget=-1;return}if(jvLaget!==jvN)jvTegn()}
function jvTegn(){
 const v=$jv('jv-velg');if(!v)return;jvLaget=jvN;
 v.innerHTML=JV.map((p,i)=>{const s=jvSteg(i).length,f=jvFerdig(i).filter(Boolean).length;return`<button type="button" data-jv="${i}" aria-pressed="${i===jvN}"><img src="img/verksted/${p.bilde}.webp" alt="" width="640" height="800" loading="lazy"><b>${p.navn}</b><small>${p.type}${f?` · ${f} av ${s}`:''}</small></button>`}).join('');
 const p=JV[jvN],S=jvSteg(jvN),F=jvFerdig(jvN),neste=S.findIndex((_,i)=>!F[i]);
 $jv('jv-bilde').src='img/verksted/'+p.bilde+'.webp';$jv('jv-bilde').alt=p.navn+', '+p.type.toLowerCase();
 $jv('jv-navn').textContent=p.navn;$jv('jv-type').textContent=p.type;$jv('jv-intro').textContent=p.intro;
 $jv('jv-mal').innerHTML=p.mal.map((t,i)=>`<div><span>${['Bredde','Dybde','Høyde'][i]}</span><b>${t} cm</b></div>`).join('');
 $jv('jv-steg').innerHTML=S.map(([n,b,t,k],i)=>`<li><details${i===neste?' open':''}><summary><span class="jv-nr" aria-hidden="true">${F[i]?'✓':i+1}</span><span class="jv-sn">${n}</span><span class="vh">${F[i]?', ferdig':''}</span></summary><div class="jv-stg">${typeof b==='number'?`<button type="button" class="jv-side" data-jvbok="${b}"><img src="${jvBildeUrl(b)}" alt="Byggeboken: ${JV_BOK[b]}" width="720" height="1017" loading="lazy"><small>Se større</small></button>`:`<img class="jv-foto" src="${jvBildeUrl(b)}" alt="" width="520" height="520" loading="lazy">`}<div><p>${t}</p>${k?`<div class="jv-klokke" role="group" aria-label="Fem minutters prøve"><b id="jv-tid" role="timer" aria-live="off">05:00</b><button type="button" id="jv-start">Start prøve</button><button type="button" id="jv-null">Nullstill</button><small>Klokken styrer bare tiden på skjermen. Hold deg ved lykten.</small></div>`:''}<label class="jv-av"><input type="checkbox" data-jvi="${i}"${F[i]?' checked':''}> Ferdig med steg ${i+1}</label></div></div></details></li>`).join('');
 jvFrem();jvTid();if(jvKl)$jv('jv-start').textContent='Pause';else jvStopp();
}
function jvFrem(){const S=jvSteg(jvN),f=jvFerdig(jvN).filter(Boolean).length,a=S.length;
 $jv('jv-teller').textContent=f===a?`Alle ${a} steg er ferdige. Godt jobbet!`:`${f} av ${a} steg ferdige`;$jv('jv-bar').style.width=f/a*100+'%';$jv('jv-frem').setAttribute('aria-valuenow',f);$jv('jv-frem').setAttribute('aria-valuemax',a)}
document.addEventListener('click',e=>{
 const v=e.target.closest('[data-jv]');if(v){jvN=+v.dataset.jv;LSjv.set('jv-valgt',String(jvN));jvTegn();$jv('jv-navn').scrollIntoView({behavior:roligJv()?'auto':'smooth',block:'start'});return}
 const b=e.target.closest('[data-jvbok]');if(b){const k=+b.dataset.jvbok;$jv('sb-img').src=jvBildeUrl(k);$jv('sb-img').alt='Byggeboken: '+JV_BOK[k];$jv('sb-h').textContent='Byggeboken: '+JV_BOK[k];$jv('storbilde').showModal();return}
 if(e.target.id==='jv-start'){if(jvKl){jvStopp();return}if(jvIgjen<=0)jvIgjen=300;e.target.textContent='Pause';jvKl=setInterval(()=>{jvIgjen--;jvTid();if(jvIgjen<=0){jvStopp();$jv('jv-start').textContent='Start prøve';window.toast?.('Fem minutter er gått. Se etter lekkasjer og kuler som stopper.')}},1000);return}
 if(e.target.id==='jv-null'){jvStopp();jvIgjen=300;jvTid();$jv('jv-start').textContent='Start prøve'}
});
document.addEventListener('change',e=>{const c=e.target.closest('[data-jvi]');if(!c)return;
 const a=jvHent(),i=+c.dataset.jvi,l=Array.isArray(a[jvN])?a[jvN]:[];l[i]=c.checked;a[jvN]=l;LSjv.set('jv-steg',JSON.stringify(a));
 const sum=c.closest('details').querySelector('.jv-nr');sum.textContent=c.checked?'✓':i+1;c.closest('details').querySelector('summary .vh').textContent=c.checked?', ferdig':'';jvFrem();
 const v=$jv('jv-velg').querySelector(`[data-jv="${jvN}"] small`);if(v){const f=l.filter(Boolean).length;v.textContent=JV[jvN].type+(f?` · ${f} av ${jvSteg(jvN).length}`:'')}
 if(c.checked){const nx=c.closest('li').nextElementSibling?.querySelector('details');if(nx&&!nx.querySelector('input').checked){c.closest('details').open=false;nx.open=true}}
});

// Åpnes appen rett på #verksted, er siden kanskje tegnet før dette skriptet ble lastet.
if(document.body.dataset.v==='verksted')jvVis(true);
