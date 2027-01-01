// Sveip i hele appen (js/sveip.js). Testen bruker ekte berøring gjennom Chromium (CDP), så rulling, retningslås og klikk oppfører seg som på en telefon.
(async()=>{const{b,mk,ok}=await require('./h.js')(),data0=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a),W=(p,ms)=>p.waitForTimeout(ms);
const data={...data0};for(const k of['items/i0','items/i3','items/i8'])data[k]={...data[k],photo:'asset0000000'+k.slice(-1)};
const mob={viewport:{width:390,height:844},hasTouch:true,isMobile:true};
// Én finger fra (x0,y0) til (x1,y1) i n steg med ms mellom hvert. hold: pause før slipp (gir lav fart). midt: kalles før slipp.
const sv=async(p,x0,y0,x1,y1,o={})=>{const{n=14,ms=16,hold=0,midt}=o,c=await p.context().newCDPSession(p),T=(type,pt)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
 // Flikk: ett punkt hvert 16. ms uten å vente på svar. Svaret kan ta 50–70 ms per punkt, og da blir et «raskt» sveip sakte.
 if(o.flikk){const k=[T('touchStart',{x:x0,y:y0})];for(let i=1;i<=n;i++){await new Promise(r=>setTimeout(r,16));k.push(T('touchMove',{x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n}))}
  k.push(T('touchEnd'));await Promise.all(k);await c.detach();await W(p,400);return}
 await T('touchStart',{x:x0,y:y0});for(let i=1;i<=n;i++){await T('touchMove',{x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n});await W(p,ms)}
 if(hold)await W(p,hold);const r=midt?await midt():undefined;await T('touchEnd');await c.detach();await W(p,400);return r};
const trykk=async(p,x,y)=>{const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();await W(p,400)};
const hm=p=>S(p,()=>document.getElementById('hm').open),lukkHm=p=>S(p,()=>document.getElementById('hm').close()),
 // Midten av elementet, men innenfor den synlige delen av skjermen.
 midtAv=(p,sel)=>S(p,s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,(Math.max(r.top,0)+Math.min(r.bottom,innerHeight-130))/2,r.width]},sel),
 toast=p=>S(p,()=>{const t=document.getElementById('toast');return t.hidden?'':t.firstChild.textContent+(t.lastChild.hidden?'':' [Angre]')});

let p=await mk(mob,{data,sprak:'nb',meny:'std'});await W(p,800);
// Innstillingen
await p.click('#b-hm');await W(p,250);await p.click('#hm-g-hjm summary');await W(p,200);
ok('Hjelpemidler har bryteren Sveip, og den er på',await S(p,()=>{const x=document.getElementById('hm-sveip');return x.checked&&x.closest('label').querySelector('.m-tx').firstChild.textContent==='Sveip'&&document.querySelector('#hm-g-hjm small').textContent.includes('Sveip')}));
await lukkHm(p);await W(p,200);

// 1. Venstre kant: menyen kommer fram og følger fingeren
{const f=await sv(p,8,420,110,424,{n:10,hold:250,midt:()=>S(p,()=>{const d=document.getElementById('hm');return[d.open,d.getBoundingClientRect().right]})});
 ok('dra fra venstre kant: menyen følger fingeren (høyre kant ved '+Math.round(f[1])+' px når fingeren er ved 110)',f[0]&&Math.abs(f[1]-110)<6);
 ok('slippes før halvveis og sakte: menyen går tilbake',!await hm(p))}
await sv(p,8,420,260,420,{n:14,hold:250});ok('dra langt fra venstre kant: menyen blir åpen',await hm(p));
ok('menyen står helt inne etter slipp',await S(p,()=>{const d=document.getElementById('hm');return Math.abs(d.getBoundingClientRect().left)<1&&!d.style.transform&&!d.classList.contains('sv-dra')}));
await sv(p,300,420,60,424,{n:12});ok('sveip mot venstre lukker menyen',!await hm(p));
await sv(p,10,500,110,500,{n:6,flikk:true});ok('et raskt kort sveip fra kanten åpner menyen (flikk under 40 %)',await hm(p));
await sv(p,250,300,150,300,{n:6,flikk:true});ok('et raskt kort sveip mot venstre lukker den (flikk under 35 %)',!await hm(p));
await sv(p,200,60,330,62,{n:10,hold:200});ok('sveip mot høyre langs topplinja åpner menyen',await hm(p));await lukkHm(p);await W(p,200);
await sv(p,200,420,380,420,{n:12});ok('sveip mot høyre midt på Hjem åpner ikke menyen',!await hm(p));
{await S(p,()=>scrollTo(0,0));await sv(p,12,650,14,250,{n:14});ok('loddrett fra kanten ruller siden i stedet for å åpne menyen',!await hm(p)&&await S(p,()=>scrollY>100))}
await S(p,()=>scrollTo(0,0));await W(p,200);
await trykk(p,...(await midtAv(p,'#b-hm')).slice(0,2));ok('et vanlig trykk på menyknappen virker fortsatt',await hm(p));await lukkHm(p);await W(p,200);

