// Felles handleliste (K12): én vei inn, antall i stedet for doble linjer, filter først når lista har flere kategorier
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a);
const gammel={...data,'shop/s1':{text:'Batterier'},'shop/s2':{text:'Tusj og teip'}},NB=Object.entries(data).filter(([k,i])=>k.startsWith('items/')&&(i.broken||i.lost||i.fix)&&!i.skip).length;
const p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true},{data:gammel});await p.waitForTimeout(900);
await S(p,()=>go('handle'));await p.waitForTimeout(300);
const rader=()=>S(p,()=>[...document.querySelectorAll('#shop li b')].map(e=>e.textContent));
const r0=await rader();
ok('gamle punkter vises som før, uten filter',r0.includes('Batterier')&&r0.includes('Tusj og teip')&&await S(p,()=>document.getElementById('hfilt').hidden&&document.getElementById('hfilt').innerHTML===''));
ok('gamle punkter lagres ikke om',await S(p,()=>JSON.stringify(S['shop/s1'])==='{"text":"Batterier"}'));
await p.fill('#h-text','batterier ');await p.click('#hf button');await p.waitForTimeout(300);
ok('samme vare en gang til gir antall, ikke ny linje',(await rader()).filter(t=>/^Batterier/.test(t)).join()==='Batterier × 2'&&await S(p,()=>Object.keys(S).filter(k=>k.startsWith('shop/')).length===2&&S['shop/s1'].qty===2));
ok('Tommy og varselet sier det nye antallet',await S(p,()=>document.getElementById('toast').firstChild.textContent==='Batterier × 2 på handlelista'));
await S(p,()=>document.getElementById('toast').lastChild.click());await p.waitForTimeout(200);
ok('angre setter antallet tilbake',await S(p,()=>JSON.stringify(S['shop/s1'])==='{"text":"Batterier"}')&&(await rader()).includes('Batterier'));
// Et punkt fra en annen modul
const id=await S(p,()=>LISTE.legg({tekst:'Sirup',kat:'mat',kilde:'K35',mengde:2,ref:'pepperkaker'}));await p.waitForTimeout(300);
ok('LISTE.legg lagrer kategori, kilde, antall og ref',await S(p,id=>JSON.stringify(S['shop/'+id])==='{"text":"Sirup","kat":"mat","kilde":"K35","qty":2,"ref":"pepperkaker"}',id));
ok('punktet viser antall og hvilken modul det kom fra',await S(p,()=>[...document.querySelectorAll('#shop li')].some(l=>l.querySelector('b').textContent==='Sirup × 2'&&l.querySelector('small')?.textContent==='Fra Julebakst')));
ok('nå vises filteret: Alt, Pynt og Mat',await S(p,()=>{const f=document.getElementById('hfilt');return!f.hidden&&[...f.querySelectorAll('button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join()==='Alt*,Pynt,Mat'}));
await p.click('#hfilt [data-lf=mat]');await p.waitForTimeout(150);
ok('Mat viser bare matvarene',(await rader()).join()==='Sirup × 2'&&await S(p,()=>document.querySelector('#hfilt [data-lf=mat]').getAttribute('aria-pressed')==='true'));
await S(p,()=>{window.kopi='';navigator.clipboard.writeText=async t=>{window.kopi=t}});await p.click('#hcopy');await p.waitForTimeout(150);
ok('kopiert liste følger filteret',await S(p,()=>window.kopi==='Handleliste til jul\n- Sirup × 2'));
await p.click('#hfilt [data-lf=pynt]');await p.waitForTimeout(150);
ok('Pynt viser pynten og det som er ødelagt eller borte, ikke maten',NB>0&&await S(p,nb=>{const t=[...document.querySelectorAll('#shop li b')].map(e=>e.textContent);return t.includes('Batterier')&&!t.includes('Sirup × 2')&&t.length===nb+2},NB));
await p.click('#hfilt [data-lf=alt]');await p.waitForTimeout(150);
await S(p,()=>LISTE.legg({tekst:'Batterier',kat:'mat'}));await p.waitForTimeout(200);
ok('samme navn i en annen kategori blir egen linje',(await rader()).filter(t=>t==='Batterier').length===2);
ok('hurtigknappen for batterier skjules fortsatt fordi de står på pyntelista',await S(p,()=>![...document.querySelectorAll('#hpre button')].some(b=>/Batterier/.test(b.textContent))));
ok('tom tekst gir ingen linje, og ukjent kategori blir pynt',await S(p,async()=>{const n=Object.keys(S).length,a=LISTE.legg({tekst:'   '}),i=LISTE.legg({tekst:'Lyslenke',kat:'tull'});await new Promise(r=>setTimeout(r,150));return a===null&&Object.keys(S).length===n+1&&JSON.stringify(S['shop/'+i])==='{"text":"Lyslenke"}'}));
ok('kategoriene er pynt, mat, verksted og annet',await S(p,()=>LISTE.kategorier.join()==='pynt,mat,verksted,annet'));
// Fjern det som ikke er pynt, så forsvinner filteret
await p.click('#hfilt [data-lf=mat]');await p.waitForTimeout(150);
for(let i=0;i<2;i++){await p.locator('#shop [data-unshop]').first().click();await p.waitForTimeout(250)}
ok('når bare pynt er igjen, forsvinner filteret og hele lista vises',await S(p,nb=>document.getElementById('hfilt').hidden&&document.querySelectorAll('#shop li').length===nb+3,NB));
await p.context().close();
// Nynorsk
const q=await mk({viewport:{width:390,height:844}},{data:gammel,sprak:'nn'});await q.waitForTimeout(900);
await S(q,()=>{go('handle');LISTE.legg({tekst:'Lim',kat:'verksted',kilde:'K44'})});await q.waitForTimeout(400);
ok('på nynorsk heter det Verkstad og Frå',await S(q,()=>/Verkstad/.test(document.getElementById('hfilt').textContent)&&[...document.querySelectorAll('#shop small')].some(s=>/^Frå Juleverkstad vidare$/.test(s.textContent))));
await S(q,()=>JP.sett('sprak','nb'));await q.waitForTimeout(300);
ok('bytte til bokmål gir Fra og bokmålsnavnet',await S(q,()=>[...document.querySelectorAll('#shop small')].some(s=>s.textContent==='Fra Juleverksted videre')&&/Verksted/.test(document.getElementById('hfilt').textContent)));
await S(q,()=>JP.sett('sprak','nn'));await q.waitForTimeout(300);
await q.screenshot({path:__dirname+'/ut/lista-nn.png'});
await b.close()})();
