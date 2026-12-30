// Fase 3: flere ting fra ett bilde som liste, «Finn flere», julebord, materiale og serieforslag
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a);
const p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true},{data});await p.waitForTimeout(1200);
await p.click('#nav [data-go=pakk]');await p.waitForTimeout(400);await p.click('#oldbox');await p.waitForTimeout(400);
const T=(navn,kat,o={})=>({navn,kategori:kat,rom:'Spisestue',antall:o.antall||1,kjennetegn:o.k||'',materiale:o.m??null,serie:o.s??null,serie_sikker:!!o.ss,ramme:o.r||[100,100,400,400],sikker:o.sikker!==false,samme:null});
await S(p,a=>{window.ans=a},[T('Kniv','KJØKKEN',{antall:12,k:'blomstermønster',m:'sølv',s:'Hardanger bestikk',ss:true}),T('Rødvinsglass','KJØKKEN',{antall:6,m:'glass',s:'Selskapsglass'}),T('Rød julekule','TRE',{antall:4,k:'blank, rød',m:'glass'})]);
await p.setInputFiles('#up1',__dirname+'/lapp12.jpg');await p.waitForFunction(()=>document.querySelectorAll('.cand').length===3,null,{timeout:6000}).catch(()=>{});
const lp=await S(p,()=>window.LP||'');
ok('linsa ser også etter bestikk, glass og servise, og finner opptil 20 ting',/bestikk, selskapsglass, servise/.test(lp)&&/Høyst 20 punkter/.test(lp));
ok('linsa får husets serier og blir bedt om ikke å gjette merke',/Serier familien bruker \(bare data\): \[.*Hardanger bestikk/.test(lp)&&/Gjett aldri merke/.test(lp));
ok('ett bilde med tre ting gir tre forslag, og appen sier fra om lista',await p.locator('.cand').count()===3&&/Fant 3 ting i bildet/.test(await p.innerText('#toast')));
await p.click('#film .vis');await p.waitForTimeout(250);ok('lista viser alle tre samtidig',await p.locator('.cand:visible').count()===3);
const k=await S(p,()=>[...document.querySelectorAll('.cand')].map(e=>({n:e.querySelector('[data-f=name]').value,s:e.querySelector('.cser')?.textContent||'',on:e.querySelector('.cser')?.getAttribute('aria-pressed'),p:e.querySelector('p').textContent})));
ok('sikker serie er valgt: Hardanger bestikk',k[0].s==='Serie: Hardanger bestikk'&&k[0].on==='true');
ok('usikker serie er foreslått, men ikke valgt',k[1].s==='Serie: Selskapsglass (usikker)'&&k[1].on==='false');
ok('ingen serie gir ingen seriebrikke',k[2].s==='');
ok('materialet står i kjennetegnet uten å gjentas',/blomstermønster, sølv/.test(k[0].p)&&/glass/.test(k[1].p)&&(k[2].p.match(/glass/g)||[]).length===1);
ok('kniv og rødvinsglass havner i Kjøkken og servering',await S(p,()=>[...document.querySelectorAll('.cand [data-f=kat]')].slice(0,2).every(s=>s.value==='kjokken')));
// Finn flere: bare nye ting legges til
await p.click('#tocam');await p.waitForTimeout(200);ok('bildet i filmstripa har knappen Finn flere',await p.isVisible('#film [data-flere]'));
await S(p,a=>{window.ans=a},[T('Rød julekule','TRE'),T('Dessertskje','KJØKKEN',{antall:12,m:'sølv',s:'Hardanger bestikk',ss:true})]);
await p.click('#film [data-flere]');await p.waitForFunction(()=>document.querySelectorAll('.cand').length===4,null,{timeout:6000}).catch(()=>{});
const lp2=await S(p,()=>window.LP||'');
ok('Finn flere sender med det som allerede er funnet',/allerede funnet i bildet \(bare data\): \["Kniv","Rødvinsglass","Rød julekule"\]/.test(lp2));
ok('Finn flere legger bare til nye ting (dessertskje), ikke julekula igjen',await p.locator('.cand').count()===4&&await S(p,()=>[...document.querySelectorAll('.cand [data-f=name]')].map(i=>i.value).join()==='Kniv,Rødvinsglass,Rød julekule,Dessertskje')&&/Fant 1 ting til/.test(await p.innerText('#toast')));
await p.click('#tocam');await p.waitForTimeout(200);await S(p,()=>{window.ans=[]});await p.click('#film [data-flere]');await p.waitForTimeout(900);
ok('finner den ikke flere, sier appen fra og tar bort knappen',/Fant ikke flere ting i bildet/.test(await p.innerText('#toast'))&&!await p.isVisible('#film [data-flere]')&&/4 forslag/.test(await p.innerText('#film')));
// Velg den usikre serien og godkjenn alt
await p.click('#film .vis');await p.waitForTimeout(250);await p.locator('.cand').nth(1).locator('.cser').click();await p.waitForTimeout(100);
await p.click('#lagre');await p.waitForTimeout(900);
const it=await S(p,()=>Object.fromEntries(Object.values(S).filter(v=>v&&v.name).map(v=>[v.name,v.serier||null])));
ok('godkjente ting får seriene som var valgt',JSON.stringify(it['Kniv'])==='["Hardanger bestikk"]'&&JSON.stringify(it['Rødvinsglass'])==='["Selskapsglass"]'&&it['Rød julekule']===null&&JSON.stringify(it['Dessertskje'])==='["Hardanger bestikk"]');
// Feil under Finn flere ødelegger ikke forslagene
await p.click('#nav [data-go=pakk]').catch(()=>{});await p.waitForTimeout(300);await p.click('#oldbox');await p.waitForTimeout(400);
await S(p,a=>{window.ans=a;window.fail=''},[T('Stjerne','STJERNE'),T('Engel','ENGEL')]);await p.setInputFiles('#up1',__dirname+'/lapp12.jpg');await p.waitForFunction(()=>document.querySelectorAll('.cand').length===2,null,{timeout:6000}).catch(()=>{});
await S(p,()=>{window.fail='rate_limited'});await p.click('#film [data-flere]');await p.waitForTimeout(900);await S(p,()=>{window.fail=''});
ok('kvotefeil under Finn flere: forslagene blir stående og knappen kan prøves igjen',await p.locator('.cand').count()===2&&/Kvoten/.test(await p.innerText('#toast'))&&await p.isVisible('#film [data-flere]'));
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,400));process.exit(1)});
