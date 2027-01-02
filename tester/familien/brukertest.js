// Brukartest med Tomte-familien: kvar profil får eininga, innstillingane og oppgåva si (sjå profiler.js).
// Måler per profil: vassrett rulling, små trykkflater, minste skrift (etter zoom), ord på første skjermbilete,
// animasjonar ved redusert rørsle, feil i konsollen, og om oppgåva lukkast og kor mange steg ho tok.
// Køyr: npm run bygg && node tester/familien/brukertest.js   (bilete og resultat havnar i tester/ut/familien/)
const fs=require('fs'),path=require('path'),{devices}=require('playwright');
const P=require('./profiler.js'),data=require('./data.js'),UT=path.join(__dirname,'../ut/familien/');fs.mkdirSync(UT,{recursive:true});
(async()=>{const{b,mk}=await require('../h.js')(),N=await require('../nett.js')(8124),R=[];
const ctxAv=pr=>{const e=pr.enhet,d=e.modell?{...devices[e.modell]}:{viewport:e.viewport};delete d.defaultBrowserType;return{...d,deviceScaleFactor:1,colorScheme:e.mørk?'dark':'light',reducedMotion:e.redusertBevegelse?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write']}};
const std=pr=>({sprak:pr.sprak||'nn',tekst:pr.enhet.zoom||1,rolig:false});
// Standard er den nye hovudmenyen (MENY=ny). MENY=nyB har linsa i midten, og MENY=gammel køyrer med menyen som før. Trykk på knappar som ikkje finst der lenger, går via Innhald (eller Heim for linsa), og kvart ekstra trykk blir talt som eit steg.
const MENY=process.env.MENY==='gammel'?'':(process.env.MENY||'ny'),omveg=s=>{if(!MENY)return[[s]];if(MENY==='krans'){const k=/^#nav \[data-(go|lens)=(\w+)\]$/.exec(s);if(k)return[[k[2]==='innhold'?'#krans .kr-midt':`#krans [data-${k[1]}=${k[2]}]`]];return[[s]]}const g=/^#nav \[data-go=(pakk|finn|samling)\]$/.exec(s);if(g)return[['#nav [data-go=innhold]','Innhald'],[`#omr [data-go=${g[1]}] >> nth=0`]];if(s==='#nav [data-lens=ny]'&&MENY==='ny')return[['#nav [data-go=hjem]','Heim'],['#mods [data-lens=ny]']];return[[s]]};
function måling(p,pr){return p.evaluate(t=>{const Z=parseFloat(getComputedStyle(document.documentElement).zoom)||1,rot=document.querySelector('dialog[open]')||document.body;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
 const små=[...rot.querySelectorAll('button,a[href],input:not([type=hidden]),select,summary')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&Math.min(r.width,r.height)<t.trykk-0.5&&!(e.type==='checkbox'&&e.closest('label'))}).map(e=>{const r=e.getBoundingClientRect();return((e.id?'#'+e.id:e.tagName.toLowerCase())+' «'+(e.innerText||e.getAttribute('aria-label')||e.placeholder||'').trim().replace(/\s+/g,' ').slice(0,22)+'» '+Math.round(r.width)+'×'+Math.round(r.height))});
 let f=99,ft='',ord=0;const w=document.createTreeWalker(rot,4);let n;while(n=w.nextNode()){const x=n.data.trim();if(!x)continue;const e=n.parentElement;if(!e||!vis(e)||e.closest('[aria-hidden=true]'))continue;const s=parseFloat(getComputedStyle(e).fontSize)*Z;if(s<f){f=s;ft=x.slice(0,26)}ord+=x.split(/\s+/).length}
 return{rull:document.documentElement.scrollWidth>innerWidth+1?document.documentElement.scrollWidth+'>'+innerWidth:'',små:små.length,småliste:små.slice(0,6),minSkrift:Math.round(f*10)/10,minTekst:ft,ord,anim:document.getAnimations().filter(a=>a.playState==='running').length}},pr.terskler)}
async function køyr(pr,fn,tittel){const r={skrift:pr.terskler.skrift,ordGrense:pr.terskler.ord,roleg:pr.enhet.redusertBevegelse,id:pr.id,navn:pr.navn,runde:tittel?3:2,oppgåve:tittel||pr.oppgave.tittel,steg:[],merknad:[],sider:{},feil:[]},t0=Date.now();
 const loggFeil=p=>{p.on('pageerror',e=>r.feil.push(e.message.slice(0,140)));p.on('console',m=>m.type()==='error'&&r.feil.push(m.text().slice(0,140)))};
 const H={r,pr,
  tap:async(p,sel,namn)=>{for(let[s,n]of omveg(sel)){if(s.startsWith('#krans')&&await p.evaluate(()=>document.getElementById('krans').classList.contains('liten'))){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);r.steg.push('Bla opp')}if(s.startsWith('#krans')&&await p.evaluate(()=>(parseFloat(getComputedStyle(document.documentElement).zoom)||1)>1)){/* Med forstørret tekst er hele siden zoomet, og testens museklikk treffer feil sted på de dreide kulene. Sjekk at ingenting dekker kula, og trykk rett på henne */const fri=await p.evaluate(q=>{const c=document.querySelector(q),r=c.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===c||c.contains(e)},s);if(!fri)throw new Error('noe dekker '+s);await p.locator(s).evaluate(e=>e.click());r.steg.push(n||namn||sel);await p.waitForTimeout(300);continue}if(MENY&&s==='#b-sok'&&!await p.isVisible('#b-sok'))s='#nav [data-sok]';await p.click(s);r.steg.push(n||namn||sel);await p.waitForTimeout(300)}},
  // Med største skrift (zoom på heile sida) treffer Playwright sine museklikk feil stad på små mål. Då sjekkar testen at ingenting dekkjer målet, og sender klikket rett til det.
  tapDirekte:async(p,sel,namn)=>{await p.locator(sel).dispatchEvent('click');r.steg.push(namn);await p.waitForTimeout(300)},
  skriv:async(p,sel,t)=>{await p.fill(sel,t);r.steg.push('skriv «'+t+'»');await p.waitForTimeout(200)},
  mål:async(p,namn)=>{r.sider[namn]=await måling(p,pr);await p.screenshot({path:UT+pr.id+(tittel?'-r3':'')+'-'+namn+'.png'})},
  app:async(x={})=>{const p=await mk(ctxAv(pr),{data:x.data||data,dato:x.dato||'2026-12-26T18:00:00',sprak:std(pr).sprak});await p.evaluate(([s,m])=>{JP.sett('tekst',s.tekst);JP.sett('meny',m)},[std(pr),MENY]);await p.waitForTimeout(400);loggFeil(p);return p},
  nett:async(url='',c,x={})=>{const p=await N.side({...ctxAv(pr),sprak:std(pr).sprak,lp:x.lp},url,c);loggFeil(p);if(std(pr).tekst>1)await p.evaluate(s=>JP.sett('tekst',s),std(pr).tekst);await p.evaluate(m=>window.JP?.sett('meny',m),MENY).catch(()=>{});return p},
  // Eitt sveip med fingeren (ekte berøring via Chromium), tel som eitt steg.
  sveip:async(p,x0,y0,x1,y1,namn)=>{const c=await p.context().newCDPSession(p),T=(type,pt)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});await T('touchStart',{x:x0,y:y0});for(let i=1;i<=12;i++){await T('touchMove',{x:x0+(x1-x0)*i/12,y:y0+(y1-y0)*i/12});await p.waitForTimeout(16)}await T('touchEnd');await c.detach();r.steg.push(namn);await p.waitForTimeout(450)},
  sjå:(v,m)=>{r.merknad.push((v?'✓ ':'✗ ')+m);return v}};
 try{r.ok=await fn(H)}catch(e){r.ok=false;r.merknad.push('✗ stoppa: '+e.message.split('\n')[0].slice(0,160)+(process.env.FEILSPOR?'\n'+e.message.slice(0,1500):''))}
 r.tid=Math.round((Date.now()-t0)/100)/10;R.push(r);console.log((r.ok?'ok  ':'FEIL')+' '+pr.navn.padEnd(15)+' '+r.steg.length+' steg · '+r.merknad.filter(x=>x[0]==='✗').length+' problem')}
const Pr=id=>P.find(x=>x.id===id);let kode='';

await køyr(Pr('mamma'),async({app,nett,tap,skriv,mål,sjå})=>{const p=await app();await mål(p,'heim');
 await tap(p,'#nav [data-go=pakk]','Pakk ned');await tap(p,'#newbox','Start ei ny eske');await tap(p,'#p1 [data-pack] >> nth=0','første ting i eska');await tap(p,'#p1 [data-pack] >> nth=0','andre ting i eska');await mål(p,'pakk');
 await tap(p,'#shut','Lukk eska');await tap(p,'[data-bk=tre]','Juletrepynt');await tap(p,'#b-ok','Neste');await tap(p,'[data-plass=Loftet]','Loftet');await tap(p,'#b-ok','Neste');await tap(p,'#b-ok','Ferdig');
 const kodeTekst=await p.innerText('#dh');sjå(/TRE/.test(kodeTekst),'får kode å skrive på eska: «'+kodeTekst+'»');await mål(p,'kode');await p.click('[data-hjem]').catch(()=>{});
 // nettversjonen: lag huset og finn koden til familien
 const q=await nett();await q.click('#k-gjest');await q.waitForSelector('#oppsett:not([hidden])');await q.fill('#o-kallenavn','Mamma');await q.click('#o-start');await N.inne(q);await q.waitForTimeout(500);
 await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=hjem]','Nissehuset');kode=await q.$eval('#ko-hjem .kode b',e=>e.textContent).catch(()=>'');await mål(q,'nissehuset');
 sjå(!!kode,'finn koden til familien på 2 trykk: menyen og «Min konto» ('+(kode||'ingen kode')+')');sjå(await q.isVisible('#b-hm'),'menyknappen ligg øvst til venstre');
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
 await tap(p,'#b-hm','Meny');await tap(p,'#hm-pynt summary','Pynt');await tap(p,'#hm [data-go=handle]','Handlelista');await mål(p,'handle');
 const rad=await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-fixed]')].find(x=>x.closest('li,div,article')?.innerText.includes('Lyslenke ute'));if(!b)return'';b.click();return b.innerText});
 await p.waitForTimeout(400);sjå(!!rad,'kryssar av lyslenka som «'+(rad||'?')+'» på Handlelista');
 return !!rad});

