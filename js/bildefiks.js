// Bildeforbedring når et bilde av pynten lagres. Alt skjer på enheten, og bare hele bildet justeres:
// lys (nivåer og gamma), hvitbalanse på de grå og hvite flatene, og litt skarphet. Selve gjenstanden endres ikke,
// så riper, skår og hull blir stående. Rød pynt beskyttes ved at sterke farger ikke teller med i hvitbalansen.
function bildeFiks(src){
 const w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0);
 let im;try{im=x.getImageData(0,0,w,h)}catch{return{c:src,endret:false,hva:[]}}
 const d=im.data,hist=new Uint32Array(256);let gr=0,gg=0,gb=0,gn=0,n=0;
 for(let i=0;i<d.length;i+=16){const r=d[i],g=d[i+1],b=d[i+2],l=(r*.299+g*.587+b*.114)|0,mx=Math.max(r,g,b),mn=Math.min(r,g,b);hist[l]++;n++;
  if(l>45&&l<235&&mx-mn<mx*.22){gr+=r;gg+=g;gb+=b;gn++}}
 if(n<50)return{c:src,endret:false,hva:[]};
 const del=p=>{let s=0;const t=n*p;for(let v=0;v<256;v++){s+=hist[v];if(s>=t)return v}return 255};
 // Nivåer: svart- og hvitpunkt, men aldri mer enn at bildet fortsatt ser naturlig ut
 let lo=Math.min(del(.004),24),hi=Math.max(del(.996),165);if(hi-lo<80||(lo<=20&&hi>=240)){lo=0;hi=255} // små utslag røres ikke
 // Hvitbalanse ut fra nøytrale flater (grå, hvite, beige). Trengs minst 6 % slike flater, og justeringen er dempet.
 let k=[1,1,1];const hva=[];
 if(gn>n*.06){const m=[gr/gn,gg/gn,gb/gn],s=(m[0]+m[1]+m[2])/3;k=m.map(v=>1+(Math.min(1.14,Math.max(.88,s/v))-1)*.65);if(Math.max(...k.map(v=>Math.abs(v-1)))<.015)k=[1,1,1];else hva.push('fargene')}
 // Lysstyrke: middel etter nivåene, så gamma mot et behagelig middel (aldri mørkere)
 let sum=0;for(let v=0;v<256;v++)sum+=hist[v]*Math.min(1,Math.max(0,(v-lo)/(hi-lo)));const mid=Math.max(.02,sum/n);
 let ga=1;if(mid<.42)ga=Math.max(.7,Math.log(.47)/Math.log(mid));
 // Bare mørke bilder lysnes; lyse bilder med hvit bakgrunn får være som de er
 if(ga<.97||hi<240)hva.unshift('lyset');if(lo>0)hva.push('kontrasten');
 // Lyset justeres på lysstyrken alene, og fargekanalene skaleres likt, så fargetonen og metningen i pynten beholdes
 const lut=new Float32Array(256);for(let v=0;v<256;v++)lut[v]=255*Math.pow(Math.min(1,Math.max(0,(v-lo)/(hi-lo))),ga);
 for(let i=0;i<d.length;i+=4){const r=d[i]*k[0],g=d[i+1]*k[1],b=d[i+2]*k[2],l=r*.299+g*.587+b*.114,f=l>.5?lut[Math.min(255,l|0)]/l:0;d[i]=r*f;d[i+1]=g*f;d[i+2]=b*f}
 // Litt skarphet (uskarp maske 3×3) som hopper over svake forskjeller, så støy ikke blir forsterket
 const o=new Uint8ClampedArray(d),W=w*4;let sk=0;
 for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++){const p=y*W+xx*4;for(let j=0;j<3;j++){const q=p+j,b=(o[q-W-4]+o[q-W]+o[q-W+4]+o[q-4]+o[q]+o[q+4]+o[q+W-4]+o[q+W]+o[q+W+4])/9,e=o[q]-b;if(e>3||e<-3){d[q]=o[q]+e*.45;sk++}}}
 if(!hva.length)return{c:src,endret:false,hva}; // skarphet alene er ikke verdt en ny versjon
 if(sk>w*h*.06)hva.push('skarpheten');
 x.putImageData(im,0,0);return{c,endret:true,hva};
}
