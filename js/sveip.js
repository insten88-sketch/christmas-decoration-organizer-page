// Sveip i hele appen, med fingeren (ikke mus). Alt kan fortsatt gjøres med knappene, og sveip slås av under Hjelpemidler.
// Sonene, i den rekkefølgen de prøves:
// 1. Åpen hovedmeny: sveip mot venstre lukker den. Menyen følger fingeren.
// 2. Stort bilde: sveip til sidene gir neste eller forrige bilde, sveip ned lukker. Hjelp, nedteller og ordbok: sveip ned lukker når de er rullet helt opp.
// 3. Venstre kant (de ytterste 44 px) og topplinja: dra mot høyre, så kommer hovedmenyen fram og følger fingeren.
// 4. Siden du er på:
//    Handlelista: en rad mot høyre = «Kjøpt», mot venstre = «Ikke kjøp» eller «Fjern». Meldinga har «Angre».
//    Samlinga: lista mot venstre = neste kategori, mot høyre = forrige.
//    Jukeboksen: spilleren mot venstre = neste sang, mot høyre = forrige.
//    Juleverkstedet: bildet av lykta mot venstre = neste lykt, mot høyre = forrige.
// Felt, glidebrytere, kransmenyen, kameraet, 3D-modellen og lister som ruller sidelengs får være i fred.
// Retningen låses etter de første pikslene: går fingeren mest opp eller ned, ruller siden som vanlig.
(()=>{
const R=document.documentElement,KANT=44,LUKK=['hjelp','nedt','ord'],
 FRED='input,textarea,select,[contenteditable],#krans,#lens,canvas,.jk-zm,#jk-modell,#jk-utsnitt,[data-nosveip]',
 paa=()=>window.JP?.inn?.sveip!==false&&!document.body.classList.contains('ute'),
 zf=()=>parseFloat(R.style.zoom)||1,
 stille=()=>typeof calm==='function'&&calm(),
 hakk=()=>{try{navigator.vibrate?.(8)}catch{}},
 $s=id=>document.getElementById(id),
 rydd=el=>{el.style.transition=el.style.transform=el.style.opacity=''},
 // Flytter et element med en kort, myk overgang (eller straks med Rolig side) og kaller ferdig etterpå.
 glid=(el,til,ms,ferdig,op)=>{let f=false;const e=()=>{if(f)return;f=true;el.removeEventListener('transitionend',e);ferdig?.()};
  if(stille()){el.style.transition='none';el.style.transform=til;if(op!=null)el.style.opacity=op;return e()}
  el.style.transition=`transform ${ms}ms cubic-bezier(.2,.8,.3,1),opacity ${ms}ms`;el.style.transform=til;if(op!=null)el.style.opacity=op;el.addEventListener('transitionend',e);setTimeout(e,ms+80)},
 // Nytt innhold glir inn fra den siden man sveipet mot.
 inn=(el,fra)=>{if(stille())return rydd(el);el.style.transition='none';el.style.transform=`translateX(${fra/zf()}px)`;el.style.opacity='0';void el.offsetWidth;glid(el,'translateX(0)',220,()=>rydd(el),'1')},
 rullerX=(el,stopp)=>{for(;el&&el!==document.body;el=el.parentElement){if(el.scrollWidth>el.clientWidth+2){const o=getComputedStyle(el).overflowX;if(o==='auto'||o==='scroll')return true}if(el===stopp)break}return false},
 rullerY=(el,stopp)=>{for(;el;el=el.parentElement){if(el.scrollTop>0)return true;if(el===stopp)break}return false},
 nok=(d,v,min)=>Math.abs(d)>min||Math.abs(v)>.45&&Math.abs(d)>24&&Math.sign(v)===Math.sign(d);

// Hovedmenyen trekkes inn fra venstre (ret 1) eller skyves ut igjen (ret -1). Fra kanten står menyens kant under fingeren.
// Inngangsanimasjonen holdes av til menyen lukkes, ellers ville den startet på nytt når fingeren slipper.
function meny(ret,x0=0){const d=$s('hm'),fra=ret>0&&x0<=KANT?x0:0;let W=300;
 const sett=p=>{d.style.transition='none';d.style.transform=`translateX(${((p-1)*100).toFixed(2)}%)`;d.style.setProperty('--sv-p',p.toFixed(3))},
  slutt=()=>{d.classList.remove('sv-dra');rydd(d);d.style.removeProperty('--sv-p')},
  apen=()=>glid(d,'translateX(0)',200,()=>{d.style.animation='none';d.addEventListener('close',()=>d.style.animation='',{once:true});slutt()}),
  lukk=()=>glid(d,'translateX(-100%)',180,()=>{d.close();slutt()});
 return{akse:'x',ret,
  start(){d.classList.add('sv-dra');if(!d.open)visHm();W=d.getBoundingClientRect().width||300;sett(ret>0?0:1)},
  dra(dx){sett(ret>0?Math.max(0,Math.min(1,(dx+fra)/W)):Math.max(0,Math.min(1,1+dx/W)))},
  slipp(dx,v){(ret>0?nok(dx+fra,v,W*.4)&&dx>0:!nok(dx,v,W*.35)||dx>0)?apen():lukk()},
  avbryt(){ret>0?lukk():apen()}}}

// En rad i handlelista. Sporet bak raden viser hva som skjer når du slipper.
function rad(li){const pos=li.querySelector('button.go'),neg=li.querySelector('[data-skip],[data-unshop]');let W=300,spor,klar=0;
 const bort=()=>{spor?.remove();li.classList.remove('sv-rad');li.style.background='';rydd(li)};
 return{akse:'x',
  start(){W=li.getBoundingClientRect().width||300;let b=li.parentElement,c='';while(b&&(!(c=getComputedStyle(b).backgroundColor)||c==='transparent'||c==='rgba(0, 0, 0, 0)'))b=b.parentElement;
   li.style.background=b?c:'var(--bg)';li.classList.add('sv-rad');spor=document.createElement('div');spor.className='sv-spor';spor.setAttribute('aria-hidden','true');
   spor.innerHTML='<span class="sv-v"></span><span class="sv-h"></span>';spor.firstChild.textContent='✓ '+(pos?.textContent||'');spor.lastChild.textContent=(neg?.textContent||'')+' ✕';
   spor.style.top=li.offsetTop+'px';spor.style.height=li.offsetHeight+'px';li.before(spor)},
  dra(dx){const b=dx>0?pos:neg,x=b?dx:dx*.2;li.style.transition='none';li.style.transform=`translateX(${(x/zf()).toFixed(1)}px)`;spor.dataset.side=dx>0?'v':'h';
   const k=b&&Math.abs(dx)>W*.35?1:0;if(k!==klar){klar=k;spor.classList.toggle('klar',!!k);if(k)hakk()}},
  slipp(dx,v){const b=dx>0?pos:neg;if(b&&(klar||nok(dx,v,W*.35)))glid(li,`translateX(${(Math.sign(dx)*W/zf()).toFixed(1)}px)`,150,()=>{b.click();if(li.isConnected)bort();else spor.remove()});else this.avbryt()},
  avbryt(){glid(li,'translateX(0)',180,bort)}}}

// Bytter til neste eller forrige knapp i en rekke (kategorier, sanger, lykter). flytt er elementet som følger fingeren.
function bla(flytt,maal,trykk){let W=300;
 return{akse:'x',
  start(){W=flytt.getBoundingClientRect().width||300},
  dra(dx){const m=maal(dx);flytt.style.transition='none';flytt.style.transform=`translateX(${((m?dx*.45:dx*.12)/zf()).toFixed(1)}px)`;flytt.style.opacity=m?String(1-Math.min(.45,Math.abs(dx)/W)):''},
  slipp(dx,v){const m=maal(dx);if(m&&nok(dx,v,Math.max(56,W*.22))){hakk();trykk(m);inn(flytt,-Math.sign(dx)*48)}else this.avbryt()},
  avbryt(){glid(flytt,'translateX(0)',180,()=>rydd(flytt),'')}}}
const rekke=(sel,naa)=>dx=>{const k=[...document.querySelectorAll(sel)].filter(b=>!b.disabled),i=k.findIndex(naa),j=i+(dx<0?1:-1);return i>=0&&j>=0&&j<k.length?k[j]:null};

// Stort bilde: til sidene blar mellom bildene på siden, ned lukker.
function bilde(){const SB=$s('storbilde'),img=$s('sb-img');let ak='x';
 const ider=()=>[...new Set([...document.querySelectorAll('.view:not([hidden]) [data-zoom]')].map(b=>b.dataset.zoom))],
  maal=dx=>{const l=ider(),i=l.indexOf(SB.dataset.id),j=i+(dx<0?1:-1);return i>=0&&j>=0&&j<l.length?l[j]:null},
  x=bla(img,maal,id=>storBilde(id));
 return{akse:'xy',
  start(a){ak=a;if(a==='x')x.start()},
  dra(d){if(ak==='x')return x.dra(d);SB.style.transition='none';SB.style.transform=`translateY(${(Math.max(0,d)/zf()).toFixed(1)}px)`;SB.style.opacity=String(1-Math.min(.6,d/500))},
  slipp(d,v){if(ak==='x')return x.slipp(d,v);nok(d,v,110)&&d>0?glid(SB,`translateY(${(innerHeight/zf()).toFixed(0)}px)`,180,()=>{SB.close();rydd(SB)},'0'):this.avbryt()},
  avbryt(){if(ak==='x')return x.avbryt();glid(SB,'translateY(0)',180,()=>rydd(SB),'1')}}}

// Hjelp, nedteller og ordbok: sveip ned lukker når vinduet er rullet helt opp.
function ned(d,t){
 return{akse:'y',kanY:()=>!rullerY(t,d),start(){},
  dra(dy){d.style.transition='none';d.style.transform=`translateY(${(Math.max(0,dy)/zf()).toFixed(1)}px)`;d.style.opacity=String(1-Math.min(.6,dy/500))},
  slipp(dy,v){nok(dy,v,110)&&dy>0?glid(d,`translateY(${(innerHeight/zf()).toFixed(0)}px)`,180,()=>{d.close();rydd(d)},'0'):this.avbryt()},
  avbryt(){glid(d,'translateY(0)',180,()=>rydd(d),'1')}}}

// Finner sonen der fingeren landet.
function sone(m,x){
 if($s('hm')?.open)return meny(-1);
 const apne=[...document.querySelectorAll('dialog[open]')];
 if($s('storbilde')?.open)return m.closest('.sb-x')?null:bilde();
 if(apne.length)return apne.length===1&&LUKK.includes(apne[0].id)?ned(apne[0],m):null;
 if(x<=KANT||m.closest('#bar'))return meny(1,x);
 const v=document.body.dataset.v;let a;
 if(v==='handle'&&(a=m.closest('#shop>li'))&&a.querySelector('button.go'))return rullerX(m,a)?null:rad(a);
 if(v==='samling'&&(a=m.closest('#album')))return rullerX(m,a)?null:bla(a,rekke('#kf [data-kf]',b=>b.getAttribute('aria-pressed')==='true'),b=>{b.click();document.querySelector('#kf [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center',behavior:stille()?'auto':'smooth'})});
 if(v==='jukeboks'&&(a=m.closest('.jk-spiller')))return rullerX(m,a)?null:bla(a.querySelector('.jk-na')||a,dx=>{const b=$s(dx<0?'jk-neste':'jk-forr');return b&&!b.disabled?b:null},b=>b.click());
 if(v==='verksted'&&(a=m.closest('#jv-bilde')))return bla(a,rekke('#jv-velg [data-jv]',b=>b.getAttribute('aria-pressed')==='true'),b=>{const y=scrollY;b.click();scrollTo({top:y,behavior:'instant'})});// knappen ruller til overskriften, men her ser du allerede på lykta
 return null}

let s=null,svelg=-1e9;// tidspunktet for siste sveip (ikke 0, ellers ville trykk de første 0,45 s etter oppstart blitt slukt)
const slipp=e=>{if(!s)return;const q=s;s=null;if(!q.akse)return;svelg=performance.now();
 if(e.type==='touchcancel')return q.z.avbryt();
 // Farten regnes over de siste 100 ms, men alltid over minst to målepunkter.
 const t=e.changedTouches[0],n=performance.now(),L=q.sp.length,i=q.sp.findIndex(([tt])=>n-tt<100),p=q.sp[Math.max(0,Math.min(i<0?L-1:i,L-2))],dt=Math.max(16,n-p[0]),
  d=q.akse==='x'?t.clientX-q.x:t.clientY-q.y,v=(q.akse==='x'?t.clientX-p[1]:t.clientY-p[2])/dt;
 q.z.slipp(d,v)};
document.addEventListener('touchstart',e=>{
 if(s){if(s.akse)s.z.avbryt();s=null}
 if(e.touches.length!==1||!paa())return;
 const t=e.touches[0];let m=e.target instanceof Element?e.target:e.target?.parentElement;
 // Tommys snakkeboble kan ligge over spilleren eller en liste: sveip gjennom den til det som ligger under.
 if(m?.closest('#tm-hei'))m=document.elementsFromPoint(t.clientX,t.clientY).find(el=>!el.closest('#tommy'))||m;
 if(!m||m.closest(FRED))return;
 const z=sone(m,t.clientX);if(z)s={z,x:t.clientX,y:t.clientY,akse:null,sp:[[performance.now(),t.clientX,t.clientY]]}},{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(!s)return;
 if(e.touches.length!==1){if(s.akse)s.z.avbryt();s=null;return}
 const t=e.touches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;s.sp.push([performance.now(),t.clientX,t.clientY]);if(s.sp.length>8)s.sp.shift();
 if(!s.akse){if(Math.hypot(dx,dy)<4)return;
  const H=Math.abs(dx)>Math.abs(dy)*1.2,V=Math.abs(dy)>Math.abs(dx)*1.2,a=s.z.akse;let ak=null;
  if(H&&a.includes('x')&&(!s.z.ret||Math.sign(dx)===s.z.ret))ak='x';
  else if(V&&a.includes('y')&&dy>0&&(!s.z.kanY||s.z.kanY()))ak='y';
  if(!ak||!e.cancelable){s=null;return}
  s.akse=ak;s.z.start(ak)}
 e.preventDefault();s.z.dra(s.akse==='x'?dx:dy)},{passive:false,capture:true});
document.addEventListener('touchend',slipp,{capture:true});document.addEventListener('touchcancel',slipp,{capture:true});
// Et sveip skal ikke også bli et trykk på knappen der fingeren startet.
document.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-svelg<450){e.preventDefault();e.stopPropagation()}},true);
})();