await køyr(Pr('onkel'),async({nett,tap,skriv,mål,sjå})=>{const p=await nett('',undefined,{lp:true});await mål(p,'landingsside');
 sjå(await p.$$eval('.lp-hero .lp-actions button',b=>b.length===2&&b.every(e=>{const r=e.getBoundingClientRect();return r.height>0&&r.bottom<=innerHeight})),'ser dei to vala, «Logg inn» og «Nysgjerrigper», på framsida utan å rulle');
 sjå(!!await p.$('#lp a[href="/personvern.html"]'),'framsida har lenkje til personvern');
 await tap(p,'.lp-hero [data-lp=start]','Logg inn');await mål(p,'innlogging');
 await tap(p,'#k-tommy','Tommy på kortet');const tips=await p.innerText('#k-tips');sjå(/bare med dem som er med i huset|berre med dei som er med i huset/i.test(tips),'Tommy forklarer kven som ser pynten, før innlogging');
 await tap(p,'#k-lp','Til framsida');sjå(await p.isVisible('#lp h1'),'kjem tilbake til framsida frå kortet');
 await tap(p,'.lp-hero [data-lp=start]','Logg inn');await tap(p,'#k-gjest','Hald fram som gjest');await p.waitForSelector('#oppsett:not([hidden])');await skriv(p,'#o-kallenavn','Onkel');await tap(p,'#o-kodeboks summary','Har du en kode fra familien?');await skriv(p,'#o-kode',kode||'KODE1');await tap(p,'#o-start','Kom i gang');const inne=await N.inne(p);await p.waitForTimeout(500);
 sjå(inne,'kom inn i Tomtebo med koden, utan e-post');await mål(p,'heim');
 await tap(p,'#tommy','Tommy');await tap(p,'#tm-mer','?-hjelp');await p.click('#hj-faq [data-k=lagres] summary');const svar=await p.innerText('#hj-faq [data-k=lagres]');await mål(p,'personvern');
 sjå(/kallenavn|kallenamn/i.test(svar)&&/slett/i.test(svar),'finn kva som blir lagra om han, og korleis han slettar kontoen');
 await p.click('#hj-kopi');const kl=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');sjå(kl&&!/Tomtebo|Onkel|@/.test(kl),'«Kopier feilinfo» tek ikkje med namn, hus eller e-post');sjå(/Supabase/.test(svar)&&/Cloudflare/.test(svar)&&/Stockholm/.test(svar),'personvernsvaret nemner Supabase (Stockholm) og Cloudflare');
 return inne&&/slett/i.test(svar)});

