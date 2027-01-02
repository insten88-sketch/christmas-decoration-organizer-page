// Produktbilde fra linsa: utklipp eller ramme, riktig utsnitt når linsa svarer i piksler, bytte og sletting
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a);
const p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true},{data});await p.waitForTimeout(1200);
// Et rom på 1600×1200 med en rød nisse til venstre og en blå kule til høyre
const scene=()=>{const c=document.createElement('canvas');c.width=1600;c.height=1200;const x=c.getContext('2d');x.fillStyle='#9a8f78';x.fillRect(0,0,1600,1200);for(let i=0;i<1600;i+=20){x.fillStyle=i%40?'#948a74':'#a0957e';x.fillRect(i,0,10,1200)}
 x.fillStyle='#b01c22';x.beginPath();x.moveTo(320,300);x.lineTo(460,800);x.lineTo(180,800);x.fill();x.fillStyle='#1c3fae';x.beginPath();x.arc(1300,500,130,0,7);x.fill();return c};
const kode=`(${scene})()`;
const r=await S(p,k=>{const c=eval(k),px=(q,x,y)=>[...q.getContext('2d').getImageData(x,y,1,1).data],u=produktBilde(c,[106,240,294,675],'Rød nisse'),d=produktBilde(c,[106,240,294,675],'Juleduk'),e=produktBilde(c,[0,0,1000,1000],'Nisse');
 return{u:u.utklipp,d:d.utklipp,e:e.utklipp,w:u.c.width,h:u.c.height,midt:px(u.c,360,420),hj:px(u.c,90,120),ned:px(u.c,360,700)}},kode);
ok('tingen klippes ut og står midt i et kvadratisk produktbilde',r.u&&r.w===720&&r.h===720&&r.midt[0]>130&&r.midt[1]<80);
ok('bakgrunnen er lys, og rommet bak er borte',r.hj[0]>230&&r.hj[1]>220&&r.ned[0]>200);
ok('duker får ramme i stedet for utklipp',r.d===false);ok('det som er kuttet av bildekanten, får ramme',r.e===false);
await p.click('#nav [data-go=pakk]');await p.waitForTimeout(400);await p.click('#oldbox');await p.waitForTimeout(400);
const png=Buffer.from(await S(p,k=>eval(k).toDataURL('image/jpeg',.9).split(',')[1],kode),'base64'),fil={name:'rom.jpg',mimeType:'image/jpeg',buffer:png};
const T=(navn,ramme)=>({navn,kategori:'NISSE',rom:'Stue',antall:1,kjennetegn:'',ramme,sikker:true,samme:null});
// Linsa svarer i piksler: størrelsen den får er 1238×929 (høyst 1,15 millioner piksler)
const str=[1238,929];await S(p,()=>{window.TB=[];const o=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(...a){TB.push([this.width,this.height]);return o.apply(this,a)}});
const P=(x0,y0,x1,y1)=>[x0/1600*str[0],y0/1200*str[1],x1/1600*str[0],y1/1200*str[1]].map(Math.round);
await S(p,a=>{window.ans=a},[T('Rød nisse',P(170,290,470,810)),T('Blå kule',P(1165,365,1435,635))]);
await p.setInputFiles('#up1',fil);await p.waitForFunction(()=>document.querySelectorAll('.cand [data-pb]:not([hidden])').length===2,null,{timeout:9000}).catch(()=>{});
const sendt=await S(p,()=>TB[0]);ok('bildet sendes uten at det må krympes etterpå',sendt[0]===str[0]&&Math.abs(sendt[1]-str[1])<=1);
const farge=await S(p,()=>Promise.all([...document.querySelectorAll('.cand .cr img')].map(async i=>{await i.decode();const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');x.drawImage(i,0,0,72,72);return[[36,40],[4,8]].map(([a,b])=>[...x.getImageData(a,b,1,1).data])})));
ok('svar i piksler regnes om, så produktbildene viser riktig ting',farge.length===2&&farge[0][0][0]>130&&farge[0][0][2]<80&&farge[1][0][2]>130&&farge[1][0][0]<80&&farge.every(f=>f[1][0]>225));
ok('begge kortene får et produktbilde, og det er valgt',await p.locator('.cand [data-pb][aria-pressed=true]').count()===2);
ok('linsa får beskjed om å svare med 0 til 1000, ikke piksler',/ikke piksler/.test(await S(p,()=>window.LP)));
await p.click('#film .vis');await p.waitForTimeout(300);const kn=p.locator('.cand').nth(1).locator('[data-pb]'),im=()=>S(p,()=>document.querySelectorAll('.cand .cr img')[1].src);
const a=await im();await kn.click();const f=await im();ok('Produktbilde-knappen bytter til eget bilde',a!==f&&await kn.getAttribute('aria-pressed')==='false');
ok('knappen er stor nok å treffe og holder seg innenfor kortet',await kn.evaluate(e=>{const r=e.getBoundingClientRect(),k=e.closest('.cand').getBoundingClientRect();return r.height>=44&&r.left>=k.left&&r.right<=k.right&&e.scrollWidth<=e.clientWidth+1}));
await p.click('#lagre');await p.waitForFunction(()=>Object.values(S).filter(v=>['Rød nisse','Blå kule'].includes(v.name)&&v.photo).length===2,null,{timeout:9000}).catch(()=>{});
const l=await S(p,()=>['Rød nisse','Blå kule'].map(n=>Object.entries(S).map(([k,v])=>({k,...v})).find(v=>v.name===n)));
ok('nissen lagres med produktbilde og eget bilde, kula bare med eget bilde',!!(l[0]?.pb&&l[0].pbv&&l[0].photo&&l[0].pb!==l[0].photo)&&!!l[1]?.photo&&!l[1].pb);
await S(p,()=>go('samling'));await p.waitForTimeout(500);
const vf=()=>S(p,async id=>{const i=new Image;i.src=document.querySelector(`#album [data-edit="${id}"] img`).src;await i.decode();const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');x.drawImage(i,0,0,72,72);return x.getImageData(4,8,1,1).data[0]},l[0].k.split('/')[1]);
ok('samlingen viser produktbildet',await vf()>225);await p.click(`#album [data-edit="${l[0].k.split('/')[1]}"]`);await p.waitForTimeout(400);
ok('når tingen åpnes, kan man bytte til bildet',await p.innerText('#i-pb')==='Vis bildet'&&/klippet ut av ditt eget bilde/.test(await p.innerText('#i-bft'))&&!await p.isVisible('#i-bf'));
await p.click('#i-pb');await p.waitForTimeout(300);ok('eget bilde vises, og produktbildet er tatt vare på',await p.innerText('#i-pb')==='Vis produktbildet'&&await S(p,k=>S[k].pb&&!S[k].pbv,l[0].k));
const n0=await S(p,()=>Object.keys(A).length);await p.waitForTimeout(7300);ok('ingen bilder slettes av byttet',await S(p,()=>Object.keys(A).length)===n0);
await p.click('#i-nop');await p.waitForTimeout(7500);ok('Ta bort bildet sletter også produktbildet',await S(p,([k,pb])=>!S[k].pb&&!S[k].photo&&!(pb in A),[l[0].k,l[0].pb]));
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,400));process.exit(1)});