// 2. Handlelista
await S(p,()=>go('handle'));await W(p,900);
await S(p,()=>{document.getElementById('h-text').value='Batterier AA';document.getElementById('hf').requestSubmit()});await W(p,400);
const rader=()=>S(p,()=>[...document.querySelectorAll('#shop>li b')].map(b=>b.textContent).join(' | '));
const r0=await rader();ok('handlelista har to rader: '+r0,r0.includes('Glitterlenke')&&r0.includes('Batterier AA'));
{const[x,y,w]=await midtAv(p,'#shop>li:last-child');
 const m=await sv(p,x-60,y,x+10,y,{n:8,hold:200,midt:()=>S(p,()=>{const s=document.querySelector('.sv-spor');return s&&s.dataset.side+':'+s.textContent})});
 ok('raden følger fingeren og viser «Kjøpt» bak seg ('+m+')',/^v:✓ Kjøpt/.test(m||''));
 ok('kort sveip slippes: ingenting skjer og raden går på plass',await rader()===r0&&await S(p,()=>!document.querySelector('.sv-spor')&&!document.querySelector('#shop>li.sv-rad')&&[...document.querySelectorAll('#shop>li')].every(l=>!l.style.transform)));
 await sv(p,x-150,y,x+120,y,{n:12});const t=await toast(p);
 ok('sveip raden mot høyre: «Kjøpt» med Angre ('+t+')',t==='Batterier AA er kjøpt [Angre]'&&!(await rader()).includes('Batterier AA'))}
await S(p,()=>document.querySelector('#toast button:last-child')?.click());await W(p,400);ok('Angre tar raden tilbake',(await rader()).includes('Batterier AA'));
{const[x,y]=await midtAv(p,'#shop>li:first-child');await sv(p,x+120,y,x-150,y,{n:12});const t=await toast(p);
 ok('sveip mot venstre: «Ikke kjøp» ('+t+')',t==='Glitterlenke er tatt av handlelista [Angre]'&&!(await rader()).includes('Glitterlenke'))}
{const[x,y]=await midtAv(p,'#shop>li:first-child');const f=await S(p,()=>document.body.dataset.v);await sv(p,x-100,y,x+160,y,{n:12});
 ok('sveip som starter på en knapp trykker ikke knappen i tillegg',await S(p,()=>document.body.dataset.v)===f&&(await toast(p)).startsWith('Batterier AA er kjøpt'))}

// 3. Samlinga: neste og forrige kategori
await S(p,()=>go('samling'));await W(p,900);
const kat=()=>S(p,()=>document.querySelector('#kf [aria-pressed=true]')?.textContent);
{const k0=await kat(),[x,y]=await midtAv(p,'#album');await sv(p,x+120,y,x-140,y,{n:12});const k1=await kat();
 ok('sveip lista mot venstre: neste kategori ('+k0+' → '+k1+')',k0==='Alle'&&k1!==k0&&/Juletrepynt/.test(k1));
 await sv(p,x-120,y,x+140,y,{n:12});ok('sveip mot høyre: tilbake til Alle',await kat()==='Alle');
 await sv(p,x-120,y,x+140,y,{n:12});ok('ved første kategori skjer ingenting, og lista går på plass',await kat()==='Alle'&&await S(p,()=>!document.getElementById('album').style.transform))}
await S(p,()=>scrollTo(0,0));await W(p,200);
{const y=(await midtAv(p,'#kf'))[1];const s0=await S(p,()=>document.getElementById('kf').scrollLeft);await sv(p,330,y,80,y,{n:12});
 ok('kategoriraden ruller sidelengs som før, uten å bytte kategori',await kat()==='Alle'&&await S(p,s=>document.getElementById('kf').scrollLeft>s,s0))}