await køyr(Pr('tante'),async({app,tap,skriv,mål,sjå,r})=>{const p=await app();await tap(p,'#b-hm','Meny');await tap(p,'#hm-pynt summary','Pynt');await tap(p,'#hm [data-go=handle]','Handlelista');await mål(p,'handle');
 for(const t of['Rosa kuler','Ny dørkrans','Lys til vinduet']){await skriv(p,'#h-text',t);await p.press('#h-text','Enter');r.steg.push('Enter');await p.waitForTimeout(250)}
 await tap(p,'#hcopy','Kopier lista');const kl=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');await mål(p,'kopiert');
 sjå(/Rosa kuler/.test(kl)&&/Ny dørkrans/.test(kl)&&/Lys til vinduet/.test(kl),'den kopierte lista har alle tre tinga');sjå(/Handleliste til jul|Handleliste/.test(kl)&&!/ikke funnet|ødelagt\)/.test(kl),'den kopierte lista er på nynorsk: «'+kl.split('\n').slice(0,2).join(' / ')+'»');
 await p.evaluate(()=>{navigator.share=async d=>{window.__delt=d};location.hash='hjem'});await p.waitForTimeout(200);await p.evaluate(()=>{location.hash='handle'});await p.waitForTimeout(300);
 const synleg=await p.isVisible('#hdel');if(synleg)await tap(p,'#hdel','Del lista');const delt=await p.evaluate(()=>window.__delt?.text||'');sjå(synleg&&/Rosa kuler/.test(delt),'«Del lista» opnar delingsmenyen på telefonen (Messenger, SMS …)');
 return /Rosa kuler/.test(kl)&&/Lys til vinduet/.test(kl)});

await køyr(Pr('soster'),async({app,tap,mål,sjå})=>{const p=await app();await mål(p,'heim');sjå(await p.evaluate(()=>document.documentElement.dataset.t==='natt'),'mørk modus på eininga gir nattdrakt');
 await tap(p,'#nav [data-lens=ny]','Linse');await p.waitForSelector('#vid',{state:'visible',timeout:5000}).catch(()=>{});sjå(await p.isVisible('#vid'),'kameraet opnar seg av seg sjølv i fullskjerm, som i Snapchat');await p.waitForTimeout(400);await tap(p,'#shot','Ta bilete');await p.waitForTimeout(900);await mål(p,'linse');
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


// ---- Runde 3 (2026-12-28): heile sida, også det nye – Min konto, faner i Nissehuset, minispelaren, jukeboksen,
// fullskjermbilete i Samlinga, stort hus, nedteljing, hjelpemiddel, kappleik og gjest som blir nissekonto.
const T=path.join(__dirname,'..');
const linja=p=>p.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect(),h=r('b-hm'),v=['b-mus','b-sno','b-sok'].map(r).filter((x,i)=>i<2||x.width>0||!document.documentElement.dataset.meny);return{venstre:Math.round(h.left),høgre:Math.round(innerWidth-v[v.length-1].right),inne:[h,...v].every(x=>x.width>0&&x.left>=0&&x.right<=innerWidth+1&&x.top<80)}});
const gjest=async(nett,namn,kode)=>{const q=await nett();await q.click('#k-gjest');await q.waitForSelector('#oppsett:not([hidden])');if(namn)await q.fill('#o-kallenavn',namn);if(kode){await q.click('#o-kodeboks summary');await q.fill('#o-kode',kode)}await q.click('#o-start');await N.inne(q);await q.waitForTimeout(500);return q};

await køyr(Pr('mamma'),async({nett,tap,mål,sjå})=>{const q=await gjest(nett,'Mamma');const l=await linja(q);
 sjå(l.venstre<=24,'menyknappen står heilt til venstre i topplinja ('+l.venstre+' px frå kanten)');
 await tap(q,'#b-hm','Meny');const iMeny=await q.isVisible('#b-konto');sjå(iMeny,'«Min konto» står øvst i menyen');
 await tap(q,'#b-konto','Min konto');await mål(q,'nissehuset');const fok=await q.evaluate(()=>document.activeElement?.tagName);
 sjå(fok!=='INPUT','tastaturet kjem ikkje opp av seg sjølv (fokus på '+fok+')');sjå(await q.getAttribute('[data-fane=konto]','aria-selected')==='true','Min konto opnar på fana «Profil»');
 await tap(q,'[data-fane=meg]','Nissen min');await tap(q,'#ko-avatarvalg [data-av=signe]','Sara');await tap(q,'#nk-velg','Velg Sara');await q.waitForSelector('#nissekort',{state:'hidden',timeout:3000});
 sjå(!!await q.$('#b-konto-fig img.nisse-fig'),'nissen ho valde, står på «Min konto» i menyen');
 await tap(q,'[data-fane=konto]','Profil');const ut=await q.isVisible('#ko-ut');sjå(ut,'fana «Profil» har Logg ut');
 return iMeny&&fok!=='INPUT'&&ut},'Finn Min konto i menyen, vel nisse og finn Logg ut');

await køyr(Pr('bror'),async({nett,tap,mål,sjå})=>{const q=await gjest(nett,'Bror');
 await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=meg]','Nissen min');
 await tap(q,'#ko-avatarvalg [data-av=leo]','Samuel');await tap(q,'#nk-velg','Vel Samuel');await q.waitForSelector('#nissekort',{state:'hidden',timeout:3000});
 sjå(await q.isVisible('#pf-gard'),'garderoben står i «Min nisse» med ein gong nissen er vald');
 await tap(q,'#pf-gard input[name=gd-l][value="4"]','Gull');await tap(q,'#pf-gard input[name=gd-b][value="2"]','Stjerner');await q.evaluate(()=>document.getElementById('pf-topp').scrollIntoView());await mål(q,'garderoben');
 const lag=await q.evaluate(()=>!!document.querySelector('#pf-topp .nd-brille')&&document.querySelectorAll('#pf-topp .nd-lue').length===2);sjå(lag,'Samuel fekk gull lue og stjernebriller i profilen');
 const skjerf=/alltid skjerfet/.test(await q.innerText('#pf-gard'));sjå(skjerf,'Samuel har alltid skjerfet sitt, så skjerfvalet er ein merknad i staden for knappar');
 const meny=await q.evaluate(()=>!!document.querySelector('#b-konto-fig .nd-brille'));sjå(meny,'stjernebrillene står òg på «Min konto» i menyen');
 return lag&&skjerf&&meny},'Kle opp nissen: gull lue og stjernebriller');

