{ // Julehus i 3D for «Hjemmet»: lavpolygon-modeller tegnet på canvas 2D, uten bibliotek og uten bakgrunn.
// En modell er en liste med ting (hus, trapp, tre, snømann …). Hver ting har et fotavtrykk [x0,z0,x1,z1] på bakken, og rekkefølgen
// regnes ut fra hvilken side kameraet står på. Delene i en ting ligger nederst først. Hver flate kan ha dekor (vinduer, dør, krans).
const RGB={},rgb=h=>RGB[h]??=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(c,k)=>`rgb(${c.map(v=>Math.round(kl(v*k,0,255))).join()})`,bland=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()})`;
const sno=k=>bland([168,193,224],[246,250,254],kl(.3+.84*k)); // snø: blå i skyggen, nesten hvit i lyset, så taket synes også på hvit bakgrunn
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],kryss=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const prikk=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),midt=P=>P.reduce((s,p)=>s.map((v,i)=>v+p[i]),[0,0,0]).map(v=>v/P.length);
const tf=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)}; // faste «tilfeldige» tall, så snø og istapper ligger likt i hvert bilde
const PAL={varm:['#ffd98a','#ffe9b8','#ffd27a','#fff3c4'],raud:['#ff6a5e','#8ccfb0','#ff847b','#5fbf8f']};
const LF=['#ff847b','#f0bf6d','#8ccfb0','#fff3c4'],HV='#fbfaf6';
// ---- Deler. Flate: {p:[punkter], f:farge eller 'sno', d:[dekor], ramme:[nede venstre, nede høyre, oppe venstre], A:mønehøyde}
const del=(pts,flater)=>({pts,flater});
// Boks med flater i rekkefølge: foran(z+), høyre(x+), bak(z-), venstre(x-), topp
function boks(x0,y0,z0,x1,y1,z1,f,d={}){
  const P=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]];
  return del(P,[[0,1,2,3,'f'],[1,4,7,2,'h'],[4,5,6,7,'b'],[5,0,3,6,'v'],[3,2,7,6,'t']].map(([a,b,c,e,k])=>({p:[a,b,c,e],f:typeof f==='string'?f:(f[k]||f.s),d:d[k]})));
}
// Kjeglestubb med n sider (r1=0 gir en spiss)
function stubb(x,z,y0,r0,y1,r1,n,f,d){
  const ring=(y,r)=>[...Array(n).keys()].map(i=>[x+Math.cos(i/n*6.2832)*r,y,z+Math.sin(i/n*6.2832)*r]),P=r1?[...ring(y0,r0),...ring(y1,r1)]:[...ring(y0,r0),[x,y1,z]];
  const F=[...Array(n).keys()].map(i=>({p:r1?[i,(i+1)%n,n+(i+1)%n,n+i]:[i,(i+1)%n,n],f:f[i%f.length],d}));if(r1)F.push({p:[...Array(n).keys()].map(i=>n+i),f:f[0]});
  return del(P,F);
}
// Huskropp med saltak: møne langs x. Gavlene (venstre/høyre) er femkanter.
function kropp(w,d,h,rh,f,dek={},x=0,z=0){
  const a=w/2,b=d/2,A=(h+rh)/h,P=[[x-a,0,z+b],[x+a,0,z+b],[x+a,h,z+b],[x-a,h,z+b],[x+a,0,z-b],[x-a,0,z-b],[x-a,h,z-b],[x+a,h,z-b],[x-a,h+rh,z],[x+a,h+rh,z]];
  return del(P,[{p:[0,1,2,3],f,d:dek.f},{p:[1,4,7,9,2],f,d:dek.h,ramme:[1,4,2],A},{p:[4,5,6,7],f,d:dek.b},{p:[5,0,3,8,6],f,d:dek.v,ramme:[5,0,6],A}]);
}
// Takflate som tykk plate med snø på toppen. side=1 foran, -1 bak. Snøen henger over kanten, med istapper og lyslenke under.
function tak(w,d,h,rh,side,{ov=.5,tykk=.24,sn=.34,farge='#3a3533',x=0,z=0,lys=1,tapp=1,gavl=0}={}){
  const a=w/2+ov,run=d/2+ov,k=rh/(d/2),y0=h-ov*k,ze=z+side*run,n=nrm([0,run,side*(rh+ov*k)]),L=(p,t)=>p.map((v,i)=>v+n[i]*t);
  const q=[[x-a,y0,ze],[x+a,y0,ze],[x+a,h+rh,z],[x-a,h+rh,z]],u=q.map(p=>L(p,tykk)),s=u.map(p=>L(p,sn)),o=side>0?[0,1,2,3]:[1,0,3,2];
  const plate=(A,B,f,top,kant)=>{const[i,j,l,m]=o;return del([...A,...B],[{p:[i+4,j+4,l+4,m+4],f,d:top},{p:[i,j,j+4,i+4],f,d:kant},{p:[1,2,6,5],f},{p:[3,0,4,7],f}])};
  const ut=[del(q,[{p:[0,1,2,3],f:farge,inn:1}]),plate(q,u,farge),plate(u,s,'sno',[{t:'snotak'}],[{t:'drypp',n:Math.round(w/.62)}])];
  ut.push({egen(c){if(side*(c.K[2]-ze)>0){
      if(tapp&&c.fin)for(let i=0;i<w*1.9;i++){const f=(i+.5+tf(i+w*9)*.6)/(w*1.9+.6),p=[x-a+2*a*f,y0+.02,ze],l=.12+.46*tf(i*3+d*7)**2,m=c.vis(p),e=c.vis([p[0],p[1]-l,p[2]]),b=m[2]*.045;c.g.beginPath();c.g.moveTo(m[0]-b,m[1]);c.g.lineTo(m[0]+b,m[1]);c.g.lineTo(e[0],e[1]);c.g.closePath();c.g.fillStyle='rgba(214,232,250,.92)';c.g.fill()}
      if(lys)c.lenke([x-a+.1,y0-.05,ze+side*.06],[x+a-.1,y0-.05,ze+side*.06],Math.round(w*2.1),w)}
    if(gavl)for(const g of[-1,1])if(g*(c.K[0]-(x+g*a))>0)c.lenke([x+g*(a+.05),y0-.02,ze],[x+g*(a+.05),h+rh-.06,z],9,side+g*2)}});
  return ut;
}
// Snøen på mønet lukker glipa mellom takflatene
function mone(w,d,h,rh,{ov=.5,tykk=.24,sn=.34,x=0,z=0}={}){
  const a=w/2+ov-.01,k=rh/(d/2),c=Math.cos(Math.atan(k)),t=tykk+sn,top=h+rh+t/c,zc=t*Math.sin(Math.atan(k))+.2,P=[];
  for(const e of[x-a,x+a])P.push([e,top-zc*k,z+zc],[e,top+.05,z],[e,top-zc*k,z-zc],[e,h+rh,z]);
  return del(P,[{p:[0,4,5,1],f:'sno',lys:.12},{p:[2,1,5,6],f:'sno',lys:.12},{p:[4,7,6,5],f:'sno'},{p:[0,1,2,3],f:'sno'}]);
}
// Hus som én ting: kropp, tak foran og bak, møne og pipe. ark ligger på den framre takflata. inntil = ting under takutstikket (lafteknuter, ski).
function hus(w,d,h,rh,f,dek,T={},{pipe,ark:ar,inntil=[]}={}){
  const x=T.x||0,z=T.z||0,k=rh/(d/2),topp=h+rh+((T.tykk??.24)+(T.sn??.34))/Math.cos(Math.atan(k));
  const t=[mone(w,d,h,rh,T)];let roeyk;
  if(pipe){const[px,ph,pf='#8a4a3a']=pipe,y=topp-.36*k;t.push(boks(px-.34,y,z-.34,px+.34,topp+ph,z+.34,pf,Object.fromEntries([...'fhbv'].map(s=>[s,[{t:'stein',n:5}]]))),boks(px-.43,topp+ph,z-.43,px+.43,topp+ph+.24,z+.43,'sno'));roeyk=[px,topp+ph+.3,z]}
  const[uf,...tF]=tak(w,d,h,rh,1,T),[ub,...tB]=tak(w,d,h,rh,-1,T); // undersiden av takutstikket ligger bak kroppen
  return{hus:1,z,fot:[x-w/2,z-d/2,x+w/2,z+d/2],inntil,kropp:[kropp(w,d,h,rh,f,dek,x,z)],under:[uf,ub],tak:{f:[...tF,...(ar?ark(ar,d,topp,k):[])],b:tB},topp:t,roeyk};
}
// Takark: liten gavl med vindu midt på takflata foran
function ark({x=0,w=2,f,tak:tf_='#3a3533',d:dek},d,topp,k){
  const Y=z=>topp-z*k,Z=y=>(topp-y)/k,zf=d/2-.3,yb=Y(zf),ye=yb+1.05,yr=ye+.72,a=w/2,m=(yr-ye)/a,o=.24,u=.3,ut=[];
  ut.push(del([[x-a,yb,zf],[x+a,yb,zf],[x+a,ye,zf],[x,yr,zf],[x-a,ye,zf],[x+a,ye,Z(ye)],[x-a,ye,Z(ye)]],[{p:[0,1,2,3,4],f,d:dek,ramme:[0,1,4],A:(yr-yb)/(ye-yb)},{p:[1,5,2],f},{p:[0,4,6],f}]));
  for(const s of[-1,1]){const E=[x+s*(a+o),ye-o*m],R=[x,yr],F=zf+.28,pk=(p,z,l)=>[p[0],p[1]+l,z];
    for(const[l0,l1,fa]of[[0,.12,tf_],[.12,.12+u,'sno']])ut.push(del([pk(E,F,l0),pk(R,F,l0),pk(R,F,l1),pk(E,F,l1),pk(E,Z(E[1]+l1),l1),pk(R,Z(R[1]+l1),l1),pk(E,Z(E[1]+l0),l0)],[{p:[3,2,5,4],f:fa},{p:[0,1,2,3],f:fa},{p:[0,3,4,6],f:fa}]))}
  ut.push({egen(c){if(c.K[2]>zf)for(const s of[-1,1])c.lenke([x+s*(a+o),ye-o*m-.04,zf+.3],[x,yr-.06,zf+.3],6,s+4)}});
  return ut;
}
// ---- Ting rundt huset
function tre(x,z,s=1,{y0=0,stjerne=1,lys=1}={}){
  const D=[boks(x-.15*s,y0,z-.15*s,x+.15*s,y0+.6*s,z+.15*s,'#5c3a26')],lp=[];
  [[1.3,1.5,.42],[1.06,1.4,1.15],[.8,1.25,1.88],[.52,1.1,2.55]].forEach(([r,h,y],j)=>{const k=stubb(x,z,y0+y*s,r*s,y0+(y+h)*s,0,9,['#1d5a45','#2b7559','#236650'],[{t:'snokant'}]);D.push(k);
    if(lys)for(let i=0;i<7-j;i++){const v=(i+j*.45)/(7-j)*6.2832;lp.push([[x+Math.cos(v)*r*s*.9,y0+(y+.13)*s,z+Math.sin(v)*r*s*.9],v,LF[(i*3+j)%4],i*1.7+j])}});
  D.push({egen(c){for(const[p,v,f,i]of lp)if(Math.cos(v)*(c.K[0]-x)+Math.sin(v)*(c.K[2]-z)>0)c.pkt(p,f,.5+.5*Math.sin(c.t*2.4+i),.075*Math.sqrt(s));if(stjerne)c.stjerne([x,y0+3.78*s,z],.36*Math.sqrt(s))}});
  return{fot:[x-1.1*s,z-1.1*s,x+1.1*s,z+1.1*s],deler:D};
}
const krukke=(x,z)=>{const t=tre(x,z,.36,{y0:.36,stjerne:0});t.deler.unshift(stubb(x,z,0,.2,.42,.27,8,['#8e3b2e','#a0473a']));return t};
function snomann(x,z,s=1,v=.5){
  const r=[Math.sin(v),0,Math.cos(v)],sid=[r[2],0,-r[0]],P=(y,R,a=0,l=0)=>[x+(r[0]*Math.cos(a)+sid[0]*Math.sin(a))*R*s,(y+l)*s,z+(r[2]*Math.cos(a)+sid[2]*Math.sin(a))*R*s],ku=(y,R,f='sno')=>({kule:[x,y*s,z],rad:R*s,f});
  const foran=c=>r[0]*(c.K[0]-x)+r[2]*(c.K[2]-z)>0,pr=(c,p,f,R)=>{const q=c.vis(p);c.g.fillStyle=f;c.g.beginPath();c.g.arc(q[0],q[1],Math.max(.6,R*s*q[2]),0,7);c.g.fill()};
  return{fot:[x-.5*s,z-.5*s,x+.5*s,z+.5*s],deler:[ku(.5,.58),{egen(c){c.g.strokeStyle='#5c3a26';c.g.lineWidth=Math.max(.8,c.sk*.05*s);for(const a of[-1,1]){const p=c.vis(P(1.25,.3,a*1.57)),q=c.vis(P(1.62,.86,a*1.57));c.g.beginPath();c.g.moveTo(p[0],p[1]);c.g.lineTo(q[0],q[1]);c.g.stroke()}}},ku(1.2,.43),
    {egen(c){if(foran(c))for(const y of[1.05,1.25])pr(c,P(y,.43),'#2b211c',.045)}},{egen(c){const q=c.vis([x,1.5*s,z]),R=.33*s*q[2];c.g.fillStyle='#c8322b';c.g.beginPath();c.g.ellipse(q[0],q[1],R,R*.45,0,0,7);c.g.fill();if(foran(c)){const a=c.vis(P(1.46,.38,.5)),b=c.vis(P(1.05,.5,.55));c.g.strokeStyle='#c8322b';c.g.lineWidth=R*.42;c.g.beginPath();c.g.moveTo(a[0],a[1]);c.g.lineTo(b[0],b[1]);c.g.stroke()}}},
    ku(1.76,.31),{egen(c){if(!foran(c))return;for(const a of[-.38,.38])pr(c,P(1.84,.3,a),'#2b211c',.04);const a=c.vis(P(1.74,.3)),b=c.vis(P(1.7,.62)),w=.06*s*a[2];c.g.fillStyle='#f08a33';c.g.beginPath();c.g.moveTo(a[0],a[1]-w);c.g.lineTo(a[0],a[1]+w);c.g.lineTo(b[0],b[1]);c.g.closePath();c.g.fill()}},
    stubb(x,z,1.93*s,.3*s,2.56*s,0,8,['#c8322b','#b32a24']),ku(2.56,.085)]};
}
// Julenek på stang, med en dompap på toppen
function nek(x,z){return{fot:[x-.3,z-.3,x+.3,z+.3],deler:[boks(x-.05,0,z-.05,x+.05,1.6,z+.05,'#6b4a30'),{egen(c){const g=c.g,n=c.fin?34:16,strek=(y0,r0,y1,r1,s)=>{for(let i=0;i<n;i++){const v=i*2.4,l=.55+.45*tf(i*3+s),a=c.vis([x+Math.cos(v)*r0,y0,z+Math.sin(v)*r0]),b=c.vis([x+Math.cos(v)*r1*l,y0+(y1-y0)*(.82+.25*tf(i+s)),z+Math.sin(v)*r1*l]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.strokeStyle=['#e9c77c','#d9ae58','#c4933e','#f2d898'][i%4];g.lineWidth=Math.max(1,c.sk*.06);g.stroke()}};g.lineCap='round';strek(1.45,.1,.82,.34,1);strek(1.4,.1,2.2,.52,2);
    const a=c.vis([x,1.43,z]),r=.17*a[2];g.fillStyle='#c8322b';g.beginPath();g.ellipse(a[0],a[1],r,r*.6,0,0,7);g.fill()}},{kule:[x+.2,2.3,z+.16],rad:.17,f:'#d8402f'},{kule:[x+.12,2.35,z+.04],rad:.14,f:'#8792a0'},{kule:[x+.25,2.5,z+.18],rad:.11,f:'#26221f'}]}}
function lykt(x,z,y=0){return{fot:[x-.12,z-.12,x+.12,z+.12],glod:[x,z],deler:[boks(x-.14,y,z-.14,x+.14,y+.06,z+.14,'#2b2b2e'),{egen:c=>c.glo([x,y+.24,z],'#ffc46b',.75,.85)},boks(x-.1,y+.06,z-.1,x+.1,y+.38,z+.1,'#ffdf9a'),stubb(x,z,y+.38,.19,y+.58,0,4,['#2b2b2e','#3a3a3e'])]}}
const ved=(x0,z0,x1,z1,h,d)=>({fot:[x0,z0,x1,z1],deler:[boks(x0,0,z0,x1,h,z1,{s:'#7a5232',h:'#5a3a24',v:'#5a3a24'},{h:[{t:'kubber',nx:7,ny:4}],v:[{t:'kubber',nx:7,ny:4}],f:[{t:'panel',n:4}],b:[{t:'panel',n:4}]}),boks(x0-.06,h,z0-.06,x1+.06,h+.2,z1+.06,'sno')]});
// Ski som står på skrå mot en vegg. n = retningen ut fra veggen.
const ski=(x,z,n,f)=>{const t=[n[1]*.055,-n[0]*.055],P=[];for(const[y,o]of[[0,.55],[2.05,.06]])for(const[a,b]of[[-1,0],[1,0],[1,.05],[-1,.05]])P.push([x+n[0]*(o+b)+t[0]*a,y,z+n[1]*(o+b)+t[1]*a]);return del(P,[{p:[3,2,6,7],f},{p:[0,1,5,4],f},{p:[1,2,6,5],f},{p:[0,3,7,4],f},{p:[4,5,6,7],f}])};
const trapp=(x0,x1,z,n=2,f='#a9adb0')=>({fot:[x0,z,x1,z+.5+n*.38],deler:[...Array(n).keys()].map(i=>boks(x0-.06*i,0,z,x1+.06*i,.18*(n-i),z+.5+.38*i,f,{})).reverse().flatMap((b,i)=>[b])});
// ---- Dekor i flatens egne koordinater (u bortover, v oppover, 0–1)
const V=(u0,v0,u1,v1,o)=>({t:'vindu',r:[u0,v0,u1,v1],...o}),R=(u0,v0,u1,v1,f)=>({t:'rekt',r:[u0,v0,u1,v1],f}),K=(u,v,r)=>({t:'krans',u,v,r}),DOR=(u0,u1,v1,f,o)=>({t:'dor',r:[u0,0,u1,v1],f,...o}),NR=(u,v)=>({t:'nummer',u,v});
// En ferdig vegg: kledning, grunnmur og hjørnebord under, og skygge fra taket og snøfonn over
const vegg=(d,{n=13,kant='#ffffff',mur=.06,hull,tommer}={})=>[tommer?{t:'tommer',n:tommer}:{t:'panel',n},R(0,0,1,mur,'#85898d'),...(kant?[R(0,mur,.035,1,kant),R(.965,mur,1,1,kant)]:[]),{t:'skygge'},...d,{t:'fonn',hull}];
const rk=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
const DEK={
  rekt:(x,c)=>c.poly(rk(x.r),c.lyst(x.f)),
  panel(x,c){if(!c.fin)return;const g=c.g,A=c.fl.A||1;g.beginPath();for(let i=1;i<x.n*A;i++){const v=i/x.n,k=v>1?(v-1)/(A-1)*.5:0;if(k>.47)break;c.strek(k,v,1-k,v)}g.strokeStyle='rgba(20,10,10,.15)';g.lineWidth=Math.max(.5,c.sk*.014);g.stroke()},
  tommer(x,c){const g=c.g,A=c.fl.A||1;for(const[o,f,w]of[[0,'rgba(24,12,6,.6)',.05],[.55,'rgba(255,214,160,.16)',.09]]){if(o&&!c.fin)continue;g.beginPath();for(let i=o?0:1;i<x.n*A;i++){const v=(i+o)/x.n,k=v>1?(v-1)/(A-1)*.5:0;if(k>.47)break;c.strek(k,v,1-k,v)}g.strokeStyle=f;g.lineWidth=Math.max(.6,c.sk*w);g.stroke()}},
  skygge(x,c){const A=c.fl.A;c.poly(A?[[0,1],[.5,A],[1,1],[1,.88],[.5,A-.13],[0,.88]]:[[0,1],[1,1],[1,.86],[0,.86]],'rgba(28,16,24,.2)')},
  fonn(x,c){const L=[[0,0]],[a,b]=x.hull||[2,2];for(let i=0;i<=16;i++){const u=i/16,n=c.fl.p[0]*5;L.push([u,u>a&&u<b?.004:.025+.05*tf(Math.round(i/2)+n)+.02*Math.sin(u*9+n)])}L.push([1,0]);c.poly(L,sno(c.k*.7+.25))},
  krans(x,c){const m=c.pt(x.u,x.v),g=c.g;g.save();c.ramme(x.u,x.v,x.r);g.lineWidth=.55;g.strokeStyle=mix([35,104,76],c.ly*1.05);g.beginPath();g.arc(0,0,.95,0,7);g.stroke();if(c.fin){g.lineWidth=.16;g.strokeStyle=mix([88,160,116],c.ly);g.setLineDash([.28,.24]);g.beginPath();g.arc(0,0,1.05,0,7);g.stroke();g.setLineDash([])}g.fillStyle='#d8402f';for(const a of c.fin?[.6,2.5,4.1,5.5]:[]){g.beginPath();g.arc(Math.cos(a)*.95,Math.sin(a)*.95,.15,0,7);g.fill()}g.beginPath();g.moveTo(0,-.95);g.lineTo(-.5,-.6);g.lineTo(-.45,-1.35);g.lineTo(.45,-.6);g.lineTo(.5,-1.35);g.closePath();g.fill();g.restore()},
  tagg(x,c){const n=x.n||14;for(let i=0;i<n;i++)c.poly([[i/n,1.0],[(i+1)/n,1.0],[(i+.5)/n,.93]],c.lyst(HV))},
  gavltagg(x,c){const A=c.fl.A,n=7;for(const s of[0,1])for(let i=0;i<n;i++){const q=f=>[s?1-f*.5:f*.5,1+(A-1)*f],a=q(i/n),b=q((i+1)/n),m=q((i+.5)/n);c.poly([a,b,[m[0],m[1]-.15]],c.lyst(HV))}},
  kubber(x,c){const g=c.g;for(let j=0;j<x.ny;j++)for(let i=0;i<x.nx;i++){const u=(i+.5+(j%2?.25:-.1))/x.nx;if(u>.96)continue;g.save();c.ramme(u,(j+.5)/x.ny,.46/x.nx);g.fillStyle=mix([214,164,108],c.ly*(.85+.25*tf(i*7+j*3)));g.beginPath();g.arc(0,0,.95,0,7);g.fill();if(c.fin){g.strokeStyle=mix([150,98,56],c.ly);g.lineWidth=.14;g.beginPath();g.arc(0,0,.5,0,7);g.stroke()}g.restore()}},
  stein(x,c){if(!c.fin)return;const g=c.g;g.beginPath();for(let i=1;i<=x.n;i++){c.strek(0,i/x.n,1,i/x.n);for(const u of i%2?[.33,.8]:[.1,.57])c.strek(u,(i-1)/x.n,u,i/x.n)}g.strokeStyle='rgba(245,232,220,.3)';g.lineWidth=Math.max(.5,c.sk*.014);g.stroke()},
  snokant(x,c){const[a,b,e]=c.S,m=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],h=m(a,b,.5),g=c.g;g.beginPath();[a,b,m(b,e,.15),m(h,e,.27),m(a,e,.15)].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=sno(c.k*.95+.08);g.fill()},
  snotak(x,c){const g=c.g,a=c.pt(.5,1),b=c.pt(.5,0),q=g.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,sno(c.k+.12));q.addColorStop(.6,sno(c.k*.94));q.addColorStop(1,sno(c.k*.64));c.poly(rk([0,0,1,1]),q);
    if(c.fin)for(const[u,v,l]of[[.08,.62,.3],[.5,.36,.34],[.3,.16,.22],[.72,.74,.2]]){g.beginPath();const p=c.pt(u,v),m=c.pt(u+l/2,v-.09),e=c.pt(u+l,v+.01);g.moveTo(p[0],p[1]);g.quadraticCurveTo(m[0],m[1],e[0],e[1]);g.strokeStyle=sno(c.k*.62);g.lineWidth=Math.max(.8,c.sk*.05);g.lineCap='round';g.stroke()}},
  drypp(x,c){const g=c.g,n=x.n;g.beginPath();let p=c.pt(0,1.04);g.moveTo(p[0],p[1]);p=c.pt(1,1.04);g.lineTo(p[0],p[1]);p=c.pt(1,-.15);g.lineTo(p[0],p[1]);for(let i=n;i>0;i--){const v=-.3-1.5*tf(i*5+n),m=c.pt((i-.5)/n,2*v+.15),e=c.pt((i-1)/n,-.15);g.quadraticCurveTo(m[0],m[1],e[0],e[1])}g.closePath();g.fillStyle=sno(c.k*.72+.18);g.fill()},
  glass(x,c){const g=c.g;c.poly(x.pts.map(([u,v])=>[.5+(u-.5)*1.07,v<.2?v-.03:v+.035]),c.lyst(HV));const a=c.pt(.5,1.4),b=c.pt(.5,.1),q=g.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,'#ffd98a');q.addColorStop(1,'#ffab4a');const m=c.pt(.5,.7);c.flekk(m,c.sk*3.4,'#ffbf5e',.5);c.poly(x.pts,q);
    // juletreet inne i stua
    for(const[v,w,h]of[[.2,.17,.34],[.42,.135,.3],[.62,.095,.28]])c.poly([[.36-w,v],[.36+w,v],[.36,v+h]],'#2f7a55');for(const[u,v,f]of[[.28,.26,'#ff6f61'],[.42,.3,'#fff3c4'],[.33,.47,'#fff3c4'],[.41,.5,'#ff6f61'],[.36,.68,'#fff3c4']])c.flekk(c.pt(u,v),c.sk*.13,f,1);c.stj(c.pt(.36,.93),c.sk*.15,'#fff3c4');
    for(const s of x.spr)c.poly(rk(s),c.lyst(HV))},
  nummer(x,c){const nr=c.o.nr;if(!nr||c.sk<15)return;const g=c.g,w=.62/c.fl.bu,h=.44/c.fl.bv,a=c.pt(x.u-w/2,x.v+h/2),b=c.pt(x.u+w/2,x.v+h/2),d=c.pt(x.u-w/2,x.v-h/2);g.save();g.transform((b[0]-a[0])/62,(b[1]-a[1])/62,(d[0]-a[0])/44,(d[1]-a[1])/44,a[0],a[1]);g.fillStyle='#f7f4ea';g.fillRect(0,0,62,44);g.fillStyle='#1c3a70';g.fillRect(3,3,56,38);g.fillStyle='#ffffff';g.font='700 '+(nr.length>3?22:30)+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(nr,31,23);g.restore()},
  rekkverk(x,c){for(const r of[[0,.86,1,1],[0,.08,1,.18]])c.poly(rk(r),c.lyst(HV));const n=x.n;for(let i=0;i<=n;i++){const u=i/n*.97;c.poly(rk([u,0,u+.03,1]),c.lyst(HV))}if(x.gir){const a=[...Array(x.gir+1).keys()].map(i=>c.pt(i/x.gir,.92)),g=c.g;g.beginPath();g.moveTo(a[0][0],a[0][1]);for(let i=0;i<x.gir;i++){const m=c.pt((i+.5)/x.gir,.2);g.quadraticCurveTo(m[0],m[1],a[i+1][0],a[i+1][1])}g.strokeStyle=mix([38,112,82],c.ly);g.lineWidth=Math.max(1.4,c.sk*.13);g.stroke();if(c.fin)for(let i=0;i<x.gir*3;i++){const u=(i+.5)/(x.gir*3),s=u*x.gir%1;c.pktS(c.pt(u,.92-1.44*s*(1-s)),LF[i%4],.6+.4*Math.sin(c.t*3+i),.05)}}},
  dor(x,c){const[a,,b,h]=x.r,w=b-a,g=c.g,l=c.lyst;c.poly(rk([a-w*.1,0,b+w*.1,h*1.06]),l(HV));c.poly(rk([a,0,b,h]),l(x.f));
    if(c.fin){const m=mix(rgb(x.f),c.ly*.78);for(const[p,q]of[[.12,.45],[.55,.88]])c.poly(rk([a+w*p,h*.08,a+w*q,h*.42]),m)}
    if(x.rute){const r=[a+w*.17,h*.56,b-w*.17,h*.88];c.poly(rk(r),'#ffcf78');c.poly(rk([a+w*.48,r[1],a+w*.52,r[3]]),l(x.f))}
    c.flekk(c.pt(b-w*.14,h*.49),Math.max(1,c.sk*.06),'#f0bf6d',1);
    if(x.krans!==0)DEK.krans({u:(a+b)/2,v:h*.72,r:w*.27},c);
    if(x.gir){g.beginPath();[[a-w*.13,.02],[a-w*.13,h*1.1],[b+w*.13,h*1.1],[b+w*.13,.02]].forEach(([u,v],i)=>{const p=c.pt(u,v);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.lineJoin='round';g.strokeStyle=mix([38,112,82],c.ly);g.lineWidth=Math.max(1.5,c.sk*.15);g.stroke();if(c.fin)for(let i=0;i<13;i++){const f=i/12*3,p=f<1?[a-w*.13,h*1.1*f]:f<2?[a-w*.13+w*1.26*(f-1),h*1.1]:[b+w*.13,h*1.1*(3-f)];c.pktS(c.pt(...p),LF[i%4],.6+.4*Math.sin(c.t*3+i*2),.05)}}},
  vindu(x,c){const[u0,v0,u1,v1]=x.r,w=u1-u0,h=v1-v0,um=(u0+u1)/2,vm=(v0+v1)/2,hv=c.lyst(x.kant||HV),g=c.g;
    if(x.port){c.poly(rk([u0-.02,v0,u1+.02,v1+.05]),hv);c.poly(rk(x.r),c.lyst('#d9d4c8'));for(let i=1;i<5;i++)c.poly(rk([u0,v0+h*i/5-.006,u1,v0+h*i/5+.006]),c.lyst('#aea796'));return}
    const P=c.pt(um,vm),q=c.pt(u0,v0);c.flekk(P,Math.hypot(P[0]-q[0],P[1]-q[1])*1.75,'#ffc46b',.42);
    if(x.skodde)for(const[a,b]of[[u0-w*.48,u0-w*.1],[u1+w*.1,u1+w*.48]]){c.poly(rk([a,v0-h*.03,b,v1+h*.03]),c.lyst(x.skodde));if(c.fin)for(let i=1;i<6;i++)c.poly(rk([a+w*.05,v0+h*i/6-.004,b-w*.05,v0+h*i/6+.004]),mix(rgb(x.skodde),c.ly*.7))}
    const A=c.pt(um,v1),B=c.pt(um,v0),gr=g.createLinearGradient(A[0],A[1],B[0],B[1]);gr.addColorStop(0,'#ffe7a8');gr.addColorStop(1,'#ffb54d');
    if(x.rund){for(const[r,f]of[[.62,hv],[.5,gr]]){g.save();c.ramme(um,vm,w*r);g.beginPath();g.arc(0,0,1,0,7);g.restore();g.fillStyle=f;g.fill()}}
    else{c.poly(rk([u0-w*.1,v0-h*.08,u1+w*.1,v1+h*.08]),hv);c.poly(rk(x.r),gr)}
    if(c.fin&&!x.rund)for(const s of[0,1]){const q=f=>s?u1-w*f:u0+w*f;c.poly([[q(0),v1],[q(.3),v1],[q(.16),vm],[q(.07),v0+h*.3],[q(0),v0+h*.3]],'rgba(255,252,240,.6)')}
    c.poly(rk([um-w*.035,v0,um+w*.035,v1]),hv);if(!x.rund)c.poly(rk([u0,vm-h*.025,u1,vm+h*.025]),hv);
    if(x.stj){const r=Math.min(Math.hypot(P[0]-q[0],P[1]-q[1])*.5,c.sk*.36);c.flekk(P,r*2.2,'#fff0b8',.9);c.stj(P,r,'#d8402f',7);c.stj(P,r*.5,'#ffe9a8',7)}
    if(x.stake&&c.fin){const L=c.lyst('#f7efe0');c.poly(rk([u0+w*.1,v0+h*.06,u1-w*.1,v0+h*.12]),c.lyst('#b3231c'));for(let i=-3;i<4;i++){const u=um+w*i*.125,t=v0+h*(.46-.065*Math.abs(i));c.poly(rk([u-w*.02,v0+h*.12,u+w*.02,t]),L);c.flekk(c.pt(u,t+h*.035),c.sk*.075,'#fff8dc',1)}}
    if(!x.rund)c.poly([[u0-w*.14,v0-h*.13],[u1+w*.14,v0-h*.13],[u1+w*.1,v0-h*.01],[um,v0+h*.015],[u0-w*.1,v0-h*.01]],sno(c.k*.8+.22))}
};
// ---- De seks husene
const GR='#2d5b49',HUS={
  bolig1:{navn:'Hvitt bolighus',sti:[0,3.9],bygg(){const s=vegg,sk={skodde:GR};
    const gavl=s([V(.2,.17,.38,.43,sk),V(.62,.17,.8,.43,{...sk,stake:1}),V(.2,.62,.38,.87,sk),V(.62,.62,.8,.87,sk),V(.44,1.1,.56,1.24,{rund:1})]);
    return[hus(8,6,5,2.6,'#fffdf7',{f:s([V(.1,.17,.24,.43,{...sk,stake:1}),V(.76,.17,.9,.43,{...sk,stake:1}),DOR(.435,.565,.47,'#b3231c',{rute:1,gir:1,krans:0}),NR(.635,.36),V(.1,.62,.24,.87,sk),V(.43,.62,.57,.87,{...sk,stj:1}),V(.76,.62,.9,.87,sk)],{hull:[.38,.62]}),b:s([V(.15,.17,.29,.43,sk),V(.7,.17,.84,.43,sk),V(.15,.62,.29,.87,sk),V(.7,.62,.84,.87,sk)]),h:gavl,v:gavl},{gavl:1},{pipe:[2.6,.75],ark:{w:2,f:'#fffdf7',d:[V(.28,.22,.72,.95,{stj:1})]}}),
      trapp(-1.05,1.05,3),krukke(-1.7,3.75),krukke(1.7,3.75),tre(5.25,1.3,1.12),snomann(-3.1,4.9,1,.15),lykt(1.15,5.3),lykt(-1.15,5.3)]}},
  bolig2:{navn:'Gult bolighus',sti:[0,4.6],bygg(){const T={farge:'#8e3b2e',gavl:1},s=(d,o)=>vegg(d,{kant:'#f6f1e4',...o}),st={stake:1};
    const gavl=s([V(.27,.18,.45,.44,st),V(.55,.18,.73,.44,st),V(.27,.62,.45,.87),V(.55,.62,.73,.87),V(.44,1.08,.56,1.22,{rund:1})]),rv=(a,b,n,gir)=>({pts:[a,b,[b[0],b[1]+.72,b[2]],[a[0],a[1]+.72,a[2]]],flater:[{p:[0,1,2,3],begge:1,d:[{t:'rekkverk',n,gir}]}]});
    return[hus(7.5,6,4.8,2.4,'#dba63f',{f:s([V(.08,.18,.22,.44,st),V(.78,.18,.92,.44,st),DOR(.43,.57,.47,'#1f5e48',{rute:1,krans:0}),NR(.66,.36),V(.1,.64,.24,.89),V(.43,.56,.57,.89,{stj:1}),V(.76,.64,.9,.89)],{hull:[.24,.76]}),b:s([V(.2,.2,.34,.44),V(.66,.2,.8,.44),V(.2,.62,.34,.87),V(.66,.62,.8,.87)]),h:gavl,v:gavl},T,{pipe:[-2,.75,'#9a4a38']}),
      {fot:[-1.9,3,1.9,4.5],deler:[boks(-1.9,0,3,1.9,.3,4.5,'#b9b4aa'),boks(-1.85,.3,3.05,-1.1,.42,4.45,'sno'),boks(1.1,.3,3.05,1.85,.42,4.45,'sno'),...[-1.72,1.72].map(x=>boks(x-.1,.3,4.2,x+.1,2.42,4.4,'#f6f1e4')),boks(-1.95,2.42,3,1.95,2.62,4.55,{s:'#f6f1e4',t:'sno'}),{egen:c=>c.K[2]>4.5&&c.lenke([-1.95,2.4,4.58],[1.95,2.4,4.58],13,3)},rv([-1.9,2.62,3],[-1.9,2.62,4.48],4),rv([1.9,2.62,4.48],[1.9,2.62,3],4),rv([-1.9,2.62,4.48],[1.9,2.62,4.48],12,4)]},
      tre(-4.5,3.2,1),nek(3.1,4.6),lykt(-1.15,5.4),lykt(1.15,5.4)]}},
  hytte1:{navn:'Tømmerhytte',sti:[0,3.1],bygg(){const T={farge:'#59683a',tykk:.34,sn:.5,ov:.72},k={kant:'#a33a2a'},s=(d,o)=>vegg(d,{tommer:9,kant:null,mur:.08,...o});
    const laft=(x,z)=>({fot:[x-.17,z-.17,x+.17,z+.17],deler:[boks(x-.17,0,z-.17,x+.17,2.45,z+.17,'#7d5536',Object.fromEntries([...'fhbv'].map(q=>[q,[{t:'tommer',n:9}]])))]}),gavl=s([V(.38,.36,.62,.72,{...k,stj:1}),V(.43,1.15,.57,1.34,{rund:1,...k})]);
    return[hus(7,5,2.7,1.9,'#6f4a30',{f:s([V(.1,.36,.28,.72,{...k,stake:1}),V(.72,.36,.9,.72,{...k,stake:1}),DOR(.425,.575,.78,'#a33a2a',{gir:1}),NR(.64,.5)],{hull:[.38,.62]}),b:s([V(.4,.36,.6,.72,k)]),h:gavl,v:gavl},T,{pipe:[-1.9,.7,'#8d8a84'],inntil:[laft(3.67,2.67),laft(-3.67,2.67),laft(3.67,-2.67),laft(-3.67,-2.67),{fot:[-1.42,2.5,-.9,3.1],deler:[ski(-1.3,2.5,[0,1],'#2f6fb0'),ski(-1.08,2.5,[0,1],'#2f6fb0')]}]}),
      trapp(-.85,.85,2.5,1),ved(4.05,-1.5,4.9,1.5,1.15),tre(-4.6,3.1,1),tre(-4.7,-1.6,.8,{stjerne:0,lys:0}),nek(2.95,4.2),lykt(1.05,3.9)]}},
  hytte2:{navn:'Fjellhytte',sti:[-3.5,0,'v'],bygg(){const T={farge:'#2b2b2e',ov:.55},s=vegg;
    const gl={t:'glass',pts:[[.16,.14],[.84,.14],[.84,.92],[.5,1.62],[.16,.92]],spr:[[.49,.14,.51,1.58],[.16,.66,.84,.69],[.325,.14,.34,1.24],[.66,.14,.675,1.24]]},side=s([V(.16,.3,.32,.72,{stake:1}),V(.68,.3,.84,.72,{stake:1})],{n:7});
    return[hus(5.6,5.4,2.3,3.6,'#a3271f',{h:s([gl],{n:7,hull:[.02,.98]}),v:s([DOR(.4,.6,.84,'#5c1813',{gir:1}),NR(.73,.7),V(.4,1.2,.6,1.62,{stj:1})],{n:7,hull:[.34,.66]}),f:side,b:side},T,{pipe:[-1.2,.6,'#6f6a66']}),
      {fot:[2.8,-2.3,4.9,2.3],deler:[boks(2.8,0,-2.3,4.9,.26,2.3,'#8f633c',{t:[{t:'panel',n:9}]}),boks(4.45,.26,-2.3,4.9,.36,2.3,'sno')]},{fot:[3.45,-1.5,4.05,-.9],deler:[stubb(3.75,-1.2,.26,.16,.52,.32,8,['#2b2b2e','#3c3c40']),{egen(c){const p=[3.75,.62,-1.2];c.glo(p,'#ff9a3d',1.1,.8);for(const[x,h,f]of[[-.13,.34,'#ff8a2b'],[.12,.3,'#ff8a2b'],[0,.5,'#ffc24d']]){const a=c.vis([p[0],.5,p[2]]),q=a[2],y=h*(1+.16*Math.sin(c.t*9+x*20));c.g.fillStyle=f;c.g.beginPath();c.g.moveTo(a[0]+(x-.1)*q,a[1]);c.g.quadraticCurveTo(a[0]+(x-.1)*q,a[1]-y*q*.5,a[0]+x*q,a[1]-y*q);c.g.quadraticCurveTo(a[0]+(x+.1)*q,a[1]-y*q*.5,a[0]+(x+.1)*q,a[1]);c.g.fill()}}}]},
      {fot:[2.8,2.32,3.4,2.68],deler:[ski(2.82,2.42,[1,0],'#d03a2f'),ski(2.82,2.58,[1,0],'#2f8a5c')]},{fot:[-3.45,-.8,-2.8,.8],deler:[boks(-3.45,0,-.8,-2.8,.2,.8,'#a9adb0')]},tre(-3.4,3.5,.95),tre(1.2,4.3,.62,{stjerne:0}),snomann(-4.3,-2.2,.9,-1.4)]}},
  smaa1:{navn:'Rød enebolig',sti:[0,3.4],bygg(){const T={farge:'#2f2a28',gavl:1},s=vegg;
    const gavl=s([V(.2,.24,.4,.62,{stake:1}),V(.6,.24,.8,.62,{stake:1}),V(.4,1,.6,1.3,{stj:1})],{n:9});
    return[hus(6.4,5.2,3.2,2.5,'#b3231c',{f:s([V(.1,.24,.27,.62,{stake:1}),V(.73,.24,.9,.62,{stake:1}),DOR(.43,.57,.66,'#3a5f8a',{gir:1}),NR(.645,.5)],{n:9,hull:[.37,.63]}),b:s([V(.3,.24,.46,.62),V(.6,.24,.76,.62)],{n:9}),h:gavl,v:gavl},T,{pipe:[1.5,.7]}),
      trapp(-.95,.95,2.6),{fot:[-1,2.6,1,3.7],deler:[boks(-1.02,2.36,2.6,1.02,2.5,3.7,'#2f2a28'),boks(-1.06,2.5,2.6,1.06,2.78,3.76,'sno')]},tre(4.35,1.1,1),snomann(-2.5,4.1,1,.3),nek(2.6,3.9),lykt(1,4.5)]}},
  smaa2:{navn:'Sveitservilla',sti:[0,3.1],bygg(){const T={farge:'#5c3a3a',gavl:0},s=(d,o)=>vegg(d,{kant:HV,n:9,...o}),G={farge:'#5c3a3a',x:4.3,z:.4,ov:.32,lys:1};
    const gavl=s([V(.2,.26,.38,.64,{stake:1}),V(.62,.26,.8,.64,{stake:1}),V(.43,1,.57,1.2,{rund:1}),{t:'gavltagg'}]);
    return[hus(6,5,3,2,'#7fa7a0',{f:s([V(.09,.26,.26,.64,{stake:1,skodde:'#a8473a'}),V(.74,.26,.91,.64,{stake:1,skodde:'#a8473a'}),DOR(.43,.57,.7,'#8e3b2e',{rute:1,gir:1,krans:0}),NR(.655,.66),{t:'tagg'}],{hull:[.37,.63]}),b:s([V(.3,.26,.46,.64),V(.58,.26,.74,.64),{t:'tagg'}]),h:gavl,v:gavl},T,{pipe:[-1.4,.7,'#a0523d']}),
      hus(2.6,3.6,2.2,1.2,'#6d948d',{f:s([V(.2,0,.8,.72,{port:1}),K(.5,.44,.11)],{n:7,hull:[.12,.88]}),h:s([V(.35,.34,.65,.68,{stj:1}),{t:'gavltagg'}],{n:7}),b:s([],{n:7})},G),
      trapp(-.85,.85,2.5),tre(-3.9,3,.95),snomann(2.6,4.3,.95,.1),lykt(-1,4.3),lykt(1,4.3)]}}
};
// ---- Modellen gjøres klar én gang: normaler, lokale akser, lys på bakken og hvor mye plass den tar
const cache={};
function klar(d){if(!d.pts)return;const m=midt(d.pts);for(const f of d.flater){const P=f.p.map(i=>d.pts[i]),n=nrm(kryss(sub(P[1],P[0]),sub(P[P.length-1],P[0])));f.n=f.inn?(n[1]>0?n.map(v=>-v):n):prikk(n,sub(midt(P),m))<0?n.map(v=>-v):n;
  const[a,b,e]=f.ramme?f.ramme.map(i=>d.pts[i]):[P[0],P[1],P[P.length-1]];f.a=a;f.U=sub(b,a);f.W=sub(e,a);f.bu=Math.hypot(...f.U);f.bv=Math.hypot(...f.W)}}
const alle=T=>T.hus?[...T.inntil.flatMap(i=>i.deler),...T.kropp,...T.under,...T.tak.b,...T.tak.f,...T.topp]:T.deler;
function modell(id){return cache[id]??=(()=>{
  const h=HUS[id]||HUS.bolig1,ting=h.bygg(),pkt=[],kast=[];let r=0;
  for(const T of ting)for(const d of alle(T)){klar(d);for(const p of d.pts||(d.kule?[d.kule]:[])){pkt.push(p);r=Math.max(r,Math.hypot(p[0],p[2]))}}
  for(const T of ting)if(T.hus)for(const f of T.kropp[0].flater)for(const x of f.d||[])if((x.t==='vindu'&&x.r[1]<.5&&!x.port&&!x.rund)||x.t==='dor'||x.t==='glass'){const[a,b]=x.r?[x.r[0],x.r[2]]:[.16,.84];kast.push({a:lerp(f.a,f.a.map((v,i)=>v+f.U[i]),a),b:lerp(f.a,f.a.map((v,i)=>v+f.U[i]),b),n:f.n,l:x.t==='glass'?3:2})}
  r+=.28;const ring=[...Array(44).keys()].map(i=>{const v=i/44*6.2832,R=r*(1+.016*Math.sin(3*v+1)+.012*Math.sin(5*v));return[Math.cos(v)*R,0,Math.sin(v)*R]}),roeyk=ting.find(T=>T.roeyk)?.roeyk;
  pkt.push(...ring,...ring.map(p=>[p[0],-.5,p[2]]));if(roeyk)pkt.push([roeyk[0],roeyk[1]+1.05,roeyk[2]]);
  return{ting,r,ring,kast,roeyk,sti:h.sti,pkt,fit:{}}})()}
// Største utslag over en hel runde, så huset alltid fyller bildet uten å bli kuttet
const passe=(M,el)=>M.fit[el]??=(()=>{const ce=Math.cos(el),se=Math.sin(el),D=M.r*6;let bx=0,y0=99,y1=-99;for(let i=0;i<24;i++){const co=Math.cos(i*.2618),si=Math.sin(i*.2618);for(const p of M.pkt){const z=p[2]*co-p[0]*si,s=D/(D-p[1]*se-z*ce),y=(p[1]*ce-z*se)*s;bx=Math.max(bx,Math.abs(p[0]*co+p[2]*si)*s);y0=Math.min(y0,y);y1=Math.max(y1,y)}}return[bx,y0,y1]})();
// Hvem står foran? Finnes det en vegg i x eller z mellom to ting, kan den på kameraets side ikke bli skjult av den andre.
function foran(A,B,K){let s=0;for(const[i,j,k]of[[0,2,0],[1,3,2]]){if(A[i]>=B[j]-.02)s|=K[k]>(A[i]+B[j])/2?1:2;if(B[i]>=A[j]-.02)s|=K[k]>(B[i]+A[j])/2?2:1}return s===1?1:s===2?-1:0}
function rekke(T,K){const avst=f=>Math.hypot((f[0]+f[2])/2-K[0],(f[1]+f[3])/2-K[2]),igjen=[...T].sort((a,b)=>avst(b.fot)-avst(a.fot)),ut=[];
  while(igjen.length){let i=igjen.findIndex(a=>igjen.every(b=>a===b||foran(a.fot,b.fot,K)<1));ut.push(...igjen.splice(Math.max(0,i),1))}return ut}
// Myke lysflekker og kuler tegnes én gang og gjenbrukes. Det er mye raskere enn skygger på mobil.
const LAG={},lagd=(n,f)=>LAG[n]??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;f(c.getContext('2d'));return c})();
const glo=f=>lagd('g'+f,g=>{const q=g.createRadialGradient(32,32,0,32,32,32),s=rgb(f).join();q.addColorStop(0,`rgba(${s},.95)`);q.addColorStop(.3,`rgba(${s},.42)`);q.addColorStop(1,`rgba(${s},0)`);g.fillStyle=q;g.fillRect(0,0,64,64)});
const kul=f=>lagd('k'+f,g=>{const q=g.createRadialGradient(23,20,3,30,30,34),b=f==='sno'?null:rgb(f);q.addColorStop(0,b?mix(b,1.3):'#ffffff');q.addColorStop(.55,b?mix(b,1):'#eef4fb');q.addColorStop(1,b?mix(b,.62):'#a9c0dc');g.fillStyle=q;g.beginPath();g.arc(32,32,31.5,0,7);g.fill()});
const LYS=nrm([-.55,.75,.55]);
// ---- Tegning. o.hoyde = kameravinkel, o.nr = husnummer til skiltet ved døra, o.roeyk=false slår av røyken, o.lys = fargene på lyslenkene (varm/raud), o.sno = snøfall.
function tegn(cv,id,vinkel,t=0,o={}){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height,M=modell(id),el=o.hoyde??.35,ce=Math.cos(el),se=Math.sin(el),co=Math.cos(vinkel),si=Math.sin(vinkel),Dk=M.r*6;
  const[bx,y0,y1]=passe(M,el),sk=Math.min(W*.985/(2*bx),H*.985/(y1-y0)),cx=W/2,cy=H/2+(y1+y0)/2*sk;
  const vis=p=>{const z=p[2]*co-p[0]*si,q=Dk/(Dk-p[1]*se-z*ce)*sk;return[cx+(p[0]*co+p[2]*si)*q,cy-(p[1]*ce-z*se)*q,q]};
  const K=[-Dk*ce*si,Dk*se,Dk*ce*co],lz=LYS[2]*ce-LYS[1]*se,L=[LYS[0]*co-lz*si,LYS[1]*ce+LYS[2]*se,LYS[0]*si+lz*co];
  const form=(P,f)=>{g.beginPath();for(let i=0;i<P.length;i++)i?g.lineTo(P[i][0],P[i][1]):g.moveTo(P[i][0],P[i][1]);g.closePath();g.fillStyle=f;g.fill()};
  const flekk=(p,r,f,a)=>{g.globalAlpha=a;g.drawImage(glo(f),p[0]-r,p[1]-r,2*r,2*r);g.globalAlpha=1};
  const stj=(p,r,f,n=5)=>{g.beginPath();for(let i=0;i<2*n;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*.45:r;g.lineTo(p[0]+Math.cos(a)*q,p[1]+Math.sin(a)*q)}g.closePath();g.fillStyle=f;g.fill()};
  const c={g,vis,K,sk,t,o,fin:sk>26,flekk,stj,
    pt(u,v){const{a,U,W:w}=c.fl;return vis([a[0]+U[0]*u+w[0]*v,a[1]+U[1]*u+w[1]*v,a[2]+U[2]*u+w[2]*v])},
    poly:(P,f)=>form(P.map(p=>c.pt(p[0],p[1])),f),lyst:f=>f==='sno'?sno(c.k):mix(rgb(f),c.ly),
    strek(a,b,d,e){const p=c.pt(a,b),q=c.pt(d,e);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])},
    ramme(u,v,r){const m=c.pt(u,v),a=c.pt(u+r,v),b=c.pt(u,v+r*c.fl.bu/c.fl.bv);g.transform(a[0]-m[0],a[1]-m[1],b[0]-m[0],b[1]-m[1],m[0],m[1])}, // enhetssirkel i flatens plan
    glo:(p,f,r,a)=>{const q=vis(p);flekk(q,r*q[2],f,a)},
    pktS(p,f,k,r=.07){const li=o.lys&&PAL[o.lys]?LF.indexOf(f):-1;if(li>=0)f=PAL[o.lys][li];const R=Math.max(.9,r*sk);flekk(p,R*(3+k*1.6),f,.35+.5*k);g.fillStyle=f;g.beginPath();g.arc(p[0],p[1],R,0,7);g.fill()},
    pkt:(p,f,k,r)=>c.pktS(vis(p),f,k,r),
    stjerne(p,r){const q=vis(p),R=r*q[2];flekk(q,R*2.8,'#ffd77a',.85);stj(q,R,'#ffd05c');stj(q,R*.5,'#fff3c4')},
    lenke(a,b,n,s){const P=[...Array(n+1).keys()].map(i=>{const f=i/n,p=lerp(a,b,f);p[1]-=.07*Math.abs(Math.sin(f*n*1.57));return vis(p)});if(c.fin){g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle='rgba(28,42,38,.7)';g.lineWidth=Math.max(.6,sk*.016);g.stroke()}P.forEach((p,i)=>c.pktS(p,LF[i%4],.5+.5*Math.sin(t*3+i*1.7+s),.062))}};
  g.clearRect(0,0,W,H);
  // Snøplata: kant, topp, sti, skygge rundt huset og lys fra vinduene
  const topp=M.ring.map(vis),bunn=M.ring.map(p=>vis([p[0]*.975,-.48,p[2]*.975])),m0=vis([0,0,0]),RR=M.r*sk;
  g.save();g.translate(cx,vis([0,-.55,0])[1]);g.scale(1,se*1.15);flekk([0,0],RR*1.16,'#141e28',.34);g.restore();
  const kg=g.createLinearGradient(0,m0[1],0,m0[1]+RR*se*1.35);kg.addColorStop(0,'#d5e2f0');kg.addColorStop(1,'#9fb9d6');
  g.beginPath();bunn.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();for(let i=0;i<topp.length;i++){const j=(i+1)%topp.length;if(M.ring[i][0]*K[0]+M.ring[i][2]*K[2]<0)continue;g.moveTo(topp[i][0],topp[i][1]);g.lineTo(bunn[i][0],bunn[i][1]);g.lineTo(bunn[j][0],bunn[j][1]);g.lineTo(topp[j][0],topp[j][1]);g.closePath()}g.fillStyle=kg;g.fill();
  const tg=g.createLinearGradient(0,topp.reduce((a,p)=>Math.min(a,p[1]),1e9),0,topp.reduce((a,p)=>Math.max(a,p[1]),0));tg.addColorStop(0,'#e6eef7');tg.addColorStop(.6,'#f8fbfe');tg.addColorStop(1,'#ffffff');form(topp,tg);
  {const[a,b,s]=M.sti,e=M.r*.985,w=.55,Q=s==='v'?[[a,b-w],[a,b+w],[-e,b+w*1.5],[-e,b-w*1.5]]:[[a-w,b],[a+w,b],[a+w*1.5,e],[a-w*1.5,e]];form(Q.map(([x,z])=>vis([x,0,z])),'#d3dfec');
   if(c.fin)for(let i=0;i<7;i++){const f=(i+.7)/7.4,q=vis(s==='v'?[a+(-e-a)*f,0,b+(i%2?.17:-.17)]:[a+(i%2?.17:-.17),0,b+(e-b)*f]);g.fillStyle='#b5c7dc';g.beginPath();g.ellipse(q[0],q[1],q[2]*(s==='v'?.13:.075),q[2]*.055,0,0,7);g.fill()}}
  for(const T of M.ting)if(T.hus)for(const[u,a]of[[.55,.1],[.3,.14],[.1,.16]]){const[x0,z0,x1,z1]=T.fot;form([[x0-u,z0-u],[x1+u,z0-u],[x1+u,z1+u],[x0-u,z1+u]].map(([x,z])=>vis([x,0,z])),`rgba(64,88,128,${a})`)}
  for(const k of M.kast){if(k.n[0]*(K[0]-k.a[0])+k.n[2]*(K[2]-k.a[2])<0)continue;const d=nrm(sub(k.b,k.a)),P=[k.a,k.b,k.b.map((v,i)=>v+k.n[i]*k.l+d[i]*.5),k.a.map((v,i)=>v+k.n[i]*k.l-d[i]*.5)].map(vis),a=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],b=[(P[2][0]+P[3][0])/2,(P[2][1]+P[3][1])/2],q=g.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,'rgba(255,186,84,.44)');q.addColorStop(1,'rgba(255,196,107,0)');form(P,q)}
  for(const T of M.ting)if(T.glod)c.glo([T.glod[0],0,T.glod[1]],'#ffc46b',1,.55);
  const tegnDel=d=>{
    if(d.egen)return d.egen(c);
    if(d.kule){const q=vis(d.kule),r=d.rad*q[2];return g.drawImage(kul(d.f),q[0]-r,q[1]-r,2*r,2*r)}
    let S;for(const f of d.flater){const a=f.a,n=f.n,s=n[0]*(K[0]-a[0])+n[1]*(K[1]-a[1])+n[2]*(K[2]-a[2]);if(s<=0&&!f.begge)continue;S??=d.pts.map(vis);
      c.fl=f;c.k=Math.max(0,prikk(n,L)*(s<0?-1:1))+(f.lys||0);c.ly=.7+.38*c.k;c.S=f.p.map(i=>S[i]);
      if(f.f){const fy=c.lyst(f.f);form(c.S,fy);g.strokeStyle=f.f==='sno'?sno(c.k*.66):mix(rgb(f.f),c.ly*.86);g.lineWidth=Math.max(.6,sk*.02);g.lineJoin='round';if(!f.lys)g.stroke()}
      if(f.d)for(const x of f.d)DEK[x.t](x,c)}
  };
  for(const T of rekke(M.ting,K)){
    if(!T.hus){T.deler.forEach(tegnDel);continue}
    const naer=T.inntil.filter(i=>foran(i.fot,T.fot,K)>0);T.under.forEach(tegnDel);T.inntil.filter(i=>!naer.includes(i)).forEach(i=>i.deler.forEach(tegnDel));T.kropp.forEach(tegnDel);rekke(naer,K).forEach(i=>i.deler.forEach(tegnDel));for(const s of K[2]>T.z?'bf':'fb')T.tak[s].forEach(tegnDel);T.topp.forEach(tegnDel);
    if(T.roeyk&&o.roeyk!==false){const s0=vis(T.roeyk);for(let i=0;i<7;i++){const f=(t*.22+i/7)%1;flekk([s0[0]+(Math.sin(t+i*2)*.14*f+f*.55)*sk,s0[1]-f*sk*1.15],sk*(.2+f*.42),'#c3ccd6',.5*(1-f)*Math.min(1,f*6))}}
  }
  if(o.sno)for(let i=0;i<46;i++){const f=(t*(.07+.05*tf(i+9))+tf(i))%1,x=W*(.12+.76*tf(i+60))+Math.sin(t*.9+i)*W*.012,y=H*(.04+.84*f);g.globalAlpha=.9*Math.min(1,f*8,(1-f)*8);g.fillStyle='#ffffff';g.strokeStyle='#9fb9d6';g.lineWidth=W*.0012;g.beginPath();g.arc(x,y,W*(.0035+.0035*tf(i+30)),0,7);g.fill();g.stroke();g.globalAlpha=1}
}
let antall=0;
window.HUS3D={liste:Object.entries(HUS).map(([id,h])=>({id,navn:h.navn})),tegn,
  // Snurrer en modell på et canvas til stopp() kalles, med rundt 30 bilder i sekundet og bare når den er synlig. Rolig modus: står stille på skrå.
  snurr(cv,id,o={}){let on=true,sett=true,t0=performance.now(),sist=-99,rf,ny=antall++%2*16;const rolig=o.rolig??matchMedia('(prefers-reduced-motion: reduce)').matches,fart=o.fart??.5,
    io=window.IntersectionObserver&&new IntersectionObserver(l=>{sett=l[l.length-1].isIntersecting});io?.observe(cv);
    const steg=n=>{if(!on)return;const t=(n-t0)/1000;if(rolig||n-sist>30&&sett&&!document.hidden){sist=n+ny;ny=0;tegn(cv,cv.dataset.hus||id,rolig?-.6:-.6+t*fart,rolig?0:t,o)}if(!rolig)rf=requestAnimationFrame(steg)};rf=requestAnimationFrame(steg);
    return{stopp(){on=false;cancelAnimationFrame(rf);io?.disconnect()},bytt(n){cv.dataset.hus=n;if(rolig)tegn(cv,n,-.6,0,o)}}}};
}
