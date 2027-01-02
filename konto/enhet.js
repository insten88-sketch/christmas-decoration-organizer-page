// Enheten: kjenner igjen mobil, nettbrett og PC, og tilpasser visningen på akkurat denne enheten.
// Modellen kommer fra nettleseren når den oppgir den (Chrome på Android). Ellers brukes skjermstørrelse og pekemåte. Valgene ligger bare i nettleseren.
(()=>{
const R=document.documentElement,LAGER='jp-enhet',STD={type:'auto',tett:'vanleg',navn:''};
let inn={...STD};try{inn={...STD,...JSON.parse(localStorage.getItem(LAGER)||'{}')}}catch{}
const lagre=()=>{try{localStorage.setItem(LAGER,JSON.stringify(inn))}catch{}};
if(!inn.id){inn.id=crypto.randomUUID?.()||'';lagre()}
// Modellkode → navn. Landbokstaven bak koden (SM-S942B, SM-S942U …) spiller ingen rolle.
const MODELL=[[/^SM-S942/,'Samsung Galaxy S26'],[/^SM-S947/,'Samsung Galaxy S26+'],[/^SM-S948/,'Samsung Galaxy S26 Ultra'],[/^SM-S931/,'Samsung Galaxy S25'],[/^SM-S936/,'Samsung Galaxy S25+'],[/^SM-S938/,'Samsung Galaxy S25 Ultra'],[/^SM-S921/,'Samsung Galaxy S24'],[/^SM-S926/,'Samsung Galaxy S24+'],[/^SM-S928/,'Samsung Galaxy S24 Ultra'],[/^SM-[XTP]\d/,'Samsung Galaxy Tab'],[/^SM-/,'Samsung Galaxy'],
 [/^(Lenovo )?TB370/,'Lenovo Tab P12'],[/^(Lenovo )?TB330/,'Lenovo Tab M11'],[/^(Lenovo )?TB336/,'Lenovo Idea Tab'],[/^(Lenovo )?TB361/,'Lenovo Idea Tab Plus'],[/^(Lenovo )?TB373/,'Lenovo Idea Tab Pro'],[/^(Lenovo|TB[\d-])/,'Lenovo-nettbrett'],[/^Pixel/,m=>'Google '+m],
 [/^(CPH2449|CPH2447|CPH2451|PHB110)/,'OnePlus 11'],[/^OnePlus/i,m=>m.replace(/^oneplus/i,'OnePlus')]];
const modellNavn=m=>{const x=MODELL.find(([r])=>r.test(m));return x?(typeof x[1]==='function'?x[1](m):x[1]):m||''};
const NETT=b=>/SamsungBrowser/.test(b)?'Samsung Internet':/Edg/.test(b)?'Edge':/OPR/.test(b)?'Opera':/Firefox|FxiOS/.test(b)?'Firefox':/Chrome|CriOS/.test(b)?'Chrome':/Safari/.test(b)?'Safari':'';
const mq=q=>matchMedia(q).matches,kortside=()=>Math.min(screen.width,screen.height);
function gjett(ff=[],mobil){const u=navigator.userAgent;
  if(ff.includes('Tablet')||/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1)return'nettbrett';
  if(/iPhone|iPod/.test(u))return'mobil';
  const peke=mq('(pointer:coarse)')&&!mq('(any-hover:hover)');
  if(/Android/.test(u)||mobil||peke)return kortside()>=600?'nettbrett':'mobil';
  return'pc'}
let funn={type:gjett(),modell:'',os:'',nettleser:NETT(navigator.userAgent)};
async function finn(){const u=navigator.userAgent,d=navigator.userAgentData;let h={};
  try{h=await d?.getHighEntropyValues(['model','platform','platformVersion','formFactors'])||{}}catch{}
  const kode=(h.model||(u.match(/Android [^;)]+; ([^;)]+?)(?: Build|[;)])/)||[])[1]||'').trim(),m=kode==='K'?'':kode;
  const ipad=/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1;
  funn={type:gjett(h.formFactors,d?.mobile),modell:m?modellNavn(m):ipad?'iPad':/iPhone/.test(u)?'iPhone':'',os:h.platform||(/Android/.test(u)?'Android':ipad?'iPadOS':/iPhone/.test(u)?'iOS':/Windows/.test(u)?'Windows':/Mac/.test(u)?'macOS':/CrOS/.test(u)?'ChromeOS':/Linux/.test(u)?'Linux':''),nettleser:NETT(u)};
  // Nettbrett ber ofte om PC-sider, og da sier nettleseren «Linux». En kjent nettbrettmodell er tydeligere enn det.
  if(/Lenovo|Galaxy Tab/.test(funn.modell))funn.type='nettbrett';
  bruk();return funn}
const type=()=>inn.type==='auto'?funn.type:inn.type;
function bruk(){R.dataset.enhet=type();R.dataset.tett=inn.tett;dispatchEvent(new Event('jp-enhet'))}
window.ENHET={inn,type,get funn(){return funn},klar:finn(),skjerm:()=>`${screen.width} × ${screen.height}`,sett(k,v){inn[k]=v;lagre();bruk()}};
bruk();
})();