await køyr(Pr('pappa'),async({app,tap,mål,sjå,r})=>{const p=await app();const spel=()=>p.evaluate(()=>!document.getElementById('aud').paused);
 await tap(p,'#b-mus','Musikk');const open=await p.isVisible('#jbm');await mål(p,'minispelar');
 sjå(open&&await p.isVisible('#jbm-pp')&&await p.isVisible('#jbm-neste')&&await p.isVisible('#jbm-vol'),'eitt trykk opnar minispelaren med alt synleg (spel, neste, lydstyrke)');
 const b=await p.$eval('#jbm-pp',e=>Math.round(e.getBoundingClientRect().height));sjå(b>=48,'spel/pause-knappen er '+b+' px (mål: minst 48 med hanskar)');
 const f=await p.$eval('#jbm-neste',e=>Math.round(e.getBoundingClientRect().height));sjå(f>=48,'forrige/neste er '+f+' px (mål: minst 48 med hanskar)');
 const s1=await spel();await tap(p,'#jbm-pp','Spel/pause');const s2=await spel();sjå(s1!==s2&&await p.isVisible('#jbm'),'eitt trykk skrur lyden '+(s2?'på':'av')+', og spelaren blir ståande');
 await tap(p,'#jbm-pp','Spel/pause');sjå(await spel()===s1,'eitt trykk til skrur han tilbake');
 await p.mouse.click(10,(p.viewportSize()?.height||800)-200);await p.waitForTimeout(300);r.steg.push('trykk utanfor');sjå(!await p.isVisible('#jbm'),'trykk utanfor lukkar spelaren');
 return open&&s1!==s2},'Skru musikken av og på frå topplinja');

await køyr(Pr('bestemor'),async({app,tap,mål,sjå,r})=>{const d2={...data},k=Object.keys(d2).find(k=>k.startsWith('items/'));d2[k]={...d2[k],photo:'testbilete01'};const p=await app({data:d2});await p.route('**/_blob/**',x=>x.fulfill({path:path.join(T,'lapp12.jpg'),contentType:'image/jpeg'}));
 await tap(p,'#nav [data-go=samling]','Samling');const z=await p.$('.zoom');sjå(!!z,'bileta i Samlinga har eit forstørringsmerke');
 if(z){await tap(p,'.zoom','Trykk på biletet')}const open=await p.isVisible('#storbilde');await mål(p,'fullskjerm');
 const pass=await p.evaluate(()=>{const i=document.getElementById('sb-img').getBoundingClientRect();return i.width>innerWidth*.6&&i.right<=innerWidth+1&&i.bottom<=innerHeight+1});
 sjå(open&&pass,'biletet fyller skjermen utan å gå utanfor');sjå(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length===0),'ingen rørsle når ho har bede om roleg side');
 await tap(p,'#sb-img','Trykk på biletet igjen');sjå(!await p.isVisible('#storbilde'),'eitt trykk lukkar biletet igjen');
 await tap(p,'#b-hm','Meny');await tap(p,'#hm-g-hjm summary','Hjelpemiddel');const hm=await p.evaluate(()=>document.getElementById('hm').open)&&await p.isVisible('#hm-tl');await mål(p,'hjelpemiddel');sjå(hm,'Hjelpemiddel ligg i menyen øvst til venstre');
 return open&&pass},'Sjå eit bilete av pynten i fullskjerm, og finn Hjelpemiddel');

await køyr(Pr('bestefar'),async({nett,tap,mål,sjå})=>{const q=await gjest(nett,'Bestefar',kode||'KODE1');const m=await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);const l=await linja(q);await mål(q,'topplinje');
 sjå(m&&l.inne,'med 140 % tekst får topplinja plass: menyen til venstre og verktøya til høgre');
 await tap(q,'#b-hm','Meny');const km=await q.isVisible('#b-konto');sjå(km,'«Min konto» er synleg i menyen');await q.keyboard.press('Escape');await q.waitForTimeout(300);
 await tap(q,'#nav [data-go=hjem]','Heim');await tap(q,'#when','Nedteljinga');const nd=await q.evaluate(()=>document.getElementById('nedt').open);await mål(q,'nedteljing');sjå(nd,'nedteljinga til jul opnar');
 return m&&l.inne&&km&&nd},'Finn Min konto med største tekst, og opne nedteljinga');

await køyr(Pr('onkel'),async({nett,tap,skriv,mål,sjå})=>{const q=await gjest(nett,'Onkel');await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=hjem]','Nissehuset');
 const reg=await q.isVisible('#ko-oppgr');sjå(reg,'gjesten ser «Registrer deg her» i Nissehuset');
 if(reg){await tap(q,'#ko-oppgr','Registrer deg her');sjå(await q.isVisible('#ko-oppgr-e'),'han kan registrere seg med e-post utan å miste pynten');await skriv(q,'#ko-oppgr-e','onkel@x.no');await tap(q,'#ko-oppgr-ok','Send meg ei lenkje');await q.waitForTimeout(400);sjå(/e-post/i.test(await q.innerText('#ko-feil')),'han får beskjed om å sjekke e-posten')}
 await tap(q,'[data-fane=konto]','Profil');let åtv='';q.once('dialog',d=>{åtv=d.message();d.dismiss()});await tap(q,'#ko-ut','Logg ut');
 sjå(/gjest/i.test(åtv),'gjesten blir åtvara før han loggar ut og mistar pynten');sjå(await q.$eval('#b-konto',e=>!e.hidden).catch(()=>false),'han er framleis inne etter at han angra');
 return reg&&/gjest/i.test(åtv)},'Gjør gjestekontoen til ein nissekonto');

await køyr(Pr('tante'),async({app,tap,mål,sjå})=>{const p=await app();await tap(p,'#b-mus','Musikk');await tap(p,'#jbm-stor','Opne jukeboksen');
 const n=await p.locator('#jk-strips [data-jk]').count();await mål(p,'jukeboks');sjå(n===9,'jukeboksen har '+n+' songar');
 const øvst=await p.evaluate(()=>{const s=document.querySelector('.jk-spiller').getBoundingClientRect();return s.top<innerHeight*.5&&document.getElementById('jk-3d').getBoundingClientRect().top>=s.bottom-1});sjå(øvst,'spelaren står øvst, og jukeboksen står under han');
 const hei=await p.waitForFunction(()=>{const h=document.getElementById('tm-hei');return !h.hidden&&/Velkom+en til jukeboksen/.test(h.textContent)},null,{timeout:4000}).then(()=>true,()=>false);sjå(hei,'Tommy ønskjer ho velkomen til jukeboksen i snakkebobla si');
 await tap(p,'#jk-strips [data-jk="2"]','Deilig er jorden');const sp=await p.waitForFunction(()=>/deilig-er-jorden/.test(document.getElementById('aud').src)&&!document.getElementById('aud').paused,null,{timeout:9000}).then(()=>true,()=>false);sjå(sp,'«Deilig er jorden» spelar etter at plata er henta');
 const t=await p.evaluate(()=>document.querySelectorAll('#jk-linjer li').length===5&&/Vers|Forsp/.test(document.getElementById('jk-vers').textContent));await mål(p,'allsang');sjå(t,'teksten står på skjermen, så ho kan synge med');
 await tap(p,'#jk-fs','Syng med i fullskjerm');const fs=await p.evaluate(()=>!!document.fullscreenElement||document.getElementById('jk-syng').classList.contains('jk-stor'));sjå(fs,'allsangen kan visast i fullskjerm på TV-en');await tap(p,'#jk-fs','Lukk fullskjerm');
 return n===9&&øvst&&hei&&sp&&t&&fs},'Vel ein julesong i jukeboksen og syng med');

