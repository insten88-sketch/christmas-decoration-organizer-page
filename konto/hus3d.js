{ // Julehus i 3D for «Min heim»: lavpolygon-modeller tegnet på canvas 2D, uten bibliotek og uten bakgrunn.
// Hver modell er en liste med konvekse deler. Delene tegnes bakerst først, og hver flate har dekor (vinduer, dør, krans).
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(c,k)=>`rgb(${c.map(v=>Math.round(Math.min(255,v*k))).join(',')})`;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],kryss=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
// Konveks del: punkter + flater (indekser mot klokka sett utenfra). Flate: {p:[...], f:farge, d:[dekor], ramme:[a,b,d]}
const del=(pts,flater,grp=0)=>({pts,flater,grp});
// Boks med flater i rekkefølge: foran(z+), høyre(x+), bak(z-), venstre(x-), topp, bunn
function boks(x0,y0,z0,x1,y1,z1,f,d={},grp){
  const P=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]];
  const F=[[0,1,2,3,'f'],[1,4,7,2,'h'],[4,5,6,7,'b'],[5,0,3,6,'v'],[3,2,7,6,'t'],[5,4,1,0,'u']];
  return del(P,F.map(([a,b,c,e,k])=>({p:[a,b,c,e],f:typeof f==='string'?f:(f[k]||f.s),d:d[k]||[]})),grp);
}
// Husropp med saltak: møne langs x. Gavlene (venstre/høyre) er femkanter.
function kropp(w,d,h,rh,f,dek={},x=0,z=0,grp){
  const a=w/2,b=d/2,P=[[x-a,0,z+b],[x+a,0,z+b],[x+a,h,z+b],[x-a,h,z+b],[x+a,0,z-b],[x-a,0,z-b],[x-a,h,z-b],[x+a,h,z-b],[x-a,h+rh,z],[x+a,h+rh,z]];
  return del(P,[{p:[0,1,2,3],f,d:dek.f||[]},{p:[1,4,7,9,2],f,d:dek.h||[],ramme:[1,4,2]},{p:[4,5,6,7],f,d:dek.b||[]},{p:[5,0,3,8,6],f,d:dek.v||[],ramme:[5,0,6]},{p:[2,9,8,3],f},{p:[7,6,8,9],f}],grp);
}
// Takflate som tykk plate med snø på toppen. side=1 foran, -1 bak.
function tak(w,d,h,rh,side,o={}){
  const{ov=.5,tykk=.28,sno=.32,farge='#3a3533',x=0,z=0,lys}=o,a=w/2+ov,run=d/2+ov,k=rh/(d/2),y0=h-ov*k,ze=z+side*run,zr=z;
  const n=nrm([0,run,side*(rh+ov*k)]);const L=(p,t)=>[p[0]+n[0]*t,p[1]+n[1]*t,p[2]+n[2]*t];
  const q=[[x-a,y0,ze],[x+a,y0,ze],[x+a,h+rh,zr],[x-a,h+rh,zr]],u=q.map(p=>L(p,tykk)),s=u.map(p=>L(p,sno));
  const P=[...q,...u],S=[...u,...s],ord=side>0?[0,1,2,3]:[1,0,3,2];
  const plate=del(P,flatePar(ord,farge,farge),2),snø=del(S,flatePar(ord,'#f4f7fb','#e8eef5'),3);
  if(lys)snø.lys={a:s[ord[0]],b:s[ord[1]],fra:q[ord[0]],n:side};
  return[plate,snø];
}
// 8 punkter (4 nede, 4 oppe) med samme rekkefølge → konveks plate
function flatePar(o,topp,kant){const[a,b,c,d]=o;return[{p:[a+4,b+4,c+4,d+4],f:topp},{p:[d,c,b,a],f:kant,under:1},{p:[a,b,b+4,a+4],f:kant},{p:[b,c,c+4,b+4],f:kant},{p:[c,d,d+4,c+4],f:kant},{p:[d,a,a+4,d+4],f:kant}]}
function pipe(x,z,y0,h,f='#8a4a3a'){return[boks(x-.35,y0,z-.35,x+.35,y0+h,z+.35,f,{},4),boks(x-.45,y0+h,z-.45,x+.45,y0+h+.25,z+.45,'#f4f7fb',{},4)]}
function tre(x,z,s=1,stjerne=true){
  const D=[],n=7;let y=0;
  D.push(boks(x-.2*s,0,z-.2*s,x+.2*s,.8*s,z+.2*s,'#5c3a26',{},1));
  for(const[r,h]of[[1.3,1.5],[1,1.3],[.7,1.2]]){const b=[],tp=[x,(y+h+.6)*s,z],P=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;P.push([x+Math.cos(t)*r*s,(y+.5)*s,z+Math.sin(t)*r*s])}
    const F=[];for(let i=0;i<n;i++)F.push({p:[i,n,(i+1)%n].reverse(),f:i%2?'#1f5e48':'#2a6e55'});F.push({p:[...Array(n).keys()],f:'#173f31'});D.push(del([...P,tp],F,1));y+=h*.62}
  const t=D.at(-1);t.lyspunkt=[...Array(n).keys()].map(i=>({p:t.pts[i],f:['#f0bf6d','#ff847b','#8ccfb0'][i%3]}));
  if(stjerne)t.stjerne=t.pts[n];
  return D;
}
// Dekor i flatens egne koordinater (u bortover, v oppover, 0–1)
const V=(u0,v0,u1,v1,o={})=>({t:'vindu',r:[u0,v0,u1,v1],...o}),R=(u0,v0,u1,v1,f)=>({t:'rekt',r:[u0,v0,u1,v1],f}),K=(u,v,r)=>({t:'krans',u,v,r});
const hjorner=f=>[R(0,0,.05,1,f),R(.95,0,1,1,f)];
// ---- De seks husene
const HUS={
  bolig1:{navn:'Hvitt bolighus',bygg(){const w=8,d=6,h=5,rh=2.6,v=[...hjorner('#ffffff')];
    const front=[...v,V(.1,.15,.26,.42),V(.74,.15,.9,.42),R(.43,0,.57,.5,'#b3231c'),K(.5,.4,.035),V(.1,.6,.26,.86),V(.42,.6,.58,.86),V(.74,.6,.9,.86)];
    const gavl=[V(.2,.12,.4,.42),V(.6,.12,.8,.42),V(.2,.58,.4,.86),V(.6,.58,.8,.86),V(.44,1.06,.56,1.24,{rund:1})];
    return[kropp(w,d,h,rh,'#ece6da',{f:front,b:[...v,V(.15,.15,.3,.42),V(.7,.15,.85,.42),V(.15,.6,.3,.86),V(.7,.6,.85,.86)],h:gavl,v:gavl}),...tak(w,d,h,rh,1,{lys:1}),...tak(w,d,h,rh,-1),...pipe(1.6,0,h+rh,1.1),...tre(5.4,2.6,.9)]}},
  bolig2:{navn:'Gult bolighus',bygg(){const w=7.5,d=6,h=4.8,rh=2.4,v=hjorner('#f6f1e4');
    const front=[...v,V(.08,.16,.24,.44),V(.76,.16,.92,.44),R(.42,0,.58,.52,'#1f5e48'),K(.5,.42,.035),V(.12,.62,.3,.88),V(.7,.62,.88,.88),V(.42,.62,.58,.88)];
    const gavl=[V(.3,.18,.7,.42),V(.3,.6,.7,.86),V(.43,1.05,.57,1.22,{rund:1})];
    return[kropp(w,d,h,rh,'#d9a441',{f:front,b:[...v,V(.2,.2,.4,.44),V(.6,.2,.8,.44),V(.2,.62,.4,.88),V(.6,.62,.8,.88)],h:gavl,v:gavl}),...tak(w,d,h,rh,1,{farge:'#7a2e22',lys:1}),...tak(w,d,h,rh,-1,{farge:'#7a2e22'}),...pipe(-1.8,0,h+rh,1),
      boks(-1.6,0,3,1.6,.35,4.2,'#efe7d6',{},0),boks(-1.6,2.2,3.1,1.6,2.45,4.4,{s:'#7a2e22',t:'#f4f7fb'},{},5),boks(-1.5,.35,4,-1.3,2.2,4.2,'#f6f1e4',{},5),boks(1.3,.35,4,1.5,2.2,4.2,'#f6f1e4',{},5),...tre(-4.4,2.4,.8)]}},
  hytte1:{navn:'Tømmerhytte',bygg(){const w=7,d=5,h=2.7,rh=1.9,stokk=[...Array(9)].map((_,i)=>R(0,i/9+.02,1,i/9+.045,'#3e2718'));
    const front=[...stokk,V(.12,.32,.3,.72,{kryss:1}),V(.7,.32,.88,.72,{kryss:1}),R(.42,0,.58,.8,'#6b3f22'),K(.5,.66,.04)];
    const gavl=[...stokk,V(.38,.35,.62,.72,{kryss:1})];
    return[kropp(w,d,h,rh,'#6a4630',{f:front,b:[...stokk,V(.4,.35,.6,.72,{kryss:1})],h:gavl,v:gavl}),...tak(w,d,h,rh,1,{farge:'#4a5a3a',tykk:.35,sno:.55,ov:.7,lys:1}),...tak(w,d,h,rh,-1,{farge:'#4a5a3a',tykk:.35,sno:.55,ov:.7}),...pipe(-1.9,0,h+rh,.9,'#8d8a84'),
      boks(3.9,0,-1.4,4.7,1.1,1.4,{s:'#8a5a34',t:'#f4f7fb',h:'#a87445',v:'#a87445'},{h:[...Array(4)].map((_,i)=>K(.2+i*.2,.5,.08))},0),...tre(-5,1.8,.95),...tre(-4.2,-2,.7,false)]}},
  hytte2:{navn:'Fjellhytte',bygg(){const w=5.6,d=5.4,h=2.3,rh=3.6,v=hjorner('#ffffff');
    const gavl=[...v,{t:'glass',pts:[[.18,.12],[.82,.12],[.82,.9],[.5,1.5],[.18,.9]]},R(.49,.12,.51,1.45,'#ffffff'),R(.18,.62,.82,.65,'#ffffff')];
    const side=[...v,V(.2,.3,.36,.7,{kryss:1}),V(.64,.3,.8,.7,{kryss:1})];
    return[kropp(w,d,h,rh,'#a3271f',{h:gavl,v:[...v,R(.4,0,.6,.75,'#5c1813'),K(.5,.62,.05)],f:side,b:side}),...tak(w,d,h,rh,1,{farge:'#2b2b2e',lys:1}),...tak(w,d,h,rh,-1,{farge:'#2b2b2e',lys:1}),...pipe(-1,0,h+rh,.8,'#6f6a66'),
      boks(3.05,0,1.2,3.15,2.2,1.32,'#d03a2f',{},0),boks(3.05,0,1.5,3.15,2.25,1.62,'#2f8a5c',{},0),...tre(4.6,-2.2,.9)]}},
  smaa1:{navn:'Rød enebolig',bygg(){const w=6.4,d=5.2,h=3.2,rh=2.5,v=hjorner('#ffffff');
    const front=[...v,V(.1,.22,.28,.62,{kryss:1}),V(.72,.22,.9,.62,{kryss:1}),R(.42,0,.58,.68,'#f4f1ec'),R(.44,.02,.56,.64,'#3a5f8a'),K(.5,.56,.045)];
    const gavl=[...v,V(.2,.22,.4,.62,{kryss:1}),V(.6,.22,.8,.62,{kryss:1}),V(.4,.95,.6,1.25,{kryss:1})];
    return[kropp(w,d,h,rh,'#b3231c',{f:front,b:[...v,V(.3,.22,.48,.62,{kryss:1}),V(.6,.22,.78,.62,{kryss:1})],h:gavl,v:gavl}),...tak(w,d,h,rh,1,{farge:'#2f2a28',lys:1}),...tak(w,d,h,rh,-1,{farge:'#2f2a28'}),...pipe(1.2,0,h+rh,.9),
      boks(-.9,2.25,2.6,.9,2.45,3.6,{s:'#2f2a28',t:'#f4f7fb'},{},5),...tre(4.3,2,.8)]}},
  smaa2:{navn:'Sveitservilla',bygg(){const w=6,d=5,h=3,rh=2,v=hjorner('#fbf7ee'),bord=[...Array(12)].map((_,i)=>({t:'tagg',u:i/12,w:1/12}));
    const front=[...v,V(.1,.24,.27,.64,{kryss:1}),V(.73,.24,.9,.64,{kryss:1}),R(.42,0,.58,.7,'#8e3b2e'),K(.5,.58,.045),...bord];
    const gavl=[...v,V(.3,.24,.7,.64,{kryss:1}),V(.43,.95,.57,1.25,{rund:1})];
    return[kropp(w,d,h,rh,'#7fa7a0',{f:front,b:[...v,V(.3,.24,.7,.64,{kryss:1}),...bord],h:gavl,v:gavl}),...tak(w,d,h,rh,1,{farge:'#5c3a3a',lys:1}),...tak(w,d,h,rh,-1,{farge:'#5c3a3a'}),...pipe(-1.2,0,h+rh,.8,'#a0523d'),
      kropp(2.6,3.6,2.2,1.2,'#6d948d',{f:[V(.3,0,.7,.6,{port:1})],h:[V(.3,.3,.7,.62,{kryss:1})]},4.3,.4,0),...tak(2.6,3.6,2.2,1.2,1,{farge:'#5c3a3a',x:4.3,z:.4,ov:.3}),...tak(2.6,3.6,2.2,1.2,-1,{farge:'#5c3a3a',x:4.3,z:.4,ov:.3}),...tre(-4,2,.75)]}}
};
// ---- Tegning
const cache={};
function modell(id){return cache[id]??=(()=>{const D=(HUS[id]||HUS.bolig1).bygg();let r=0,top=0;for(const d of D)for(const p of d.pts){r=Math.max(r,Math.hypot(p[0],p[2]));top=Math.max(top,p[1])}return{D,r,top}})()}
const LYS=nrm([-.55,.75,.55]);
function tegn(cv,id,vinkel,t=0,o={}){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height,{D,r,top}=modell(id),el=o.hoyde??.42,ce=Math.cos(el),se=Math.sin(el),cv_=Math.cos(vinkel),sv=Math.sin(vinkel);
  const sk=Math.min(W/(2.25*r),H/(top*ce+r*se*2+.6)*.98),cx=W/2,cy=H*.5+(top*ce-r*se)*sk*.5,Dk=r*6;
  const vis=p=>{const x=p[0]*cv_+p[2]*sv,z=-p[0]*sv+p[2]*cv_,y=p[1]*ce-z*se,zz=p[1]*se+z*ce,s=Dk/(Dk-zz);return[cx+x*s*sk,cy-y*s*sk,zz]};
  const rot=n=>{const x=n[0]*cv_+n[2]*sv,z=-n[0]*sv+n[2]*cv_;return[x,n[1]*ce-z*se,n[1]*se+z*ce]};
  g.clearRect(0,0,W,H);
  // myk skygge under huset
  const sg=g.createRadialGradient(cx,cy,0,cx,cy,r*sk*1.05);sg.addColorStop(0,'rgba(20,30,40,.28)');sg.addColorStop(1,'rgba(20,30,40,0)');g.save();g.translate(cx,cy);g.scale(1,se*1.1);g.translate(-cx,-cy);g.fillStyle=sg;g.beginPath();g.arc(cx,cy,r*sk*1.05,0,7);g.fill();g.restore();
  const deler=D.map(d=>{const S=d.pts.map(vis);let z=0;for(const p of S)z+=p[2];return{d,S,z:z/S.length}}).sort((a,b)=>a.d.grp-b.d.grp||a.z-b.z);
  // del 0-1 (bakke-ting) sorteres sammen etter dybde; tak og pipe tegnes etter kroppen
  const ord=[...deler.filter(x=>x.d.grp<=1).sort((a,b)=>a.z-b.z),...deler.filter(x=>x.d.grp>1).sort((a,b)=>a.d.grp===b.d.grp||a.d.grp>3||b.d.grp>3?a.z-b.z+(a.d.grp>3)*1e3-(b.d.grp>3)*1e3:a.z-b.z)];
  const glod=[];
  for(const{d,S}of ord){
    for(const fl of d.flater){
      const P=fl.p.map(i=>d.pts[i]),n=rot(nrm(kryss(sub(P[1],P[0]),sub(P[P.length-1],P[0])))),c=fl.p.map(i=>S[i]);
                  if(n[2]<-.02||fl.under)continue;
      const lys=.66+.42*Math.max(0,n[0]*LYS[0]+n[1]*LYS[1]+n[2]*LYS[2]),b=rgb(fl.f);
      g.beginPath();c.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=mix(b,lys);g.fill();g.strokeStyle=mix(b,lys*.82);g.lineWidth=Math.max(.6,sk*.03);g.stroke();
      if(fl.d?.length)dekor(g,fl,d,vis,lys,sk,t,glod);
    }
    if(d.lys){const{a,b,n}=d.lys,nn=rot([0,0,n]);if(nn[2]>-.2)for(let i=0;i<=14;i++){const f=i/14,p=vis([a[0]+(b[0]-a[0])*f,a[1]-.18+Math.sin(f*Math.PI*7)*.06,a[2]+(b[2]-a[2])*f]);glod.push([p,['#ff847b','#f0bf6d','#8ccfb0','#fff3c4'][i%4],.5+.5*Math.sin(t*3+i*1.7)])}}
    if(d.lyspunkt)for(const[i,l]of d.lyspunkt.entries())glod.push([vis(l.p),l.f,.5+.5*Math.sin(t*2.4+i*2.1)])
    if(d.stjerne){const p=vis(d.stjerne);glod.push([[p[0],p[1]-sk*.25,p[2]],'#ffd77a',1,1])}
    // lys og stjerner tegnes rett etter sin del, så huset skjuler dem som står bak
    for(const[p,f,k,stj]of glod.splice(0)){g.save();g.shadowColor=f;g.shadowBlur=sk*(stj?.9:.45)*(.6+k*.6);g.fillStyle=f;g.globalAlpha=stj?1:.55+k*.45;if(stj){stjerne(g,p[0],p[1],sk*.32)}else{g.beginPath();g.arc(p[0],p[1],Math.max(1.1,sk*.07),0,7);g.fill()}g.restore()}
  }
  // røyk fra pipa
  if(o.roeyk!==false){const pp=D.filter(d=>d.grp===4&&d.flater.length===6);if(pp.length){const tp=pp[pp.length-1].pts,mid=[(tp[0][0]+tp[1][0])/2,Math.max(...tp.map(p=>p[1]))+.1,(tp[0][2]+tp[4][2])/2],s0=vis(mid);
    for(let i=0;i<6;i++){const f=((t*.25+i/6)%1),x=s0[0]+Math.sin(t+i*2)*sk*.25*f+f*sk*.6,y=s0[1]-f*sk*2.6;g.fillStyle=`rgba(196,204,212,${.4*(1-f)})`;g.beginPath();g.arc(x,y,sk*(.18+f*.45),0,7);g.fill()}}}
}
function stjerne(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
function dekor(g,fl,d,vis,lys,sk,t,glod){
  const P=fl.p.map(i=>d.pts[i]),[a,b,e]=fl.ramme?fl.ramme.map(i=>d.pts[i]):[P[0],P[1],P[3]];
  const U=sub(b,a),Vv=sub(e,a),pt=(u,v)=>vis([a[0]+U[0]*u+Vv[0]*v,a[1]+U[1]*u+Vv[1]*v,a[2]+U[2]*u+Vv[2]*v]);
  const poly=(L,f)=>{g.beginPath();L.forEach(([u,v],i)=>{const p=pt(u,v);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.fillStyle=f;g.fill()};
  const rekt=([u0,v0,u1,v1])=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],lyst=s=>mix(rgb(s),lys);
  for(const x of fl.d){
    if(x.t==='rekt')poly(rekt(x.r),lyst(x.f));
    else if(x.t==='tagg'){const v=1.0,L=[[x.u,v],[x.u+x.w,v],[x.u+x.w/2,v-.06]];poly(L,lyst('#fbf7ee'))}
    else if(x.t==='krans'){const c=pt(x.u,x.v),q=pt(x.u+x.r,x.v),rx=Math.hypot(q[0]-c[0],q[1]-c[1]);g.strokeStyle=mix([31,94,72],lys*1.1);g.lineWidth=Math.max(1.5,rx*.55);g.beginPath();g.ellipse(c[0],c[1],rx,rx*1.05,0,0,7);g.stroke();g.fillStyle='#d03a2f';g.beginPath();g.arc(c[0],c[1]+rx*.9,Math.max(1,rx*.35),0,7);g.fill()}
    else if(x.t==='glass'){poly(x.pts.map(([u,v])=>[u-.03,v-.03]),lyst('#ffffff'));const gr=g.createLinearGradient(...pt(.5,1.4).slice(0,2),...pt(.5,.1).slice(0,2));gr.addColorStop(0,'#ffcf6e');gr.addColorStop(1,'#ff9f43');g.save();g.shadowColor='#ffbf5e';g.shadowBlur=sk*.8;poly(x.pts,gr);g.restore()}
    else if(x.t==='vindu'){const[u0,v0,u1,v1]=x.r,du=(u1-u0)*.14,dv=(v1-v0)*.1;
      if(x.port){poly(rekt(x.r),lyst('#e9e4da'));for(let i=1;i<4;i++)poly(rekt([u0,v0+(v1-v0)*i/4-.008,u1,v0+(v1-v0)*i/4+.008]),lyst('#bdb6a8'));continue}
      poly(rekt([u0-du*.4,v0-dv*.4,u1+du*.4,v1+dv*.4]),lyst('#fbfaf6'));
      const gr=g.createLinearGradient(...pt(u0,v1).slice(0,2),...pt(u0,v0).slice(0,2));gr.addColorStop(0,'#ffe29a');gr.addColorStop(1,'#ffb347');
      g.save();g.shadowColor='#ffc46b';g.shadowBlur=sk*.5;poly(rekt([u0,v0,u1,v1]),gr);g.restore();
      if(x.kryss||!x.rund){const lw=(u1-u0)*.08,lv=(v1-v0)*.06;poly(rekt([(u0+u1)/2-lw/2,v0,(u0+u1)/2+lw/2,v1]),lyst('#fbfaf6'));poly(rekt([u0,(v0+v1)/2-lv/2,u1,(v0+v1)/2+lv/2]),lyst('#fbfaf6'))}
    }
  }
}
window.HUS3D={liste:Object.entries(HUS).map(([id,h])=>({id,navn:h.navn})),tegn,
  // Snurrer en modell på et canvas til stopp() kalles. Rolig modus: står stille på skrå.
  snurr(cv,id,o={}){let on=true,t0=performance.now(),rf;const rolig=o.rolig??matchMedia('(prefers-reduced-motion: reduce)').matches,fart=o.fart??.5;
    const steg=n=>{if(!on)return;const t=(n-t0)/1000;if(!document.hidden)tegn(cv,cv.dataset.hus||id,rolig?-.6:-.6+t*fart,rolig?0:t,o);if(!rolig)rf=requestAnimationFrame(steg)};rf=requestAnimationFrame(steg);
    return{stopp(){on=false;cancelAnimationFrame(rf)},bytt(n){cv.dataset.hus=n;if(rolig)tegn(cv,n,-.6,0,o)}}}};
}
