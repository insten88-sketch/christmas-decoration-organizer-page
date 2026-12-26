// Brukartest med Tomte-familien: kvar profil får eininga, innstillingane og oppgåva si (sjå profiler.js).
// Måler per profil: vassrett rulling, små trykkflater, minste skrift (etter zoom), ord på første skjermbilete,
// animasjonar ved redusert rørsle, feil i konsollen, og om oppgåva lukkast og kor mange steg ho tok.
// Køyr: npm run bygg && node tester/familien/brukertest.js   (bilete og resultat havnar i tester/ut/familien/)
const fs=require('fs'),path=require('path'),{devices}=require('playwright');
const P=require('./profiler.js'),data=require('./data.js'),UT=path.join(__dirname,'../ut/familien/');fs.mkdirSync(UT,{recursive:true});
(async()=>{const{b,mk}=await require('../h.js')(),N=await require('../nett.js')(8124),R=[];
const ctxAv=pr=>{const e=pr.enhet,d=e.modell?{...devices[e.modell]}:{viewport:e.viewport};delete d.defaultBrowserType;return{...d,deviceScaleFactor:1,colorScheme:e.mørk?'dark':'light',reducedMotion:e.redusertBevegelse?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write']}};
const std=pr=>({sprak:pr.sprak||'nn',tekst:pr.enhet.zoom||1,rolig:false});
function måling(p,pr){return p.evaluate(t=>{const Z=parseFloat(getComputedStyle(document.documentElement).zoom)||1,rot=document.querySelector('dialog[open]')||document.body;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
 const små=[...rot.querySelectorAll('button,a[href],input:not([type=hidden]),select,summary')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&Math.min(r.width,r.height)<t.trykk-0.5&&!(e.type==='checkbox'&&e.closest('label'))}).map(e=>{const r=e.getBoundingClientRect();return((e.id?'#'+e.id:e.tagName.toLowerCase())+' «'+(e.innerText||e.getAttribute('aria-label')||e.placeholder||'').trim().replace(/\s+/g,' ').slice(0,22)+'» '+Math.round(r.width)+'×'+Math.round(r.height))});
 let f=99,ft='',ord=0;const w=document.createTreeWalker(rot,4);let n;while(n=w.nextNode()){const x=n.data.trim();if(!x)continue;const e=n.parentElement;if(!e||!vis(e)||e.closest('[aria-hidden=true]'))continue;const s=parseFloat(getComputedStyle(e).fontSize)*Z;if(s<f){f=s;ft=x.slice(0,26)}ord+=x.split(/\s+/).length}
 return{rull:document.documentElement.scrollWidth>innerWidth+1?document.documentElement.scrollWidth+'>'+innerWidth:'',små:små.length,småliste:små.slice(0,6),minSkrift:Math.round(f*10)/10,minTekst:ft,ord,anim:document.getAnimations().filter(a=>a.playState==='running').length}},pr.terskler)}
async function køyr(pr,fn){const r={skrift:pr.terskler.skrift,ordGrense:pr.terskler.ord,roleg:pr.enhet.redusertBevegelse,id:pr.id,navn:pr.navn,oppgåve:pr.oppgave.tittel,steg:[],merknad:[],sider:{},feil:[]},t0=Date.now();
 const loggFeil=p=>{p.on('pageerror',e=>r.feil.push(e.message.slice(0,140)));p.on('console',m=>m.type()==='error'&&r.feil.push(m.text().slice(0,140)))};
 const H={r,pr,
  tap:async(p,sel,namn)=>{await p.click(sel);r.steg.push(namn||sel);await p.waitForTimeout(300)},
  skriv:async(p,sel,t)=>{await p.fill(sel,t);r.steg.push('skriv «'+t+'»');await p.waitForTimeout(200)},
  mål:async(p,namn)=>{r.sider[namn]=await måling(p,pr);await p.screenshot({path:UT+pr.id+'-'+namn+'.png'})},
  app:async(x={})=>{const p=await mk(ctxAv(pr),{data:x.data||data,dato:x.dato||'2026-12-26T18:00:00',sprak:std(pr).sprak});await p.evaluate(s=>{JP.sett('tekst',s.tekst)},std(pr));await p.waitForTimeout(400);loggFeil(p);return p},
  nett:async(url='',c)=>{const p=await N.side({...ctxAv(pr),sprak:std(pr).sprak},url,c);loggFeil(p);if(std(pr).tekst>1)await p.evaluate(s=>JP.sett('tekst',s),std(pr).tekst);return p},
  sjå:(v,m)=>{r.merknad.push((v?'✓ ':'✗ ')+m);return v}};
 try{r.ok=await fn(H)}catch(e){r.ok=false;r.merknad.push('✗ stoppa: '+e.message.split('\n')[0].slice(0,160))}
 r.tid=Math.round((Date.now()-t0)/100)/10;R.push(r);console.log((r.ok?'ok  ':'FEIL')+' '+pr.navn.padEnd(15)+' '+r.steg.length+' steg · '+r.merknad.filter(x=>x[0]==='✗').length+' problem')}
const Pr=id=>P.find(x=>x.id===id);let kode='';

await køyr(Pr('mamma'),async({app,nett,tap,skriv,mål,sjå})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#nav [data-go=pakk]','Pakk ned');await tap(p,'#newbox','Start ei ny eske');await tap(p,'#p1 [data-pack] >> nth=0','første ting i eska');await tap(p,'#p1 [data-pack] >> nth=0','andre ting i eska');await mål(p,'pakk');
 await tap(p,'#shut','Lukk eska');await tap(p,'[data-bk=tre]','Juletrepynt');await tap(p,'#b-ok','Neste');await tap(p,'[data-plass=Loftet]','Loftet');await tap(p,'#b-ok','Neste');await tap(p,'#b-ok','Ferdig');
 const kodeTekst=await p.innerText('#dh');sjå(/TRE/.test(kodeTekst),'får kode å skrive på eska: «'+kodeTekst+'»');await mål(p,'kode');await p.click('[data-hjem]').catch(()=>{});
 // nettversjonen: lag huset og finn koden til familien
 const q=await nett();await q.click('#k-gjest');await q.waitForSelector('#oppsett:not([hidden])');await q.fill('#o-kallenavn','Mamma');await q.click('#o-avatar [data-av=rod]');await q.fill('#o-navn','Tomtebo');await q.click('#o-lag');await N.inne(q);await q.waitForTimeout(500);
 await tap(q,'#b-konto','Nissehuset');kode=await q.$eval('#ko-hjem .kode b',e=>e.textContent).catch(()=>'');await mål(q,'nissehuset');
 sjå(!!kode,'finn koden til familien på 1 trykk frå topplinja ('+(kode||'ingen kode')+')');sjå(await q.isVisible('#b-konto'),'Nissehuset ligg i topplinja');
 await tap(q,'#ko-hjem [data-del]','Del invitasjon');const inv=await q.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');sjå(inv.includes('?kode='+kode),'«Del invitasjon» lagar ei lenkje med koden i: «'+inv.slice(0,70)+' …»');
 sjå(await q.$eval('#ko-hjem .kode b',e=>parseFloat(getComputedStyle(e).fontSize)>=18),'koden står med stor skrift (minst 18 px)');
 const r2=await nett('?kode='+kode);await r2.click('#k-gjest');await r2.waitForSelector('#oppsett:not([hidden])');sjå(await r2.inputValue('#o-kode')===kode,'den som opnar lenkja, får koden fylt ut av seg sjølv');
 return /TRE/.test(kodeTekst)&&!!kode});

await køyr(Pr('pappa'),async({app,tap,skriv,mål,sjå})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#b-sok','Søk');await skriv(p,'#s-q','stjerne');const t=await p.innerText('#s-res');await mål(p,'søk');
 const fann=sjå(/Trestjerne[\s\S]*(TRE 1|Står framme)/.test(t),'søket viser stjerna og kvar ho er, før han har trykt på noko meir');
 await tap(p,'#s-res [data-s] >> text=Trestjerne','Trestjerne');const a=await p.innerText('#ans').catch(()=>'');await mål(p,'finn');sjå(/stjerne/i.test(a),'Finn fram opnar med svaret');
 sjå((await p.evaluate(()=>[...document.querySelectorAll('#nav button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=48))),'menyknappane nedst er minst 48 px høge (hanskar)');
 sjå((await p.evaluate(()=>[...document.querySelectorAll('header button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=48))),'knappane i topplinja er minst 48 px (hanskar)');
 return fann});

await køyr(Pr('bestemor'),async({app,tap,skriv,mål,sjå,r})=>{const p=await app();await mål(p,'heim');sjå(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length===0),'ingen animasjonar går når eininga ber om roleg side');
 sjå(await p.evaluate(()=>document.getElementById('snow').hidden),'snøen er av');
 await tap(p,'#nav [data-go=samling]','Samling');await mål(p,'samling');await tap(p,'#addnew','Legg til utan bilete');await skriv(p,'#a-name','Nissefamilien fra 1962');await skriv(p,'#a-note','Fikk dem av mor mi i 1962. Skjøre, pakkes i silkepapir.');await mål(p,'historie');await tap(p,'#fa button.go','Legg til');
 await p.click('#fa [data-close]').catch(()=>{});await p.waitForTimeout(300);
 sjå(await p.evaluate(()=>Object.values(S).some(v=>v.name==='Nissefamilien fra 1962'&&/1962/.test(v.note||''))),'historia kan skrivast rett i «Legg til» (same steg)');
 sjå(await p.evaluate(()=>document.getElementById('album').classList.contains('liste')),'Samlinga viser kompakt liste på nettbrett med stor tekst');
 await tap(p,'#b-sok','Søk');await skriv(p,'#s-q','1962');const t=await p.innerText('#s-res');await mål(p,'søk');
 return sjå(/Nissefamilien fra 1962/.test(t),'søk på «1962» finn arvestykket')});

await køyr(Pr('bestefar'),async({app,tap,mål,sjå})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#nav [data-go=samling]','Samling');await tap(p,'#album .card >> text=Elektrisk lysestake','Elektrisk lysestake');await mål(p,'endre');
 const rep=await p.isVisible('#i-fix');sjå(rep,'kan merke «Treng reparasjon» frå Samlinga (tre val: I orden / Treng reparasjon / Øydelagd)');
 const brei=await p.evaluate(()=>{const s=document.getElementById('i-kat'),f=document.getElementById('fi');return s.getBoundingClientRect().width/f.getBoundingClientRect().width});sjå(brei>0.8,'nedtrekkslistene ligg under kvarandre med stor tekst ('+Math.round(brei*100)+' % breidd)');
 if(rep){await tap(p,'#i-fix','Treng reparasjon');await tap(p,'#fi button.go','Lagre')}else{await p.keyboard.press('Escape');await p.waitForTimeout(300)}
 sjå(await p.evaluate(()=>Object.values(S).some(v=>v.name==='Elektrisk lysestake'&&v.fix&&!v.broken)),'lysestaken er merkt for reparasjon, ikkje som øydelagd');
 await tap(p,'#nav [data-go=handle]','Handleliste').catch(async()=>{await p.evaluate(()=>location.hash='handle');await p.waitForTimeout(300)});await mål(p,'handle');
 const rad=await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-fixed]')].find(x=>x.closest('li,div,article')?.innerText.includes('Lyslenke ute'));if(!b)return'';b.click();return b.innerText});
 await p.waitForTimeout(400);sjå(!!rad,'kryssar av lyslenka som «'+(rad||'?')+'» på Handlelista');
 return !!rad});

await køyr(Pr('onkel'),async({nett,tap,skriv,mål,sjå})=>{const p=await nett();await mål(p,'innlogging');
 sjå(/gjest/i.test(await p.innerText('#inn')),'kan halde fram som gjest utan e-post');
 await tap(p,'#k-tommy','Tommy på kortet');const tips=await p.innerText('#k-tips');sjå(/bare med dem som er med i huset|berre med dei som er med i huset/i.test(tips),'Tommy forklarer kven som ser pynten, før innlogging');
 await tap(p,'#k-gjest','Hald fram som gjest');await p.waitForSelector('#oppsett:not([hidden])');await skriv(p,'#o-kallenavn','Onkel');await skriv(p,'#o-kode',kode||'KODE1');await tap(p,'#o-bli','Bli med');const inne=await N.inne(p);await p.waitForTimeout(500);
 sjå(inne,'kom inn i Tomtebo med koden, utan e-post');await mål(p,'heim');
 await tap(p,'#tommy','Tommy');await tap(p,'#tm-mer','?-hjelp');await p.click('#hj-faq [data-k=lagres] summary');const svar=await p.innerText('#hj-faq [data-k=lagres]');await mål(p,'personvern');
 sjå(/kallenavn|kallenamn/i.test(svar)&&/slett/i.test(svar),'finn kva som blir lagra om han, og korleis han slettar kontoen');
 await p.click('#hj-kopi');const kl=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');sjå(kl&&!/Tomtebo|Onkel|@/.test(kl),'«Kopier feilinfo» tek ikkje med namn, hus eller e-post');sjå(/Supabase/.test(svar)&&/Cloudflare/.test(svar)&&/Stockholm/.test(svar),'personvernsvaret nemner Supabase (Stockholm) og Cloudflare');
 return inne&&/slett/i.test(svar)});

await køyr(Pr('tante'),async({app,tap,skriv,mål,sjå,r})=>{const p=await app();await tap(p,'#nav [data-go=handle]','Handleliste').catch(async()=>{await p.evaluate(()=>location.hash='handle')});await mål(p,'handle');
 for(const t of['Rosa kuler','Ny dørkrans','Lys til vinduet']){await skriv(p,'#h-text',t);await p.press('#h-text','Enter');r.steg.push('Enter');await p.waitForTimeout(250)}
 await tap(p,'#hcopy','Kopier lista');const kl=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');await mål(p,'kopiert');
 sjå(/Rosa kuler/.test(kl)&&/Ny dørkrans/.test(kl)&&/Lys til vinduet/.test(kl),'den kopierte lista har alle tre tinga');sjå(/Handleliste til jul|Handleliste/.test(kl)&&!/ikke funnet|ødelagt\)/.test(kl),'den kopierte lista er på nynorsk: «'+kl.split('\n').slice(0,2).join(' / ')+'»');
 await p.evaluate(()=>{navigator.share=async d=>{window.__delt=d};location.hash='hjem'});await p.waitForTimeout(200);await p.evaluate(()=>{location.hash='handle'});await p.waitForTimeout(300);
 const synleg=await p.isVisible('#hdel');if(synleg)await tap(p,'#hdel','Del lista');const delt=await p.evaluate(()=>window.__delt?.text||'');sjå(synleg&&/Rosa kuler/.test(delt),'«Del lista» opnar delingsmenyen på telefonen (Messenger, SMS …)');
 return /Rosa kuler/.test(kl)&&/Lys til vinduet/.test(kl)});

await køyr(Pr('soster'),async({app,tap,mål,sjå})=>{const p=await app();await mål(p,'heim');sjå(await p.evaluate(()=>document.documentElement.dataset.t==='natt'),'mørk modus på eininga gir nattdrakt');
 await tap(p,'#nav [data-lens=ny]','Linse');await tap(p,'#camon','Start kameraet');await p.waitForTimeout(400);await tap(p,'#shot','Ta bilete');await p.waitForTimeout(900);await mål(p,'linse');
 const n0=await p.evaluate(()=>Object.keys(S).length);if(!await p.isVisible('#lagre'))await tap(p,'#see','Sjå over');await tap(p,'#lagre','Godkjenn');const n1=await p.evaluate(()=>Object.keys(S).length);
 return sjå(n1>n0,'funna frå bildet vart lagra ('+(n1-n0)+' nye)')});

await køyr(Pr('bror'),async({app,tap,mål,sjå,r})=>{const p=await app();await mål(p,'heim');
 const førsteGong=await p.evaluate(()=>{const t=document.getElementById('tommy');return t.classList.contains('forste')&&!document.getElementById('tm-hei').hidden&&t.querySelector('img').getBoundingClientRect().height>=100&&/Tommy Tomte/.test(document.getElementById('tm-hei').innerText)});await mål(p,'forste');sjå(førsteGong,'første gong er Tommy Tomte større og helsar med fullt namn');
 await tap(p,'#tommy','Tommy');await p.waitForSelector('#tm:not(.skriv)');const ord=(await p.innerText('#tm-txt')).split(/\s+/).length;await mål(p,'tommy');sjå(ord<=40,'Tommy seier det på '+ord+' ord (mål: høgst 40)');sjå(/Vits|Visste du/.test(await p.innerText('#tm-vits')),'Tommy har ein vits eller eit «Visste du?»');sjå(await p.evaluate(()=>getComputedStyle(document.querySelector('#tm h2')).fontFamily.includes('Luckiest')&&getComputedStyle(document.getElementById('tm'),'::after').content!=='none'),'Tommy snakkar i ei teikneserieboble, ikkje i ein vanleg tekstboks');await p.keyboard.press('Escape');
 for(let i=0;i<3;i++){await p.click('#tommy');await p.waitForTimeout(120)}r.steg.push('trykk 3 gonger på Tommy');sjå(/julesving/.test(await p.innerText('#toast').catch(()=>'')),'tre raske trykk får Tommy til å danse');
 const navPx=await p.evaluate(()=>Math.min(...[...document.querySelectorAll('#nav button')].filter(b=>b.offsetParent).map(b=>parseFloat(getComputedStyle(b).fontSize))));sjå(navPx>=14,'menyteksten nedst er '+navPx+' px (mål: minst 14)');
 const før=await p.evaluate(()=>Object.keys(S).length);await tap(p,'#wipe','Tøm alt og start på nytt');const spør=await p.evaluate(()=>!!document.querySelector('dialog[open]'));await mål(p,'tom-alt');await p.keyboard.press('Escape');await p.waitForTimeout(300);
 const etter=await p.evaluate(()=>Object.keys(S).length);sjå(spør&&etter===før,'«Tøm alt» spør først, og ingenting forsvann');
 await tap(p,'#nav [data-lens=ny]','Linse');const linse=await p.evaluate(()=>document.getElementById('lens').open);sjå(linse,'finn Nisselinsa i menyen nedst');
 return spør&&etter===før&&linse});

fs.writeFileSync(UT+'resultat.json',JSON.stringify(R,null,1));
for(const r of R){console.log('\n'+r.navn+' – '+r.oppgåve+' ('+r.steg.length+' steg, '+r.tid+' s)');r.merknad.forEach(m=>console.log('  '+m));for(const[s,m]of Object.entries(r.sider))console.log('  ['+s+'] '+(m.rull?'RULLAR '+m.rull+' · ':'')+'små trykk: '+m.små+(m.små?' ('+m.småliste.slice(0,3).join(', ')+')':'')+' · minste skrift '+m.minSkrift+' px «'+m.minTekst+'»'+(m.minSkrift<r.skrift?' (UNDER '+r.skrift+')':'')+' · '+m.ord+' ord'+(r.ordGrense&&m.ord>r.ordGrense&&s==='heim'?' (OVER '+r.ordGrense+')':'')+(r.roleg&&m.anim?' · '+m.anim+' ANIMASJONAR':''));if(r.feil.length)console.log('  feil i konsollen: '+[...new Set(r.feil)].slice(0,3).join(' | '))}
await b.close();await N.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)});