await køyr(Pr('bestefar'),async({app,tap,tapDirekte,mål,sjå})=>{const p=await app();await tap(p,'#b-hm','Meny');await tap(p,'#hm-verksted summary','Juleverksted');await tap(p,'#hm [data-go=verksted]','Snølykter');
 const v=await p.waitForFunction(()=>document.body.dataset.v==='verksted'&&document.querySelectorAll('#jv-velg button').length===3,null,{timeout:3000}).then(()=>true,()=>false);/* sida byter i ein overgang, og på ei travel maskin kan det ta meir enn dei 300 ms tap ventar */await mål(p,'juleverksted');sjå(v,'han finn juleverkstedet med tre snølykter');
 const å=await p.evaluate(()=>{const r=document.querySelector('.jv-varsel').getBoundingClientRect();return r.top<innerHeight&&/12 V/.test(document.querySelector('.jv-varsel').textContent)});sjå(å,'åtvaringa om straum og små kuler står før stega');
 const brei=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);sjå(brei,'ingenting går utanfor skjermen med største skrift');
 await tap(p,'[data-jv="1"]','Lyktehuset i Sandviken');await p.waitForTimeout(400);// Avkryssinga blir rulla fram, og testen sjekkar at ingenting dekkjer henne (topplinja og menyen nedst er faste) før trykket.
 await p.locator('[data-jvi="0"]').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(600);
 const fri=await p.evaluate(()=>{const c=document.querySelector('[data-jvi="0"]'),r=c.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===c});sjå(!!fri,'avkryssinga er fri, ingenting ligg over henne');
 if(fri)await tapDirekte(p,'[data-jvi="0"]','Ferdig med steg 1');
 const f=await p.evaluate(()=>/^1 av 12/.test(document.getElementById('jv-teller').textContent));sjå(f,'han krysser av første steg, og appen viser 1 av 12');
 return v&&å&&brei&&f},'Finn juleverkstedet og kryss av første steg');

await køyr(Pr('mamma'),async({app,tap,mål,sjå})=>{const p=await app();await tap(p,'#nav [data-go=samling]','Samling');await tap(p,'#album [data-edit]','Opne ein ting');
 await p.fill('#i-ser','Hardanger bestikk');await tap(p,'#i-ser-ok','Legg til');await mål(p,'serie');const s=await p.evaluate(()=>/Hardanger bestikk/.test(document.getElementById('i-ser-v').textContent));sjå(s,'ho legg til serien Hardanger bestikk');
 await tap(p,'#fi .go','Lagre');await tap(p,'#sf [data-sf="Hardanger bestikk"]','Hardanger bestikk');const f=await p.evaluate(()=>document.querySelectorAll('#album [data-edit]').length===1);sjå(f,'Samlinga viser berre den serien');
 return s&&f},'Merk ein serie og vis berre han');

await køyr(Pr('bestemor'),async({app,tap,mål,sjå})=>{const p=await app();await tap(p,'#nav [data-go=samling]','Samling');await tap(p,'#album [data-edit]','Opne ein ting');
 const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=360;const x=c.getContext('2d');x.fillStyle='rgb(64,58,44)';x.fillRect(0,0,360,360);x.fillStyle='rgb(140,128,100)';x.fillRect(20,20,200,120);x.fillStyle='rgb(110,20,24)';x.beginPath();x.arc(220,220,80,0,7);x.fill();return c.toDataURL('image/png').split(',')[1]});
 await p.setInputFiles('#i-file',{name:'mork.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await p.waitForFunction(()=>!document.getElementById('i-bft').hidden,null,{timeout:8000}).catch(()=>{});await mål(p,'bildefiks');
 const t=await p.evaluate(()=>/justert/.test(document.getElementById('i-bft').textContent)&&/Originalen/.test(document.getElementById('i-bft').textContent));sjå(t,'ho ser kva appen har retta på, og at originalen er teken vare på');
 await tap(p,'#i-bf','Vis originalen');const o=await p.evaluate(()=>document.getElementById('i-bf').getAttribute('aria-pressed')==='false'&&/originalen/i.test(document.getElementById('i-bft').textContent));sjå(o,'ho kan sjå originalbiletet med eitt trykk');
 const st=await p.evaluate(()=>document.getElementById('i-bf').getBoundingClientRect().height>=44);sjå(st,'knappen er stor nok for skjelvande fingrar');
 return t&&o&&st},'Last opp eit mørkt bilete og samanlikn med originalen');

await køyr(Pr('tante'),async({app,tap,mål,sjå})=>{const p=await app();
 const T=(navn,kat,o={})=>({navn,kategori:kat,rom:'Spisestue',antall:o.a||1,kjennetegn:o.k||'',materiale:o.m||null,serie:o.s||null,serie_sikker:!!o.ss,ramme:[100,100,400,400],sikker:true,samme:null});
 await p.evaluate(a=>{window.ans=a},[T('Kniv','KJØKKEN',{a:12,m:'sølv',s:'Hardanger bestikk',ss:true}),T('Gaffel','KJØKKEN',{a:12,m:'sølv',s:'Hardanger bestikk',ss:true}),T('Rødvinsglas','KJØKKEN',{a:6,m:'glass',s:'Selskapsglass'})]);
 await tap(p,'#nav [data-lens=ny]','Linse');await p.waitForTimeout(500);await tap(p,'#shot','Ta bilete av julebordet');await p.waitForFunction(()=>document.querySelectorAll('.cand').length===3,null,{timeout:6000}).catch(()=>{});
 await tap(p,'#film .vis','3 forslag');await mål(p,'julebord');const l=await p.evaluate(()=>[...document.querySelectorAll('.cand')].filter(e=>e.offsetParent).length===3);sjå(l,'kniv, gaffel og glas frå eitt bilete kjem som ei liste');
 const se=await p.evaluate(()=>document.querySelectorAll('.cand .cser.on').length===2&&/usikker/.test(document.querySelectorAll('.cand .cser')[2].textContent));sjå(se,'Hardanger bestikk er valt, og serien til glasa er merkt usikker');
 await p.evaluate(a=>{window.ans=a},[T('Dessertskei','KJØKKEN',{a:12,m:'sølv',s:'Hardanger bestikk',ss:true})]);await tap(p,'#tocam','Tilbake til kameraet');await tap(p,'#film [data-flere]','Finn fleire');await p.waitForFunction(()=>document.querySelectorAll('.cand').length===4,null,{timeout:6000}).catch(()=>{});
 const f=await p.evaluate(()=>document.querySelectorAll('.cand').length===4);sjå(f,'Finn fleire finn dessertskeiene som mangla');
 await tap(p,'#lagre','Godkjenn');const lagra=await p.evaluate(()=>Object.values(S).filter(v=>Array.isArray(v?.serier)&&v.serier[0]==='Hardanger bestikk').length===3);sjå(lagra,'tre ting er lagra i serien Hardanger bestikk');
 return l&&se&&f&&lagra},'Ta bilete av julebordet og få bestikk og glas som liste');

