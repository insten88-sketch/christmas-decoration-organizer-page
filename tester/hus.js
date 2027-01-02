// Hus-delen i Nissekontoen (bare nettversjonen): alle i huset, adresse fra posisjon, redigering og husmodellene.
// Kjør: npm run bygg && node tester/hus.js. Adressene er oppdiktede, og adressetjenesten er falsk (se nett.js).
(async()=>{const{DB,side,inne,lenke,ok,o,ny,close}=await require('./nett.js')();
const MOB={viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:'light'},STED={latitude:60.123456,longitude:10.654321,accuracy:20},JA={permissions:['geolocation'],geolocation:STED};
const registrer=async(opt,epost,navn)=>{const p=await side(opt);await p.click('[data-steg=ny]');await p.fill('#k-e',epost);await p.click('#k-ok');await p.waitForSelector('.kort:has-text("e-post")');await p.waitForTimeout(300);await lenke(p);await p.waitForSelector('#oppsett:visible');await p.fill('#o-kallenavn',navn);await p.click('#o-start');await inne(p);p.meg=DB.users[epost].id;p.hjem=DB.profiles.get(p.meg).aktivt_hjem;return p};
const konto=async(p,nytt)=>{if(nytt){await p.reload();await inne(p)}await p.click('#b-hm');await p.click('#b-konto');await p.click('[data-fane=hjem]');await p.waitForTimeout(350)};
const inn=(H,folk)=>folk.map(([navn,avatar])=>{const u=ny(null,true);DB.profiles.set(u.id,{user_id:u.id,navn,avatar,aktivt_hjem:H});DB.members.push({hjem_id:H,user_id:u.id,rolle:'medlem'});return u.id});
const rediger=async p=>{if(!await p.isVisible('#hj-verkt'))await p.click('[data-rediger]');if(!await p.isVisible('#kr-adresse'))await p.click('[data-verkt=navn]')};
const tekst=(p,s)=>p.innerText(s).catch(()=>''),vent=(p,f,a)=>p.waitForFunction(f,a,{timeout:5000}).then(()=>true,()=>false);
const sier=(p,boks,re)=>vent(p,([b,r])=>new RegExp(r).test(document.querySelector(b+' .adr-sv')?.textContent),[boks,re.source]);

// 1) Alle i huset
const p=await registrer({},'mamma@x.no','Mamma');DB.profiles.get(p.meg).avatar='ingrid~100';const H=DB.homes.get(p.hjem);H.navn='Tomtebo';H.adresse='Nissestien 12, 1234 Julebygd';
await konto(p,1);ok('ALENE: teksten ber deg sende koden når du er den eneste i huset',await p.locator('#ko-hjem .hf').count()===1&&/Bare deg her/.test(await tekst(p,'.hj-rad.na .hf-tekst')));
inn(p.hjem,[['Pappa','henrik~210'],['Bestemor','signe~203'],['Bestefar','olav'],['Onkel',null]]);await konto(p,1);
const folk=()=>p.$$eval('#ko-hjem .hj-rad.na .hf',l=>l.map(e=>({navn:e.querySelector('b').textContent,rolle:e.querySelector('small')?.textContent||'',bilde:e.querySelector('img')?.src.split('/').pop()||'',lastet:!e.querySelector('img')||e.querySelector('img').naturalWidth===252,lag:!!e.querySelector('[class*=nd-]'),tom:!!e.querySelector('.hf-tom'),merke:e.getAttribute('aria-label')})));
await vent(p,()=>[...document.querySelectorAll('#ko-hjem .hf img')].every(i=>i.complete&&i.naturalWidth));let f=await folk();
ok('ALLE I HUSET: alle fem står foran huset, eieren først, med navn og rolle',f.map(x=>x.navn).join()==='Mamma,Pappa,Bestemor,Bestefar,Onkel'&&f[0].rolle==='deg, eier'&&f.slice(1).every(x=>!x.rolle)&&/5 i huset/.test(await tekst(p,'.hj-rad.na .hf-tekst')));
ok('ALLE I HUSET: hver har sin egen frilagte nisse, og garderoben er med',f.every(x=>x.lastet)&&/03-mor-fri/.test(f[0].bilde)&&/04-far-fri/.test(f[1].bilde)&&/01-bestemor-fri/.test(f[2].bilde)&&f[0].lag&&f[1].lag&&f[2].lag&&!f[3].lag);
ok('ALLE I HUSET: den som ikke har valgt nisse er også med, som en silhuett',f[4].tom&&/har ikke valgt nisse/.test(f[4].merke));
await p.screenshot({path:o+'hus-alle.png'});
await p.click('#ko-hjem [data-hf="1"]');const bo=await p.evaluate(()=>{const b=document.querySelector('#ko-hjem .hf-boble'),r=b.getBoundingClientRect(),t=b.closest('.hj-tun').getBoundingClientRect(),h=document.querySelector('#ko-hjem [data-hf="1"]').getBoundingClientRect();return{t:b.textContent,syn:!b.hidden,inne:r.left>=t.left-1&&r.right<=t.right+1,over:r.bottom<=h.top+8,rorer:/nv-/.test(document.querySelector('#ko-hjem [data-hf="1"] .hf-fig').className)}});
ok('ALLE I HUSET: trykk på Pappa gir bevegelse og en boble rett over hodet hans',bo.syn&&/^Pappa: «.+»$/.test(bo.t)&&bo.inne&&bo.over&&bo.rorer);
await p.click('#ko-hjem [data-hf="4"]');ok('ALLE I HUSET: trykk på den uten nisse sier det',/Onkel har ikke valgt nisse/.test(await tekst(p,'#ko-hjem .hf-boble')));
await p.click('[data-fane=meg]');await p.click('#pf-gard label:has(input[name=gd-l][value="3"])').catch(()=>{});await p.waitForTimeout(200);const min=DB.profiles.get(p.meg).avatar;await p.click('[data-fane=hjem]');await p.waitForTimeout(200);
ok('ALLE I HUSET: ny luefarge i garderoben vises i huset med en gang',min!=='ingrid~100'&&await p.locator('#ko-hjem [data-hf="0"] .nk-lag > *').count()>1);

// 2) Adressen vises kort, og nummeret står på huset
ok('ADRESSE: bare gate og nummer vises, aldri postnummer og sted',await tekst(p,'.hj-rad.na .hj-adr')==='Nissestien 12'&&!/1234|Julebygd/.test(await p.evaluate(()=>document.getElementById('konto').textContent))&&await p.getAttribute('.hj-stor canvas','data-nr')==='12');
await p.click('[data-stor]');await p.waitForSelector('#husstor[open]');ok('STORT HUS: adressen og alle i huset er med der også',await tekst(p,'#hs-adr')==='Nissestien 12'&&await p.locator('#hs-folk .hf').count()===5);await p.screenshot({path:o+'hus-stort.png'});
await p.click('#hs-folk [data-hf="2"]');ok('STORT HUS: trykk på en nisse gir replikk',/^Bestemor: «/.test(await tekst(p,'#hs-folk .hf-boble')));await p.click('#hs-lukk');

// 3) Redigere
ok('REDIGER: verktøyene er skjult til eieren trykker Rediger',!await p.isVisible('#hj-verkt')&&!await p.isVisible('#hj-innst')&&!await p.isVisible('#ko-husvalg'));
await rediger(p);ok('REDIGER: skjemaet åpner seg i kortet med navn og adresse, uten at tastaturet spretter opp',await p.isVisible('.hj-rad.na #ko-rediger')&&await p.inputValue('#kr-navn')==='Tomtebo'&&await p.inputValue('#kr-adresse')==='Nissestien 12, 1234 Julebygd'&&await p.evaluate(()=>document.activeElement.id)==='ko-rediger');
for(const[skrev,viser,nr]of[['Nissestien 14','Nissestien 14','14'],['Kalle Nisses vei 7 b, 1234 Julebygd','Kalle Nisses vei 7 b','7B'],['Grautbakken 3 1234 Nedre Julebygd','Grautbakken 3','3'],['Tomtebo gård, Nissestien 9','Tomtebo gård, Nissestien 9','9'],['Øvre Nisseåsen','Øvre Nisseåsen',''],['<b>Nissestien</b> 5','<b>Nissestien</b> 5','5']]){
  await rediger(p);await p.fill('#kr-navn','Tomtebo 2');await p.fill('#kr-adresse',skrev);await p.click('#kr-lagre');await p.waitForSelector('#ko-rediger',{state:'hidden'});
  ok(`REDIGER: «${skrev}» lagres og vises som «${viser}»`,H.adresse===skrev&&H.navn==='Tomtebo 2'&&await tekst(p,'.hj-rad.na .hj-adr')===viser&&await p.getAttribute('.hj-stor canvas','data-nr')===nr)}
ok('REDIGER: det kommer en synlig beskjed om at huset er lagret',/Huset er lagret/.test(await tekst(p,'#ko-feil'))&&await p.evaluate(()=>{const r=document.getElementById('ko-feil').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
await rediger(p);await p.fill('#kr-navn','   ');await p.click('#kr-lagre');ok('REDIGER: et hus må ha et navn',/Gi huset et navn/.test(await tekst(p,'#ko-feil'))&&H.navn==='Tomtebo 2');
await p.click('#kr-avbryt');ok('REDIGER: Avbryt lukker skjemaet uten å lagre',!await p.isVisible('#ko-rediger')&&H.navn==='Tomtebo 2');
await rediger(p);await p.fill('#kr-navn','Tomtebo');await p.fill('#kr-adresse','');await p.click('#kr-lagre');await p.waitForSelector('#ko-rediger',{state:'hidden'});ok('REDIGER: adressen kan fjernes, og da er det ikke noe skilt på huset',H.adresse===null&&await p.locator('.hj-rad.na .hj-adr').count()===0&&await p.getAttribute('.hj-stor canvas','data-nr')==='');
await rediger(p);await p.click('[data-verkt=hus]');ok('REDIGER: bare ett ark er åpent om gangen',!await p.isVisible('#ko-rediger')&&await p.isVisible('.hj-rad.na #ko-husvalg'));

// 3b) Verktøylinja står til høyre for huset, og huset er synlig mens du velger
for(const[w,h]of[[360,780],[412,915],[800,1280],[1280,800]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>{document.getElementById('ko-hoyre').scrollTop=0});
  for(const v of['hus','pynt','navn']){if(await p.getAttribute(`[data-verkt=${v}]`,'aria-expanded')!=='true')await p.click(`[data-verkt=${v}]`);await p.evaluate(()=>{const e=document.getElementById('ko-hoyre');e.scrollTop+=260});await p.waitForTimeout(120);
  const m=await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),c=r('.hj-rad.na .hj-stor canvas'),t=r('#hj-verkt'),k=r('#ko-hoyre');return{hoyre:t.left>=c.right-1,synlig:c.top>=k.top-2&&c.bottom<=k.bottom+2,inne:t.right<=k.right,bred:c.width,rull:document.getElementById('ko-hoyre').scrollWidth-document.getElementById('ko-hoyre').clientWidth}});
  ok(`VERKTØYLINJE ${w} px, ${v}: til høyre for huset, og huset er synlig også når du ruller (${Math.round(m.bred)} px)`,m.hoyre&&m.synlig&&m.inne&&m.rull<=0&&m.bred>=150)}}
await p.setViewportSize({width:1280,height:800});await p.click('[data-rediger]');ok('REDIGER: Ferdig skjuler verktøyene igjen',!await p.isVisible('#hj-verkt')&&/Rediger/.test(await tekst(p,'[data-rediger]')));

// 4) Posisjon uten tillatelse: nettleseren spør først når du trykker
await rediger(p);await p.waitForTimeout(300);ok('POSISJON: appen leter ikke av seg selv uten tillatelse',DB.kv.sok.length===0&&await tekst(p,'#kr-adr .adr-sv')==='');
await p.click('#kr-adr .adr-finn');ok('POSISJON: nei til posisjon gir en forklaring, og du kan skrive selv',await sier(p,'#kr-adr',/får ikke bruke posisjonen din/)&&DB.kv.sok.length===0&&await p.isEnabled('#kr-adresse')&&await p.isEnabled('#kr-adr .adr-finn'));
await p.click('#kr-avbryt');

// 5) Flere hjem: de andre husene viser hvem som er der, og folk blandes ikke
await p.click('#ko-legg');ok('NYTT HUS: adressehjelpen er med når du lager et hus',await p.isVisible('#kn-adr .adr-finn'));await p.fill('#kn-navn','Hytta');await p.fill('#kn-adresse','Grautbakken 3');await Promise.all([p.waitForNavigation(),p.click('#kn-lag')]);await inne(p);
const hytta=[...DB.homes.values()].find(h=>h.navn==='Hytta');ok('NYTT HUS: adressen lagres på huset',hytta.adresse==='Grautbakken 3');inn(hytta.id,[['Tante','maya~001']]);await konto(p,1);
ok('FLERE HUS: hvert hus viser sine egne folk',await p.$$eval('.hj-rad.na .hf b',l=>l.map(x=>x.textContent).join())==='Mamma,Tante'&&/5 i huset/.test(await tekst(p,'.hj-rad:not(.na) .hf-sma'))&&await p.locator('.hj-rad:not(.na) .hf-sma .nisse-fig').count()===5&&/Aktivt/.test(await tekst(p,'.hj-rad.na')));await p.screenshot({path:o+'hus-flere.png'});
DB.utenFolk=true;await konto(p,1);ok('FEIL: kan ikke listen over folk hentes, sier appen det, og resten virker',/Fikk ikke hentet hvem som er i huset/.test(await tekst(p,'.hj-rad.na'))&&await p.isVisible('[data-rediger]')&&/Kode:/.test(await tekst(p,'.hj-rad.na')));DB.utenFolk=false;await p.c.close();

// 6) Posisjon med tillatelse, på mobil
const q=await registrer({...MOB,...JA},'pappa@x.no','Pappa');const Q=DB.homes.get(q.hjem);Q.navn='Nissebu';Q.adresse=null;await konto(q,1);
await rediger(q);ok('POSISJON: er tillatelsen gitt og feltet tomt, finner appen adressen av seg selv',await sier(q,'#kr-adr',/Fant Nissestien 12/)&&await q.inputValue('#kr-adresse')==='Nissestien 12');
ok('POSISJON: naboene kan velges, nærmest først, og eiendom uten gateadresse er utelatt',await q.$$eval('#kr-adr [data-adr]',l=>l.map(x=>x.dataset.adr+(x.getAttribute('aria-pressed')==='true'?'*':'')).join())==='Nissestien 12*,Nissestien 14,Nissestien 10B,Grautbakken 3');
const s=DB.kv.sok[0];ok('POSISJON: bare punkt og avstand sendes til Kartverket',DB.kv.sok.length===1&&s.lat==='60.12346'&&s.lon==='10.65432'&&s.radius==='60'&&Object.keys(s).sort().join()==='lat,lon,radius,treffPerSide,utkoordsys');await q.screenshot({path:o+'hus-adresse.png'});
await q.click('#kr-adr [data-adr="Nissestien 14"]');ok('POSISJON: feil hus rettes med ett trykk',await q.inputValue('#kr-adresse')==='Nissestien 14'&&await q.getAttribute('#kr-adr [data-adr="Nissestien 14"]','aria-pressed')==='true');
await q.click('#kr-lagre');await q.waitForSelector('#ko-rediger',{state:'hidden'});ok('POSISJON: adressen lagres, men aldri selve posisjonen',Q.adresse==='Nissestien 14'&&!/60\.12|10\.65/.test(JSON.stringify([[...DB.homes.values()],[...DB.profiles.values()],await q.evaluate(()=>[{...localStorage},{...sessionStorage}])])));
await rediger(q);await q.waitForTimeout(500);ok('POSISJON: en adresse du alt har, blir stående urørt',DB.kv.sok.length===1&&await q.inputValue('#kr-adresse')==='Nissestien 14');
const proev=async(sted,kv,re)=>{Object.assign(DB.kv,{adr:DB.kv.adr0,feil:false},kv);await q.c.setGeolocation({...STED,...sted});await q.fill('#kr-adresse','');await q.click('#kr-adr .adr-finn');return sier(q,'#kr-adr',re)};DB.kv.adr0=DB.kv.adr;
ok('POSISJON: er den upresis, må du velge selv',await proev({latitude:60.2,accuracy:400},{},/litt upresis. Hvilken adresse er riktig/)&&await q.inputValue('#kr-adresse')===''&&await q.locator('#kr-adr [data-adr]').count()===4);
DB.kv.sok=[];ok('POSISJON: ingen gateadresse i nærheten gir beskjed etter ett utvidet søk',await proev({latitude:60.3},{adr:[['Matrikkel',0,'',12,'Matrikkeladresse']]},/Fant ingen gateadresse/)&&DB.kv.sok.length===2&&+DB.kv.sok[1].radius>=500);
ok('POSISJON: uten kontakt med Kartverket kan du prøve igjen eller skrive selv',await proev({latitude:60.4},{feil:true},/Fikk ikke kontakt med Kartverket/)&&await q.getAttribute('#kr-adr .adr-finn','aria-busy')===null);
ok('POSISJON: etterpå virker det igjen',await proev({latitude:60.5},{},/Fant Nissestien 12/));await q.click('#kr-avbryt');
Q.adresse='Nissestien 12, 1234 Julebygd';await konto(q,1);await q.click('#ko-legg');ok('NYTT HUS: er du fortsatt hjemme, foreslår ikke appen hjemmeadressen på det nye huset',await sier(q,'#kn-adr',/Du er ved Nissebu nå/)&&await q.inputValue('#kn-adresse')==='');

// 7) Medlem som ikke eier huset, nynorsk, små skjermer og tilgjengelighet
inn(q.hjem,[['Tante Kristoffersen','maya'],['Bror','leo'],['Søster','ingrid']]);
const gj=async(opt)=>{const g=await side(opt);await g.click('#k-gjest');await g.waitForSelector('#oppsett:visible');await g.fill('#o-kallenavn','Onkel');await g.click('#o-start');await inne(g);await g.click('#b-hm');await g.click('#b-konto');await g.click('[data-fane=hjem]');await g.click('#ko-legg');await g.fill('#kn-kode',DB.homes.get(q.hjem).kode);await Promise.all([g.waitForNavigation(),g.click('#kn-bli')]);await inne(g);await konto(g);return g};
const g=await gj({...MOB,viewport:{width:320,height:640},sprak:'nn'});ok('MEDLEM: ser alle i huset, men kan ikke redigere det',await g.locator('.hj-rad.na .hf').count()===5&&await g.locator('[data-rediger]').count()===0);
ok('NYNORSK: tekstene i huset er på nynorsk',/eigar/.test(await tekst(g,'.hj-rad.na [data-hf="0"]'))&&/^Onkel, deg, har ikkje valt nisse$/.test(await g.getAttribute('.hj-rad.na [data-hf="4"]','aria-label')));
const maal=x=>x.evaluate(()=>{const d=document.getElementById('konto'),b=d.getBoundingClientRect(),s=[...d.querySelectorAll('.hj-rad.na :is(b,small,p,button,.hf-tekst)')].filter(e=>e.offsetParent&&!e.closest('.kode'));return{bred:d.scrollWidth<=d.clientWidth+1,skrift:Math.min(...s.filter(e=>e.textContent.trim()).map(e=>parseFloat(getComputedStyle(e).fontSize))),trykk:Math.min(...s.filter(e=>e.tagName==='BUTTON').map(e=>Math.min(e.offsetHeight,e.offsetWidth))),delt:[...d.querySelectorAll('.hf b')].filter(e=>{const r=document.createRange(),t=e.firstChild;return t.data.split(' ').some((o,i,l)=>{const a=l.slice(0,i).join(' ').length+(i?1:0);r.setStart(t,a);r.setEnd(t,a+o.length);return new Set([...r.getClientRects()].map(c=>Math.round(c.top))).size>1})}).map(e=>e.textContent)}});
for(const[navn,side2]of[['320 px',g],['390 px',q]]){if(side2===q)await konto(q,1);const m=await maal(side2);ok(`SKJERM ${navn}: ingenting stikker ut, navnene er hele, skriften er minst 13 px og knappene minst 38 px`,m.bred&&!m.delt.length&&m.skrift>=13&&m.trykk>=38)||console.log('    ',m);await side2.screenshot({path:o+`hus-${parseInt(navn)}.png`});
  const skeiv=await side2.evaluate(async()=>{const ut=[];for(const b of document.querySelectorAll('.hj-rad.na [data-hf]')){b.click();await new Promise(f=>setTimeout(f,350));const bo=b.closest('.hj-tun').querySelector('.hf-boble'),h=b.getBoundingClientRect(),feil=Math.round(bo.getBoundingClientRect().left+parseFloat(getComputedStyle(bo,'::after').left)-h.left-h.width/2);if(Math.abs(feil)>3)ut.push(b.querySelector('b').textContent+' '+feil+' px')}return ut});
  ok(`SKJERM ${navn}: pila på snakkeboblen peker på den som snakker, også ytterst i rekka`+(skeiv.length?' – feil: '+skeiv.join(', '):''),!skeiv.length)}
await g.c.close();

// 8) Husmodellene: alle seks tegnes, med gjennomsiktig bakgrunn og skilt ved døra
const M=await q.evaluate(()=>HUS3D.liste.map(({id})=>{const tegn=(nr,k)=>{const c=document.createElement('canvas');c.width=480;c.height=360;HUS3D.tegn(c,id,-.6+k*Math.PI/6,0,{nr});return c.getContext('2d').getImageData(0,0,480,360).data},forskjell=(a,b)=>{let u=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+2]!==b[i+2])u++;return u};let n=1e9,kant=0,ulik=0;for(let k=0;k<12;k++){const a=tegn('',k),u=forskjell(a,tegn('12',k));let m=0;for(let i=0;i<480*360;i++){const x=i%480,y=i/480|0;if(a[i*4+3]>20){m++;if(x<2||x>477||y<2||y>357)kant++}}n=Math.min(n,m);ulik=Math.max(ulik,u)}return{id,n,kant,ulik}}));
ok('HUSENE: alle seks er tegnet hele veien rundt, og ingen er kuttet i kanten',M.length===6&&M.every(m=>m.n>25000&&m.kant===0))||console.log(M);ok('HUSENE: husnummeret kommer fram på alle seks når huset snur seg',M.every(m=>m.ulik>100))||console.log(M);
const fart=await q.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=480;return HUS3D.liste.map(({id})=>{HUS3D.tegn(c,id,0,0,{});const t=performance.now();for(let i=0;i<12;i++){HUS3D.tegn(c,id,i*.5,i,{nr:'12'});c.getContext('2d').getImageData(0,0,1,1)}return(performance.now()-t)/12})});ok('HUSENE: hvert bilde tegnes raskt nok til jevn bevegelse',Math.max(...fart)<33)||console.log(fart);
await q.c.close();await close()})().catch(e=>{console.log('FEIL',e.message.slice(0,900));process.exit(1)});
