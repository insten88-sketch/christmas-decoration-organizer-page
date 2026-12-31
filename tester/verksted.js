// Juleverkstedet, fase 1: menyen, tre snølykter, avkryssing som huskes, prøveklokka og byggeboksidene
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a);
const p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true},{data});await p.waitForTimeout(1500);
await p.click('#b-hm');await p.click('#hm-verksted summary');await p.click('#hm [data-go=verksted]');await p.waitForTimeout(500);
ok('menyen: «Snølykter» under «Juleverksted» åpner juleverkstedet',await S(p,()=>document.body.dataset.v==='verksted'&&location.hash==='#verksted'));
ok('advarselen om 12 V, små kuler og at lyktene ikke er prøvebygd står øverst',await S(p,()=>{const t=document.querySelector('.jv-varsel').textContent;return /12 V/.test(t)&&/kulene unna barn og dyr/.test(t)&&/ikke prøvebygd/.test(t)&&/KI-illustrasjoner/.test(t)}));
ok('tre snølykter å velge mellom',await S(p,()=>[...document.querySelectorAll('#jv-velg b')].map(e=>e.textContent).join('|')==='Julenatt|Lyktehuset i Sandviken|Betlehemsportalen'));
ok('Julenatt har 11 steg og mål i cm',await S(p,()=>document.querySelectorAll('#jv-steg li').length===11&&/19 cm/.test(document.getElementById('jv-mal').textContent)&&document.getElementById('jv-teller').textContent==='0 av 11 steg ferdige'));
ok('kortene får plass på mobil uten vannrett rulling',await S(p,()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#jv-velg button')].every(b=>{const r=b.getBoundingClientRect(),i=b.querySelector('img').getBoundingClientRect();return i.right<=r.right+1})));
await p.click('[data-jv="2"]');await p.waitForTimeout(300);
ok('Betlehemsportalen har 12 steg med egne steg for buen',await S(p,()=>document.querySelectorAll('#jv-steg li').length===12&&/Skjær ut buen/.test(document.getElementById('jv-steg').textContent)));
await p.check('[data-jvi="0"]');await p.waitForTimeout(200);
ok('avkrysset steg teller, og neste steg åpnes',await S(p,()=>document.getElementById('jv-teller').textContent==='1 av 12 steg ferdige'&&!document.querySelectorAll('#jv-steg details')[0].open&&document.querySelectorAll('#jv-steg details')[1].open&&/1 av 12/.test(document.querySelector('[data-jv="2"] small').textContent)));
await p.reload();await p.waitForTimeout(1800);
ok('etter ny start: samme lykt og samme fremdrift',await S(p,()=>document.body.dataset.v==='verksted'&&document.getElementById('jv-navn').textContent==='Betlehemsportalen'&&document.querySelector('[data-jvi="0"]').checked&&document.getElementById('jv-teller').textContent==='1 av 12 steg ferdige'));
await S(p,()=>{document.querySelectorAll('#jv-steg details')[4].open=true});await p.click('#jv-start');await p.waitForTimeout(2200);
ok('prøveklokka teller ned fra 05:00, og kan nullstilles',await S(p,()=>/^04:5[6-9]$/.test(document.getElementById('jv-tid').textContent)&&document.getElementById('jv-start').textContent==='Pause'));
await p.click('#jv-null');ok('nullstill setter klokka tilbake til 05:00',await S(p,()=>document.getElementById('jv-tid').textContent==='05:00'&&document.getElementById('jv-start').textContent==='Start prøve'));
await p.click('#jv-steg li:nth-child(5) [data-jvbok]');await p.waitForTimeout(300);
ok('tegningen fra byggeboken åpnes stor',await S(p,()=>document.getElementById('storbilde').open&&/bok-16\.webp$/.test(document.getElementById('sb-img').src)&&/Fem minutters prøve/.test(document.getElementById('sb-h').textContent)));
await p.keyboard.press('Escape');
ok('alle bildene i juleverkstedet lastes',await S(p,async()=>{const im=[...document.querySelectorAll('section[data-v="verksted"] img')];im.forEach(i=>i.loading='eager');await Promise.all(im.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));return im.length>10&&im.every(i=>i.naturalWidth>0)}));
await p.click('#tommy');await p.waitForTimeout(300);ok('Tommy har eget tips for juleverkstedet',await S(p,()=>/snølyktene/.test(document.getElementById('tm-txt').textContent)));
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,400));process.exit(1)})