await køyr(Pr('pappa'),async({app,tap,mål,sjå})=>{const p=await app();
 await p.evaluate(()=>{window.ans=[{navn:'Lysestake',kategori:'LYS',rom:'Stue',antall:1,kjennetegn:'sju lys på rad',sikker:false,alternativer:['Adventsstake','Lysbue'],ramme:[100,100,400,400],samme:null}]});
 await tap(p,'#nav [data-lens=ny]','Linse');await p.waitForTimeout(500);await tap(p,'#shot','Ta bilete av adventsstaken');await p.waitForSelector('.cand',{timeout:6000}).catch(()=>{});if(!await p.isVisible('.cand'))await tap(p,'#see','Sjå over');
 await mål(p,'flervalg');const v=await p.evaluate(()=>document.querySelectorAll('.cand [data-alt]').length===3);sjå(v,'linsa er usikker og gir tre namn å velje mellom');
 await tap(p,'.cand [data-v="Adventsstake"]','Adventsstake');await tap(p,'.cand [data-ok]','Godkjenn');const lagra=await p.evaluate(()=>Object.values(S).some(x=>x?.name==='Adventsstake'));sjå(lagra,'Adventsstake er lagra med eitt trykk, utan å skrive');
 await tap(p,'#lclose','Lukk linsa');await tap(p,'#b-hm','Meny');await tap(p,'#hm-pynt summary','Pynt');await tap(p,'#hm-ord','Linsas ordbok');await mål(p,'ordbok');
 const o=await p.evaluate(()=>/Lysestake → Adventsstake/.test(document.getElementById('ord-l').textContent)&&/1 av 1|0 av 1/.test(document.getElementById('ord-treff').textContent));sjå(o,'ordboka hugsar at huset seier Adventsstake, og viser kor ofte linsa treff');
 return v&&lagra&&o},'Vel rett namn med eitt trykk og sjå at linsa hugsar det');

await køyr(Pr('soster'),async({nett,tap,mål,sjå})=>{const q=await gjest(nett,'Søster');const m=await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);const l=await linja(q);
 sjå(m&&l.inne,'på 320 px får alt plass: menyen til venstre og verktøya til høgre');
 await tap(q,'#b-mus','Musikk');const inne=await q.evaluate(()=>{const r=document.getElementById('jbm').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth});await mål(q,'minispelar');sjå(inne,'minispelaren held seg innanfor skjermen');
 await q.keyboard.press('Escape');await tap(q,'#b-hm','Meny');await tap(q,'#hm-pynt summary','Pynt');await tap(q,'#b-kapp','Kappleiken');const kp=await q.evaluate(()=>document.getElementById('kapp').open);await mål(q,'kappleik');sjå(kp,'Kappleiken opnar');
 return m&&inne&&kp},'Sjekk topplinja på liten skjerm og opne Kappleiken');

await køyr(Pr('bror'),async({nett,tap,mål,sjå,r})=>{const q=await gjest(nett,'Bror');await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=hjem]','Nissehuset');const hus=await q.$('#ko-hjem [data-stor]');sjå(!!hus,'huset i Nissehuset kan trykkast på');
 if(hus)await tap(q,'#ko-hjem [data-stor]','Trykk på huset');const stor=await q.evaluate(()=>document.getElementById('husstor').open);await mål(q,'stort-hus');sjå(stor,'huset blir stort');
 let snudd=false;if(stor){const c=await q.$('#hs-cv'),b=await c.boundingBox(),før=await c.screenshot();await q.mouse.move(b.x+b.width/2,b.y+b.height/2);await q.mouse.down();await q.mouse.move(b.x+b.width/2+120,b.y+b.height/2,{steps:6});await q.mouse.up();r.steg.push('dra på huset');await q.waitForTimeout(200);snudd=Buffer.compare(før,await c.screenshot())!==0}
 sjå(snudd,'han kan snu huset med fingeren');await tap(q,'#hs-lukk','Lukk');
 return stor&&snudd},'Sjå huset stort og snu det');

// Runde 25: hus-delen. Pappa finn adressa der han står, og Bestemor ser kven som er i huset. Adressene er oppdikta (sjå nett.js).
await køyr(Pr('pappa'),async({nett,tap,mål,sjå})=>{const q=await gjest(nett,'Pappa');await q.context().grantPermissions(['geolocation']);await q.context().setGeolocation({latitude:60.1,longitude:10.1,accuracy:15});
 await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=hjem]','Nissehuset');await tap(q,'#ko-hjem [data-rediger]','Rediger');await tap(q,'[data-verkt=navn]','Namn og adresse');
 const funne=await q.waitForFunction(()=>document.getElementById('kr-adresse').value==='Nissestien 12',null,{timeout:6000}).then(()=>true,()=>false);await mål(q,'hus-adresse');sjå(funne,'adressa Nissestien 12 kjem av seg sjølv, utan å skrive');
 await tap(q,'#kr-lagre','Lagre');await q.waitForTimeout(300);const kort=await q.$eval('.hj-rad.na .hj-adr',e=>e.textContent).catch(()=>'');await mål(q,'hus-lagra');sjå(kort==='Nissestien 12','kortet viser berre gate og nummer');
 return funne&&kort==='Nissestien 12'},'Rett adressa på huset der han står');