// 4. Stort bilde: blar og lukkes med sveip ned
await S(p,()=>document.querySelector('.view:not([hidden]) [data-zoom]').click());await W(p,400);
const sb=()=>S(p,()=>{const d=document.getElementById('storbilde');return d.open?d.dataset.id:''});
{const a=await sb();await sv(p,320,420,60,420,{n:12});const c=await sb();ok('stort bilde: sveip mot venstre viser neste bilde ('+a+' → '+c+')',a&&c&&c!==a);
 await sv(p,60,420,320,420,{n:12});ok('sveip mot høyre viser forrige',await sb()===a);
 await sv(p,195,300,197,600,{n:12});ok('sveip ned lukker bildet',!await sb()&&await S(p,()=>!document.getElementById('storbilde').style.transform))}

// 5. Jukeboksen og Juleverkstedet
await S(p,()=>go('jukeboks'));await W(p,900);
const sang=()=>S(p,()=>document.getElementById('jk-tittel').textContent);
{const a=await sang(),[x,y]=await midtAv(p,'.jk-na');await sv(p,x+110,y,x-140,y,{n:12});const c=await sang();ok('jukeboks: sveip spilleren mot venstre gir neste sang ('+a+' → '+c+')',c!==a);
 await sv(p,x-110,y,x+140,y,{n:12});ok('mot høyre gir forrige sang',await sang()===a)}
// Tommys velkomstboble kan ligge over spilleren (kransmenyen på liten mobil). Sveipet skal gå gjennom den.
{const a=await sang(),[x,y]=await midtAv(p,'.jk-na');
 const b=await S(p,([x,y])=>{const h=document.getElementById('tm-hei');document.getElementById('tommy').hidden=false;h.hidden=false;h.style.cssText='position:fixed;z-index:9999;width:160px;height:50px';const r0=h.getBoundingClientRect();h.style.transform=`translate(${x-40-r0.left}px,${y-25-r0.top}px)`;const r=h.getBoundingClientRect(),bx=r.left+r.width/2,by=r.top+r.height/2,u=document.elementsFromPoint(bx,by);return{bx,by,over:!!u[0]?.closest('#tm-hei')&&u.some(e=>e.closest('.jk-na'))}},[x,y]);
 await sv(p,b.bx+40,b.by,b.bx-160,b.by,{n:12});const c=await sang();
 ok('jukeboks: sveip over Tommys snakkeboble bytter sang ('+a+' → '+c+')',b.over&&c!==a);await S(p,()=>{const h=document.getElementById('tm-hei');h.hidden=true;h.removeAttribute('style')})}
await S(p,()=>go('verksted'));await W(p,900);
const lykt=()=>S(p,()=>[...document.querySelectorAll('#jv-velg [data-jv]')].findIndex(b=>b.getAttribute('aria-pressed')==='true'));
{await p.locator('#jv-bilde').scrollIntoViewIfNeeded();const[x,y]=await midtAv(p,'#jv-bilde');await sv(p,x+110,y,x-140,y,{n:12});ok('verksted: sveip bildet mot venstre gir neste lykt',await lykt()===1);
 {const[x,y]=await midtAv(p,'#jv-bilde');await sv(p,x-110,y,x+140,y,{n:12})}ok('mot høyre gir forrige',await lykt()===0)}

// 6. Hjelp lukkes med sveip ned
await S(p,()=>{go('hjem');scrollTo(0,0);document.getElementById('hjelp').showModal()});await W(p,300);
{const[x,y]=await midtAv(p,'#hjelp h2');await sv(p,x,y,x+4,y+300,{n:12});ok('hjelp: sveip ned lukker vinduet',!await S(p,()=>document.getElementById('hjelp').open))}

// 7. Slått av
await S(p,()=>JP.sett('sveip',false));await sv(p,8,420,260,420,{n:14,hold:200});ok('med Sveip av skjer ingenting',!await hm(p));
await S(p,()=>JP.sett('sveip',true));await p.close();

// 8. Stor tekst (150 %) og kransmenyen
p=await mk(mob,{data,sprak:'nn',meny:'krans'});await W(p,800);await S(p,()=>JP.sett('tekst',1.5));await W(p,300);
await sv(p,8,420,300,420,{n:14,hold:200});ok('stor tekst: dra fra kanten åpnar menyen, og han står heilt inne',await hm(p)&&await S(p,()=>Math.abs(document.getElementById('hm').getBoundingClientRect().left)<1));await lukkHm(p);await W(p,200);
{const[x,y]=await midtAv(p,'#krans .kr-hjul');const a=await S(p,()=>document.querySelector('#krans .kr-topp')?.textContent);await sv(p,x+60,y-60,x-60,y+40,{n:12});
 ok('kransmenyen vert ikkje teken av sveip: ingen meny',!await hm(p))}
await p.close();await b.close()})();
