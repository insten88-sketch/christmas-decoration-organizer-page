// Produktbilde: tingen klippes ut av bildet og settes på en rolig, lys bakgrunn med skygge. Alt skjer på enheten.
// Ingenting tegnes eller diktes opp: pikslene er fra brukerens eget bilde (lyset er justert i bildefiks.js), så skår og riper synes fortsatt.
// Blir utklippet usikkert (glass, duker, ting som er kuttet av bildekanten), vises utsnittet i en hvit ramme i stedet.
const PB_S=720;
// Skiller tingen fra bakgrunnen: to fargemodeller (innenfor og utenfor ramma) og en minste-kutt langs kantene, som i GrabCut.
// d: RGBA, w×h: størrelse, r: [x0,y0,x1,y1] rundt tingen. Gir en maske med 1 der tingen er.
function pbMaske(d,w,h,r){
 const n=w*h,inne=new Uint8Array(n),m=new Uint8Array(n);
 for(let y=r[1];y<r[3];y++)for(let x=r[0];x<r[2];x++)inne[y*w+x]=m[y*w+x]=1;
 const K=5,modell=v=>{ // k-middel og så gjennomsnitt, spredning og vekt per fargegruppe
  let P=[];for(let i=0;i<n;i++)if(m[i]===v)P.push(i);if(P.length<K*4)return null;if(P.length>6000){const s=P.length/6000;P=Array.from({length:6000},(_,i)=>P[i*s|0])}
  const L=i=>d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;const o=P.slice().sort((a,b)=>L(a)-L(b)),c=Array.from({length:K},(_,k)=>{const i=o[(k+.5)/K*o.length|0]*4;return[d[i],d[i+1],d[i+2]]}),g=new Uint8Array(P.length);
  for(let t=0;t<6;t++){const s=c.map(()=>[0,0,0,0]);P.forEach((p,j)=>{let b=1e9,bi=0;for(let k=0;k<K;k++){const a=d[p*4]-c[k][0],e=d[p*4+1]-c[k][1],f=d[p*4+2]-c[k][2],q=a*a+e*e+f*f;if(q<b){b=q;bi=k}}g[j]=bi;const u=s[bi];u[0]+=d[p*4];u[1]+=d[p*4+1];u[2]+=d[p*4+2];u[3]++});s.forEach((u,k)=>{if(u[3])c[k]=[u[0]/u[3],u[1]/u[3],u[2]/u[3]]})}
  return c.map((u,k)=>{let N=0;const C=[0,0,0,0,0,0];P.forEach((p,j)=>{if(g[j]!==k)return;N++;const a=d[p*4]-u[0],e=d[p*4+1]-u[1],f=d[p*4+2]-u[2];C[0]+=a*a;C[1]+=a*e;C[2]+=a*f;C[3]+=e*e;C[4]+=e*f;C[5]+=f*f});if(N<4)return null;
   const[a,b,e,f,s,q]=C.map((v,i)=>v/N+(i===0||i===3||i===5?12:0)),A=f*q-s*s,B=e*s-b*q,D=b*s-e*f,det=a*A+b*B+e*D;
   return{u,I:[A/det,B/det,D/det,(a*q-e*e)/det,(b*e-a*s)/det,(a*f-b*b)/det],v:N/P.length/Math.sqrt(det)}}).filter(Boolean)};
 const kost=(M,i)=>{let s=0;const R=d[i*4],G=d[i*4+1],B=d[i*4+2];for(const{u,I,v}of M){const a=R-u[0],b=G-u[1],c=B-u[2];s+=v*Math.exp(-.5*(a*a*I[0]+b*b*I[3]+c*c*I[5]+2*(a*b*I[1]+a*c*I[2]+b*c*I[4])))}return-Math.log(s+1e-30)};
 // Kanter: billig å klippe der fargen skifter, dyrt der den er jevn
 const DX=[1,0,1,-1],DY=[0,1,1,1],O=[1,w,w+1,w-1],gyldig=(x,y,k)=>x+DX[k]>=0&&x+DX[k]<w&&y+DY[k]<h,df=(i,j)=>{const a=d[i*4]-d[j*4],b=d[i*4+1]-d[j*4+1],c=d[i*4+2]-d[j*4+2];return a*a+b*b+c*c};
 let sum=0,ant=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let k=0;k<4;k++)if(gyldig(x,y,k)){sum+=df(y*w+x,y*w+x+O[k]);ant++}
 const beta=1/(2*sum/ant+1e-6),kant=[0,1,2,3].map(()=>new Float32Array(n));for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let k=0;k<4;k++)if(gyldig(x,y,k)){const i=y*w+x;kant[k][i]=50*Math.exp(-beta*df(i,i+O[k]))/(k>1?Math.SQRT2:1)}
 const OO=[1,w,w+1,w-1,-1,-w,-w-1,1-w],niv=new Int32Array(n),ko=new Int32Array(n),pek=new Uint8Array(n),sti=new Int32Array(n),ret=new Uint8Array(n);
 for(let runde=0;runde<4;runde++){
  const F=modell(1),B=modell(0);if(!F||!B)return null;
  const e=new Float32Array(n),c=OO.map(()=>new Float32Array(n));
  for(let i=0;i<n;i++)e[i]=inne[i]?Math.max(-400,Math.min(400,kost(B,i)-kost(F,i))):-1e6;
  for(let k=0;k<4;k++)for(let i=0;i<n;i++)if(kant[k][i]){c[k][i]=kant[k][i];c[k+4][i+O[k]]=kant[k][i]}
  for(let fase=0;fase<400;fase++){ // Dinic: lag for lag fra tingen (e>0) mot bakgrunnen (e<0)
   niv.fill(-1);let a=0,b=0,mal=0;for(let i=0;i<n;i++)if(e[i]>1e-3){niv[i]=0;ko[b++]=i}
   while(a<b){const i=ko[a++];if(mal&&niv[i]>=mal)break;for(let k=0;k<8;k++)if(c[k][i]>1e-3){const j=i+OO[k];if(niv[j]<0){niv[j]=niv[i]+1;ko[b++]=j;if(e[j]<-1e-3&&!mal)mal=niv[j]}}}
   if(!mal)break;pek.fill(0);
   for(let q=0;q<b&&niv[ko[q]]===0;q++){const s=ko[q];while(e[s]>1e-3){
     let t=0,i=s;sti[0]=s;let fant=false;
     for(;;){if(e[i]<-1e-3&&i!==s){fant=true;break}let g=false;for(;pek[i]<8;pek[i]++){const k=pek[i],j=i+OO[k];if(c[k][i]>1e-3&&niv[j]===niv[i]+1){ret[t]=k;sti[++t]=j;i=j;g=true;break}}if(!g){if(!t)break;i=sti[--t];pek[i]++}}
     if(!fant)break;let f=Math.min(e[s],-e[i]);for(let p=0;p<t;p++)f=Math.min(f,c[ret[p]][sti[p]]);for(let p=0;p<t;p++){c[ret[p]][sti[p]]-=f;c[(ret[p]+4)%8][sti[p+1]]+=f}e[s]-=f;e[i]+=f}}
  }
  // Det som fortsatt nås fra tingen, er tingen
  m.fill(0);let a=0,b=0;for(let i=0;i<n;i++)if(e[i]>1e-3){m[i]=1;ko[b++]=i}while(a<b){const i=ko[a++];for(let k=0;k<8;k++)if(c[k][i]>1e-3){const j=i+OO[k];if(!m[j]){m[j]=1;ko[b++]=j}}}
 }
 // Største sammenhengende del pluss deler som er minst en åttedel så store, og hull tettes
 const del=new Int32Array(n).fill(-1),st=[],flom=(v,i0)=>{let a=0,b=0;ko[b++]=i0;del[i0]=st.length;let kantK=false;while(a<b){const i=ko[a++],x=i%w,y=i/w|0;if(!x||!y||x===w-1||y===h-1)kantK=true;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,j=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&m[j]===v&&del[j]<0){del[j]=st.length;ko[b++]=j}}}st.push({v,s:b,kantK})};
 for(let i=0;i<n;i++)if(del[i]<0)flom(m[i],i);const mx=Math.max(0,...st.filter(s=>s.v).map(s=>s.s));
 for(let i=0;i<n;i++){const s=st[del[i]];m[i]=s.v?+(s.s>=mx/8):+(!s.kantK&&s.s<mx*.02)}
 return m;
}
// Hvor trygt er utklippet? Nei når masken er nesten tom, fyller hele ramma, eller er kuttet av kanten på bildet
function pbTrygg(m,w,h,r,kutt){
 let s=0,o=0,x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){s++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x<w-1&&!m[y*w+x+1])o++;if(x&&!m[y*w+x-1])o++;if(y<h-1&&!m[y*w+x+w])o++;if(y&&!m[y*w+x-w])o++}
 const B=r[2]-r[0],H=r[3]-r[1],fyll=s/(B*H),takk=o/(2*(x1-x0+y1-y0+2)||1);
 return{ok:!kutt&&fyll>.42&&fyll<.93&&x1-x0>B*.7&&y1-y0>H*.75&&takk<1.5,fyll,takk};
}
const PB_RAMME=/\b(duk|dukar|duker|gardin|løper|pledd|serviett|brikke|teppe)|(duk|gardin|gardinkappe|løper|løpar|pledd|brikker?|tepper?|servietter?)\b|glass|karaffel|lysslynge|lyslenke|girlander?/i;
// Små ting forstørres til de fyller bildet, og blir da litt uskarpe. Derfor sender linsa inn bildet i så høy oppløsning som mulig.
// src: hele bildet, b: ramma 0–1000 (eller null), navn: brukes bare til å velge stil. Gir {c: lerret, utklipp: true/false}
function produktBilde(src,b,navn=''){
 const W=src.width,H=src.height,R=b?[b[0]/1000*W,b[1]/1000*H,b[2]/1000*W,b[3]/1000*H]:[0,0,W,H],luft=b?.16*Math.max(R[2]-R[0],R[3]-R[1]):0;
 const X0=Math.max(0,R[0]-luft),Y0=Math.max(0,R[1]-luft),X1=Math.min(W,R[2]+luft),Y1=Math.min(H,R[3]+luft),lag=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 const k=Math.min(9,620/Math.max(R[2]-R[0],R[3]-R[1])),u=lag((X1-X0)*k,(Y1-Y0)*k);u.getContext('2d').drawImage(src,X0,Y0,X1-X0,Y1-Y0,0,0,u.width,u.height);
 const fin=bildeFiks(u).c,w=u.width,h=u.height,q=[(R[0]-X0)*k,(R[1]-Y0)*k,(R[2]-X0)*k,(R[3]-Y0)*k];
 const ut=lag(PB_S,PB_S),g=ut.getContext('2d');g.imageSmoothingQuality='high';
 // Bakgrunnen: en lys, varm hylle
 const v=g.createLinearGradient(0,0,0,PB_S);v.addColorStop(0,'#fbf7ef');v.addColorStop(.74,'#f0e6d6');v.addColorStop(.82,'#e6d9c5');v.addColorStop(1,'#eee3d2');g.fillStyle=v;g.fillRect(0,0,PB_S,PB_S);
 let m=null,mw,mh,trygg={ok:false};
 if(b&&!PB_RAMME.test(navn)){const s=Math.min(1,170/Math.max(w,h)),l=lag(w*s,h*s);mw=l.width;mh=l.height;const lx=l.getContext('2d',{willReadFrequently:true});lx.imageSmoothingQuality='high';lx.drawImage(u,0,0,mw,mh);
  const r=[Math.max(1,Math.floor(q[0]*s)),Math.max(1,Math.floor(q[1]*s)),Math.min(mw-1,Math.ceil(q[2]*s)),Math.min(mh-1,Math.ceil(q[3]*s))],kutt=b[0]<4||b[1]<4||b[2]>996||b[3]>996;
  if(!kutt&&r[2]-r[0]>12&&r[3]-r[1]>12)try{m=pbMaske(lx.getImageData(0,0,mw,mh).data,mw,mh,r);if(m)trygg=pbTrygg(m,mw,mh,r,kutt)}catch{m=null}}
 if(trygg.ok){
  // Masken forstørres mykt, og kanten strammes litt inn så bakgrunnen ikke skinner gjennom
  const a=lag(mw,mh),ax=a.getContext('2d'),ai=ax.createImageData(mw,mh);for(let i=0;i<m.length;i++)ai.data[i*4+3]=m[i]*255;ax.putImageData(ai,0,0);
  const t=lag(w,h),tx=t.getContext('2d',{willReadFrequently:true});tx.imageSmoothingQuality='high';tx.drawImage(a,0,0,w,h);const ti=tx.getImageData(0,0,w,h),D=ti.data;
  // Myk over omtrent én maskepiksel
  const rad=Math.max(1,Math.round(w/mw*.6)),al=new Float32Array(w*h),tm=new Float32Array(w*h);for(let i=0;i<al.length;i++)al[i]=D[i*4+3]/255;
  for(const[fra,til,st,len,per]of[[al,tm,1,w,w],[tm,al,w,h,1]])for(let z=0;z<(st===1?h:w);z++){const o=z*per;let s=0;for(let i=-rad;i<=rad;i++)s+=fra[o+Math.min(len-1,Math.max(0,i))*st];for(let i=0;i<len;i++){til[o+i*st]=s/(2*rad+1);s+=fra[o+Math.min(len-1,i+rad+1)*st]-fra[o+Math.max(0,i-rad)*st]}}
  const fx=fin.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);let x0=w,x1=0,y0=h,y1=0;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const p=Math.min(1,Math.max(0,(al[i]-.5)/.35));fx.data[i*4+3]=p*p*(3-2*p)*255;if(p>.3){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
  const z=lag(w,h);z.getContext('2d').putImageData(fx,0,0);const bw=x1-x0+1,bh=y1-y0+1,f=Math.min(1.15,540/bw,560/bh),dw=bw*f,dh=bh*f,dx=(PB_S-dw)/2,bunn=Math.min(640,360+dh/2+40);
  for(const[br,ho,ly]of[[.5,.05,.28],[.42,.022,.45]]){g.save();g.translate(PB_S/2,bunn-4);g.scale(dw*br,Math.max(8,dw*ho));const sk=g.createRadialGradient(0,0,0,0,0,1);sk.addColorStop(0,`rgba(74,52,34,${ly})`);sk.addColorStop(1,'rgba(74,52,34,0)');g.fillStyle=sk;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}
  g.drawImage(z,x0,y0,bw,bh,dx,bunn-dh,dw,dh);
 }else{
  const sw=q[2]-q[0],sh=q[3]-q[1],f=Math.min(1.15,580/sw,580/sh),dw=sw*f,dh=sh*f,x=(PB_S-dw)/2,y=(PB_S-dh)/2,p=14;
  g.save();g.shadowColor='rgba(74,52,34,.35)';g.shadowBlur=28;g.shadowOffsetY=12;g.fillStyle='#fff';g.beginPath();g.roundRect(x-p,y-p,dw+2*p,dh+2*p,16);g.fill();g.restore();
  g.save();g.beginPath();g.roundRect(x,y,dw,dh,6);g.clip();g.drawImage(fin,q[0],q[1],sw,sh,x,y,dw,dh);g.restore();
 }
 return{c:ut,utklipp:trygg.ok,trygg};
}