await køyr(Pr('bestemor'),async({nett,tap,mål,sjå,r})=>{const q=await gjest(nett,'Bestemor'),eg=[...N.DB.profiles.keys()].pop(),H=N.DB.profiles.get(eg).aktivt_hjem;N.DB.profiles.get(eg).avatar='signe';
 for(const[navn,avatar]of[['Bestefar','olav'],['Mamma','ingrid'],['Pappa','henrik~300'],['Onkel','henrik~212'],['Tante','ingrid~003'],['Søster','maya'],['Bror','leo']]){const u=N.ny(null,true);N.DB.profiles.set(u.id,{user_id:u.id,navn,avatar,aktivt_hjem:H});N.DB.members.push({hjem_id:H,user_id:u.id,rolle:'medlem'})}
 await q.reload();await N.inne(q);await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=hjem]','Nissehuset');await q.waitForTimeout(500);
 const alle=await q.$$eval('#ko-hjem .hj-rad.na .hf b',l=>l.map(e=>e.textContent)),hele=await q.evaluate(()=>[...document.querySelectorAll('#ko-hjem .hf img')].every(i=>i.naturalWidth>0));await q.evaluate(()=>document.querySelector('#ko-hjem .hf-rad').scrollIntoView({block:'center'}));await mål(q,'hus-alle');
 sjå(alle.length===8&&hele,'alle åtte i familien står framfor huset: '+alle.join(', '));sjå(r.sider['hus-alle'].anim===0,'huset og nissane står i ro når ho har bede om mindre rørsle');
 await q.locator('#ko-hjem [data-hf="1"]').dispatchEvent('click');r.steg.push('Trykk på Bestefar');await q.waitForTimeout(200);const boble=await q.$eval('#ko-hjem .hf-boble',e=>e.hidden?'':e.textContent);sjå(/^Bestefar: «/.test(boble),'Bestefar helsar: '+boble);
 return alle.length===8&&hele&&/^Bestefar: «/.test(boble)},'Sjå kven som er i huset');

// Runde 26: personalia og eining, karaktersida og universet.
await køyr(Pr('mamma'),async({nett,tap,skriv,mål,sjå,r})=>{const q=await gjest(nett,'Mamma');await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');
 await skriv(q,'#kt-for','Mamma');await skriv(q,'#kt-mobil','12345678');await tap(q,'#kt-lagre','Lagre');await q.waitForTimeout(300);await mål(q,'personalia');const p=sjå(await q.inputValue('#kt-mobil')==='123 45 678'&&/Lagra/.test(await q.innerText('#ko-feil')),'mobilnummeret er lagra, og ho får beskjed');
 const e=sjå(/iPhone|Mobil|Android|Samsung|Pixel/.test(await q.innerText('.en-kort')),'appen veit kva ho held i handa: '+(await q.innerText('.en-kort')).replace(/\s+/g,' '));
 await tap(q,'#en-endre','Endre');await mål(q,'eining');await skriv(q,'#en-navn','Mobilen til Mamma');await q.locator('#en-navn').blur();const n=sjå(/Mobilen til Mamma/.test(await q.innerText('.en-kort')),'ho kan gi mobilen eit eige namn');
 await tap(q,'[data-fane=hjem]','Nissehuset');const skjult=!await q.isVisible('#hj-verkt');await tap(q,'#ko-hjem [data-rediger]','Rediger');await tap(q,'[data-verkt=pynt]','Lys og snø');await tap(q,'.hj-ark .kj label:has([value=varm])','Varmkvite');await q.waitForTimeout(300);await mål(q,'hus-verktoy');const v=sjå(skjult&&await q.evaluate(()=>{const c=document.querySelector('.hj-stor canvas'),a=c.getBoundingClientRect();return c.dataset.lys==='varm'&&a.top>=0&&a.bottom<=innerHeight&&document.getElementById('hj-verkt').getBoundingClientRect().left>=a.right-1}),'verktøya kjem først når ho trykkjer Rediger, og huset er synleg medan ho vel lys');return p&&e&&n&&v},'Legg inn mobilnummer, gi mobilen namn og byt lys på huset');
await køyr(Pr('bestemor'),async({nett,tap,mål,sjå,r})=>{const q=await gjest(nett,'Bestemor');await tap(q,'#b-hm','Meny');await tap(q,'#b-konto','Min konto');await tap(q,'[data-fane=meg]','Min nisse');
 await tap(q,'#ko-avatarvalg [data-av=signe]','Sara');await q.waitForTimeout(300);await mål(q,'karaktersida');const s=sjå(/Sara/.test(await q.innerText('#nk-h'))&&await q.isVisible('#nk-velg'),'sida handlar om Sara, og «Vel» er synleg utan å rulle');sjå(r.sider.karaktersida.anim===0,'nissen står i ro når ho har bede om mindre rørsle');
 await tap(q,'#nk-zoom','Sjå stort');await mål(q,'bildevisar');const z=sjå(await q.isVisible('#ns-naer'),'biletet fyller skjermen, med knappar for å zoome');await tap(q,'#ns-x','Lukk');return s&&z},'Les om Sara og sjå biletet stort');
await køyr(Pr('soster'),async({nett,tap,mål,sjå})=>{const q=await gjest(nett,'Søster');await tap(q,'#b-hm','Meny');await tap(q,'#hm-univers','Nissefamilien og universet');await q.waitForTimeout(300);await mål(q,'universet');
 await tap(q,'#univers [data-kar=maya]','Ruth');const k=sjå(/Ruth/.test(await q.innerText('#nk-h'))&&/Rut/.test(await q.innerText('#nk-sted')),'ho finn forteljinga bak Ruth, med skriftstad');await mål(q,'ruth');await tap(q,'#nk-go','Til det Ruth passar på');const j=sjå(await q.evaluate(()=>document.body.dataset.v)==='jukeboks','og hamnar rett i jukeboksen');return k&&j},'Finn ut kven Ruth er, og gå til jukeboksen');

