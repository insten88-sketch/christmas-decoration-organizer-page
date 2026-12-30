// Fase 2: bildeforbedring når bilder lagres, original tatt vare på, bytte mellom før og etter
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a);
const p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true},{data});await p.waitForTimeout(1500);
// Et mørkt bilde med blåstikk: grå bakgrunn, et hvitt kort og en rød julekule
const lag=()=>{const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d');x.fillStyle='rgb(70,76,98)';x.fillRect(0,0,400,400);x.fillStyle='rgb(150,156,182)';x.fillRect(30,30,140,90);
 x.fillStyle='rgb(120,18,26)';x.beginPath();x.arc(250,250,90,0,7);x.fill();for(let i=0;i<400;i+=8){x.fillStyle=i%16?'rgb(60,64,84)':'rgb(84,90,112)';x.fillRect(i,330,4,60)}return c};
const r=await S(p,l=>{const c=eval(l)(),f=bildeFiks(c),g=(cv,x,y)=>[...cv.getContext('2d').getImageData(x,y,1,1).data].slice(0,3),lum=cv=>{const d=cv.getContext('2d').getImageData(0,0,400,400).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*.299+d[i+1]*.587+d[i+2]*.114;return s/(d.length/4)};
 const kortF=g(c,100,75),kortE=g(f.c,100,75),kuleE=g(f.c,250,250);return{endret:f.endret,hva:f.hva,l0:lum(c),l1:lum(f.c),blå0:kortF[2]-kortF[0],blå1:kortE[2]-kortE[0],kule:kuleE}},`(${lag})`);
ok('et mørkt bilde med blåstikk blir lysere',r.endret&&r.l1>r.l0*1.15);
ok('det hvite kortet blir mer nøytralt (mindre blått)',r.blå1<r.blå0*.8);
ok('den røde julekula er fortsatt tydelig rød',r.kule[0]>r.kule[1]+60&&r.kule[0]>r.kule[2]+50);
ok('appen sier hva som er justert',r.hva.includes('lyset')&&r.hva.includes('fargene'));
const n=await S(p,()=>{const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,300,0);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,300,300);const f=bildeFiks(c);return f.endret});
ok('et bilde som allerede er bra, lar appen være',n===false);
// Lagre et mørkt bilde fra Samlingen
await S(p,()=>go('samling'));await p.waitForTimeout(400);await p.click('#album [data-edit]');await p.waitForTimeout(400);
const png=await S(p,l=>eval(l)().toDataURL('image/png').split(',')[1],`(${lag})`);const fil={name:'mork.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
await p.setInputFiles('#i-file',fil);await p.waitForFunction(()=>Object.values(S).some(v=>v.alt&&v.bf),null,{timeout:8000}).catch(()=>{});await p.waitForTimeout(300);
const i1=await S(p,()=>Object.values(S).find(v=>v.alt));
ok('bildet lagres forbedret, og originalen lagres ved siden av',!!i1&&i1.bf===true&&i1.photo!==i1.alt&&Array.isArray(i1.bfh)&&await S(p,()=>Object.keys(A).length===2));
ok('skjemaet sier hva som er justert, og at originalen er tatt vare på',await S(p,()=>!document.getElementById('i-bft').hidden&&/er justert\. Originalen er tatt vare på\./.test(document.getElementById('i-bft').textContent)&&document.getElementById('i-bf').textContent==='Vis originalen'));
await p.click('#i-bf');await p.waitForTimeout(300);
const i2b=await S(p,()=>Object.values(S).find(v=>v.alt));
ok('Vis originalen bytter bildet uten å slette noe',i2b.photo===i1.alt&&i2b.alt===i1.photo&&i2b.bf===false&&await S(p,()=>Object.keys(A).length===2)&&await S(p,()=>document.getElementById('i-bf').textContent==='Vis forbedret'));
await p.click('#i-bf');await p.waitForTimeout(300);ok('og tilbake til det forbedrede',await S(p,()=>Object.values(S).some(v=>v.alt&&v.bf===true)));
await p.waitForTimeout(7500);ok('begge versjonene er fortsatt lagret etter at angrefristen er ute',await S(p,()=>Object.keys(A).length===2));
await p.click('#i-nop');await p.waitForTimeout(7800);ok('Ta bort bildet fjerner begge versjonene',await S(p,()=>!Object.values(S).some(v=>v.alt||v.bf)&&Object.keys(A).length===0));
// Et bilde lagret før bildeforbedringen kom: knappen Forbedre bildet
await S(p,()=>{window._bf=bildeFiks;window.bildeFiks=c=>({c,endret:false,hva:[]})});await p.setInputFiles('#i-file',fil);await p.waitForTimeout(1200);await S(p,()=>{window.bildeFiks=window._bf});
ok('eldre bilder får knappen Forbedre bildet',await S(p,()=>document.getElementById('i-bf').textContent==='Forbedre bildet'&&!document.getElementById('i-bf').hidden&&!Object.values(S).some(v=>v.alt)));
await p.click('#i-bf');await p.waitForFunction(()=>Object.values(S).some(v=>v.alt&&v.bf),null,{timeout:8000}).catch(()=>{});
ok('og etterpå er bildet forbedret med originalen tatt vare på',await S(p,()=>Object.values(S).some(v=>v.alt&&v.bf)&&document.getElementById('i-bf').textContent==='Vis originalen'));
// Stor tekst (zoom 1,5): skjemaet må ha toppen og bunnen innenfor skjermen, ellers når man ikke bildeknappene
await S(p,()=>JP.sett('tekst',1.5));await p.waitForTimeout(300);
ok('med stor tekst er hele skjemaet innenfor skjermen, også bildeknappene',await S(p,()=>{const Z=parseFloat(getComputedStyle(document.documentElement).zoom)||1,r=document.getElementById('dlg').getBoundingClientRect(),k=document.getElementById('i-bf').getBoundingClientRect();return Z===1.5&&r.top>=0&&r.bottom<=innerHeight+1&&k.top>=0}));
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,400));process.exit(1)});
