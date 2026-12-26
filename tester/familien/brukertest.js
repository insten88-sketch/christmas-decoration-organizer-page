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
 await tap(q,'#b-konto','Nissehuset');kode=((await q.innerText('#ko-hjem')).match(/Kode:?\s*([A-Z0-9]+)/i)||[])[1]||'';await mål(q,'nissehuset');
 sjå(!!kode,'finn koden til familien på 1 trykk frå topplinja ('+(kode||'ingen kode')+')');sjå(await q.isVisible('#b-konto'),'Nissehuset ligg i topplinja');
 sjå(!(await q.innerText('#konto')).match(/del lenke|send invitasjon/i),'ingen «del»-knapp: koden må skrivast av eller kopierast for hand');
 return /TRE/.test(kodeTekst)&&!!kode});

await køyr(Pr('pappa'),async({app,tap,skriv,mål,sjå})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#b-sok','Søk');await skriv(p,'#s-q','stjerne');const t=await p.innerText('#s-res');await mål(p,'søk');
 const fann=sjå(/Trestjerne[\s\S]*(TRE 1|Står framme)/.test(t),'søket viser stjerna og kvar ho er, før han har trykt på noko meir');
 await tap(p,'#s-res [data-s] >> text=Trestjerne','Trestjerne');const a=await p.innerText('#ans').catch(()=>'');await mål(p,'finn');sjå(/stjerne/i.test(a),'Finn fram opnar med svaret');
 sjå((await p.evaluate(()=>[...document.querySelectorAll('#nav button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=48))),'menyknappane nedst er minst 48 px høge (hanskar)');
 return fann});

await køyr(Pr('bestemor'),async({app,tap,skriv,mål,sjå,r})=>{const p=await app();await mål(p,'heim');sjå(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length===0),'ingen animasjonar går når eininga ber om roleg side');
 sjå(await p.evaluate(()=>document.getElementById('snow').hidden),'snøen er av');
 await tap(p,'#nav [data-go=samling]','Samling');await mål(p,'samling');await tap(p,'#addnew','Legg til utan bilete');await skriv(p,'#a-name','Nissefamilien fra 1962');await p.press('#a-name','Enter');r.steg.push('Enter');await p.waitForTimeout(400);
 await p.click('#fa [data-close]').catch(()=>{});await p.waitForTimeout(300);
 await tap(p,'#album .card >> text=Nissefamilien fra 1962','opne tingen');await skriv(p,'#i-note','Fikk dem av mor mi i 1962. Skjøre, pakkes i silkepapir.');await mål(p,'historie');await tap(p,'#fi button.go','Lagre');
 sjå(true,'historia må leggjast inn i eit eige steg etter at tingen er laga (ikkje i «Legg til»)');
 await tap(p,'#b-sok','Søk');await skriv(p,'#s-q','1962');const t=await p.innerText('#s-res');await mål(p,'søk');
 return sjå(/Nissefamilien fra 1962/.test(t),'søk på «1962» finn arvestykket')});

await køyr(Pr('bestefar'),async({app,tap,mål,sjå})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#nav [data-go=samling]','Samling');await tap(p,'#album .card >> text=Elektrisk lysestake','Elektrisk lysestake');await mål(p,'endre');
 const rep=await p.evaluate(()=>!!document.querySelector('#dlg[open] input#i-fix, #dlg[open] [data-fix], dialog[open] #i-fix'));sjå(rep,'kan merke «treng reparasjon» frå Samlinga (berre «Øydelagd» finst)');
 await p.keyboard.press('Escape');await p.waitForTimeout(300);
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
 await p.click('#hj-kopi');const kl=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');sjå(kl&&!/Tomtebo|Onkel|@/.test(kl),'«Kopier feilinfo» tek ikkje med namn, hus eller e-post');
 return inne&&/slett/i.test(svar)});

await køyr(Pr('tante'),async({app,tap,skriv,mål,sjå,r})=>{const p=await app();await tap(p,'#nav [data-go=handle]','Handleliste').catch(async()=>{await p.evaluate(()=>location.hash='handle')});await mål(p,'handle');
 for(const t of['Rosa kuler','Ny dørkrans','Lys til vinduet']){await skriv(p,'#h-text',t);await p.press('#h-text','Enter');r.steg.push('Enter');await p.waitForTimeout(250)}
 await tap(p,'#hcopy','Kopier lista');const kl=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');await mål(p,'kopiert');
 sjå(/Rosa kuler/.test(kl)&&/Ny dørkrans/.test(kl)&&/Lys til vinduet/.test(kl),'den kopierte lista har alle tre tinga');sjå(/Handleliste til jul|Handleliste/.test(kl)&&!/ikke funnet|ødelagt\)/.test(kl),'den kopierte lista er på nynorsk: «'+kl.split('\n').slice(0,2).join(' / ')+'»');
 return /Rosa kuler/.test(kl)&&/Lys til vinduet/.test(kl)});

await køyr(Pr('soster'),async({app,tap,mål,sjå})=>{const p=await app();await mål(p,'heim');sjå(await p.evaluate(()=>document.documentElement.dataset.t==='natt'),'mørk modus på eininga gir nattdrakt');
 await tap(p,'#nav [data-lens=ny]','Linse');await tap(p,'#camon','Start kameraet');await p.waitForTimeout(400);await tap(p,'#shot','Ta bilete');await p.waitForTimeout(900);await mål(p,'linse');
 const n0=await p.evaluate(()=>Object.keys(S).length);if(!await p.isVisible('#lagre'))await tap(p,'#see','Sjå over');await tap(p,'#lagre','Godkjenn');const n1=await p.evaluate(()=>Object.keys(S).length);
 return sjå(n1>n0,'funna frå bildet vart lagra ('+(n1-n0)+' nye)')});

await køyr(Pr('bror'),async({app,tap,mål,sjå,r})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#tommy','Tommy');const ord=(await p.innerText('#tm-txt')).split(/\s+/).length;await mål(p,'tommy');sjå(ord<=40,'Tommy seier det på '+ord+' ord (mål: høgst 40)');await p.keyboard.press('Escape');
 const før=await p.evaluate(()=>Object.keys(S).length);await tap(p,'#wipe','Tøm alt og start på nytt');const spør=await p.evaluate(()=>!!document.querySelector('dialog[open]'));await mål(p,'tom-alt');await p.keyboard.press('Escape');await p.waitForTimeout(300);
 const etter=await p.evaluate(()=>Object.keys(S).length);sjå(spør&&etter===før,'«Tøm alt» spør først, og ingenting forsvann');
 await tap(p,'#nav [data-lens=ny]','Linse');const linse=await p.evaluate(()=>document.getElementById('lens').open);sjå(linse,'finn Nisselinsa i menyen nedst');
 return spør&&etter===før&&linse});

fs.writeFileSync(UT+'resultat.json',JSON.stringify(R,null,1));
for(const r of R){console.log('\n'+r.navn+' – '+r.oppgåve+' ('+r.steg.length+' steg, '+r.tid+' s)');r.merknad.forEach(m=>console.log('  '+m));for(const[s,m]of Object.entries(r.sider))console.log('  ['+s+'] '+(m.rull?'RULLAR '+m.rull+' · ':'')+'små trykk: '+m.små+(m.små?' ('+m.småliste.slice(0,3).join(', ')+')':'')+' · minste skrift '+m.minSkrift+' px «'+m.minTekst+'»'+(m.minSkrift<r.skrift?' (UNDER '+r.skrift+')':'')+' · '+m.ord+' ord'+(r.ordGrense&&m.ord>r.ordGrense&&s==='heim'?' (OVER '+r.ordGrense+')':'')+(r.roleg&&m.anim?' · '+m.anim+' ANIMASJONAR':''));if(r.feil.length)console.log('  feil i konsollen: '+[...new Set(r.feil)].slice(0,3).join(' | '))}
await b.close();await N.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)});