// Runde 21: sveip. Midtpunktet av eit element, men innanfor det synlege.
// Vent til sideovergangen (view transition) er ferdig: under overgangen treffer fingeren bare <html>.
const roleg=async p=>{await p.waitForTimeout(300);await p.waitForFunction(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.tagName!=='HTML',null,{timeout:5000}).catch(()=>{})};
// Midt i den synlige delen av elementet, over bunnmenyen eller kransen (kransen er en sveipefri sone).
const midt=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),k=document.getElementById('krans'),kt=k&&k.offsetParent?k.getBoundingClientRect().top:innerHeight;return[r.left+r.width/2,(Math.max(r.top,0)+Math.min(r.bottom,innerHeight-130,kt-8))/2]},s);
await køyr(Pr('tante'),async({app,sveip,mål,sjå})=>{const p=await app();await p.waitForTimeout(400);
 await sveip(p,10,420,300,420,'Dra menyen fram frå venstre kant');const m=await p.evaluate(()=>{const d=document.getElementById('hm');return d.open&&Math.abs(d.getBoundingClientRect().left)<1});await mål(p,'sveip-meny');sjå(m,'menyen kjem fram med tommelen frå venstre kant');
 await sveip(p,300,420,40,420,'Sveip menyen vekk');const u=await p.evaluate(()=>!document.getElementById('hm').open);sjå(u,'sveip mot venstre lukkar menyen');
 await p.evaluate(()=>go('handle'));await roleg(p);const[x,y]=await midt(p,'#shop>li');const namn=await p.evaluate(()=>(document.querySelector('#shop>li b')?.textContent||'').replace(/ ×.*$/,'').trim());await sveip(p,x-120,y,x+150,y,'Sveip første rad mot høgre');
 await p.waitForFunction(()=>/er kjøpt/.test(document.getElementById('toast').textContent),null,{timeout:2500}).catch(()=>{});
 const t=await p.evaluate(()=>document.getElementById('toast').textContent);await mål(p,'sveip-kjopt');const k=sjå(!!namn&&t.includes(namn+' er kjøpt')&&/Angre/.test(t),'raden blir «Kjøpt», og meldinga har Angre: «'+t+'»');
 return m&&u&&k},'Dra fram menyen og kryss av på handlelista med sveip');
await køyr(Pr('bestefar'),async({app,sveip,mål,sjå})=>{const p=await app();await p.waitForTimeout(400);
 await sveip(p,12,700,16,250,'Rull ned med tommelen langs kanten');const r=await p.evaluate(()=>!document.getElementById('hm').open&&scrollY>50);sjå(r,'rulling langs kanten opnar ikkje menyen ved eit uhell');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);await sveip(p,12,420,320,420,'Dra menyen fram frå venstre kant');const m=await p.evaluate(()=>{const d=document.getElementById('hm');return d.open&&Math.abs(d.getBoundingClientRect().left)<1});await mål(p,'sveip-meny');sjå(m,'med største skrift kjem menyen heilt fram');
 return r&&m},'Rull og dra fram menyen med største skrift');
await køyr(Pr('bestemor'),async({app,sveip,mål,sjå})=>{const p=await app();await p.evaluate(()=>go('samling'));await roleg(p);
 const k0=await p.evaluate(()=>document.querySelector('#kf [aria-pressed=true]')?.textContent);const[x,y]=await midt(p,'#album');await sveip(p,x+160,y,x-200,y,'Sveip lista mot venstre');
 const k1=await p.evaluate(()=>document.querySelector('#kf [aria-pressed=true]')?.textContent),ro=await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.target?.closest?.('#album')).length===0);await mål(p,'sveip-samling');
 const b=sjå(k0!==k1&&/Juletre/.test(k1||''),'sveip gir neste kategori: '+k0+' → '+k1),c=sjå(ro,'med rolig side glir ikkje lista, ho byter berre');
 return b&&c},'Bla mellom kategoriane i Samlinga med sveip');
await køyr(Pr('soster'),async({app,sveip,mål,sjå})=>{const p=await app();await p.evaluate(()=>go('jukeboks'));await roleg(p);
 const a=await p.evaluate(()=>document.getElementById('jk-tittel').textContent);const[x,y]=await midt(p,'.jk-na');await sveip(p,x+100,y,x-120,y,'Sveip spelaren mot venstre');
 await p.waitForFunction(a=>document.getElementById('jk-tittel').textContent!==a,a,{timeout:2500}).catch(()=>{});// tung last: gi byttet litt tid
 const c=await p.evaluate(()=>document.getElementById('jk-tittel').textContent);await mål(p,'sveip-jukeboks');const n=sjå(a!==c,'neste song med eitt sveip: '+a+' → '+c);
 return n},'Neste julesong med sveip');

await køyr(Pr('soster'),async({app,tap,mål,sjå})=>{const p=await app();await tap(p,'#nav [data-go=pakk]','Pakk ned');await tap(p,'#oldbox','Registrer det som ligger i en eske');
 const jpg=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1600;c.height=1200;const x=c.getContext('2d');x.fillStyle='#9a8f78';x.fillRect(0,0,1600,1200);x.fillStyle='#b01c22';x.beginPath();x.moveTo(320,300);x.lineTo(460,800);x.lineTo(180,800);x.fill();return c.toDataURL('image/jpeg',.9).split(',')[1]});
 await p.evaluate(a=>{window.ans=a},[{navn:'Rød nisse',kategori:'NISSE',rom:'Stue',antall:1,kjennetegn:'rød',ramme:[106,240,294,675],sikker:true,samme:null}]);
 await p.setInputFiles('#up1',{name:'rom.jpg',mimeType:'image/jpeg',buffer:Buffer.from(jpg,'base64')});await p.waitForSelector('.cand [data-pb]:not([hidden])',{state:'attached',timeout:12000}).catch(()=>{});
 await tap(p,'#see','Sjå over 1');await mål(p,'produktbilde');const k=await p.evaluate(()=>{const b=document.querySelector('.cand [data-pb]');return b?{t:b.textContent,p:b.getAttribute('aria-pressed')}:{}});const a=sjå(k.t==='Produktbilete'&&k.p==='true','ho ser produktbiletet på kortet, og knappen står på nynorsk');
 await tap(p,'.cand [data-pb]','Byt til eige bilete');const s=sjå(await p.evaluate(()=>document.querySelector('.cand [data-pb]').getAttribute('aria-pressed')==='false'),'eitt trykk byter til hennar eige bilete');
 return a&&s},'Sjå produktbiletet og byt til eige bilete');

fs.writeFileSync(UT+'resultat.json',JSON.stringify(R,null,1));
for(const r of R){console.log('\n'+r.navn+' – '+r.oppgåve+' ('+r.steg.length+' steg, '+r.tid+' s)');r.merknad.forEach(m=>console.log('  '+m));for(const[s,m]of Object.entries(r.sider))console.log('  ['+s+'] '+(m.rull?'RULLAR '+m.rull+' · ':'')+'små trykk: '+m.små+(m.små?' ('+m.småliste.slice(0,3).join(', ')+')':'')+' · minste skrift '+m.minSkrift+' px «'+m.minTekst+'»'+(m.minSkrift<r.skrift?' (UNDER '+r.skrift+')':'')+' · '+m.ord+' ord'+(r.ordGrense&&m.ord>r.ordGrense&&s==='heim'?' (OVER '+r.ordGrense+')':'')+(r.roleg&&m.anim?' · '+m.anim+' ANIMASJONAR':''));if(r.feil.length)console.log('  feil i konsollen: '+[...new Set(r.feil)].slice(0,3).join(' | '))}
await b.close();await N.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)});
