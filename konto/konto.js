{ // Innlogging, hjem (delt per hus) og skylagring for nettversjonen. Appen (app.js) lastes først når et hjem er valgt.
const $=i=>document.getElementById(i),C=window.JULEPYNT||{},root=document.documentElement;
const lagret=(s,k,v)=>{try{if(v===undefined)return s.getItem(k);v===null?s.removeItem(k):s.setItem(k,v)}catch{return null}};
// Invitasjonslenke: ?kode=ABC123 fyller ut koden (huskes i fanen til innloggingen er ferdig)
{const k=new URLSearchParams(location.search).get('kode');if(k)lagret(sessionStorage,'jp-kode',k.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12))}
const INV=()=>lagret(sessionStorage,'jp-kode')||'',invFerdig=()=>lagret(sessionStorage,'jp-kode',null);
const del=async(tekst,url,ok)=>{const t=window.JP?JP.t(tekst):tekst;try{if(navigator.share){await navigator.share({title:'Christ-Mess?',text:t,url});return}}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(t+(url?' '+url:''));ok?.('Kopiert. Lim det inn i en melding.')}catch{ok?.('Klarte ikke å kopiere. Skriv koden av.')}};
root.dataset.t=lagret(localStorage,'lys')||(matchMedia('(prefers-color-scheme:dark)').matches?'natt':'dag');
const sb=C.url&&C.key?supabase.createClient(C.url,C.key,{auth:{flowType:'pkce'}}):null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const FEIL={captcha_failed:'Robot-sjekken feilet. Last siden på nytt og prøv igjen.',otp_expired:'Lenken er brukt eller utløpt. Be om en ny.',over_email_send_rate_limit:'Det er sendt for mange e-poster nå. Vent litt og prøv igjen.',over_request_rate_limit:'For mange forsøk. Vent litt og prøv igjen.',email_address_invalid:'E-postadressen ser ikke riktig ut.',signup_disabled:'Registrering er stengt akkurat nå.',anonymous_provider_disabled:'Gjeste-innlogging er ikke skrudd på ennå.',P0001:'Du kan være med i opptil tre hjem. Forlat ett først.',P0002:'Fant ingen hus med den koden. Sjekk at den er skrevet riktig.'};
const feil=e=>FEIL[e?.code]||(e?.name==='AuthRetryableFetchError'?'Fikk ikke kontakt. Sjekk nettforbindelsen.':'Noe gikk galt. Prøv igjen.');
// Nisse-avatarer i Tommy-stil: høy lue i valgt farge, dusk, pelskant, skjegg og nese. ID-ene er de samme som før, så lagrede valg virker.
const AVATARER=[['rod','#d03a2f','rød'],['gronn','#2f9463','grønn'],['bla','#3f7fc8','blå'],['rosa','#d96aa2','rosa'],['gull','#dda12f','gul'],['pepper','#8a5a3c','brun']];
const tegn=(f='#d03a2f',s=60)=>`<svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><path d="M33 3C27 9 18 22 13 35h38C47 24 40 10 33 3z" fill="${f}"/><path d="M33 3C29 10 24 22 21 35" stroke="#0002" stroke-width="2" fill="none"/><circle cx="33" cy="4.5" r="4" fill="#f4f1ec"/><path d="M13 47c0 9 8 15 19 15s19-6 19-15V40H13z" fill="#ece8e2"/><path d="M14 42c2 12 9 18 18 18s16-6 18-18" fill="#f7f5f1"/><rect x="9" y="32" width="46" height="10" rx="5" fill="#e3ded6"/><circle cx="32" cy="45" r="5" fill="#eeab95"/></svg>`;
const avatarAv=a=>AVATARER.find(x=>x[0]===a)||AVATARER[0],fargeAv=a=>avatarAv(a)[1];
// steg: [overskrift, tekst, knapp, felt]
const STEG={start:['Christ-Mess?','Pakk ned, finn fram, og ha orden på julepynten år etter år.'],ny:['Lag en nissekonto','Det er gratis, og pynten deles bare med hjemmet ditt.','Send meg en lenke','e'],inn:['Logg inn','Velkommen tilbake!','Send meg en lenke','e'],post:['Sjekk e-posten','']};
let steg='',kilder=[],epost=false,bruker=null,hjem=[],aktivt=null;
function vis(s,tekst){
  steg=s;const[h,t,k,f='']=STEG[s];$('k-h').textContent=h;if(h==='Christ-Mess?')$('k-h').innerHTML='Christ-Mess<svg class="spm" viewBox="0 0 14 24" aria-hidden="true"><path d="M3.4 7.4a3.6 3.6 0 1 1 5.7 2.9c-1.3.9-2.1 1.6-2.1 3.1v1"/><rect x="5.1" y="14.5" width="3.8" height="2" rx=".6"/><circle cx="7" cy="20.1" r="3.6"/><circle cx="5.8" cy="18.9" r="1" class="gl"/></svg><span class="vh">?</span>';$('k-t').textContent=tekst||t;$('k-valg').hidden=s!=='start';$('k-feil').textContent='';
  const to=s==='ny'||s==='inn';$('k-med').hidden=!to||!kilder.length;$('k-eller').hidden=!to||!kilder.length||!epost;$('kf').hidden=!f||to&&!epost;
  $('k-e').closest('label').hidden=!f.includes('e');$('k-e').disabled=!f.includes('e');$('k-ok').textContent=k||'';
  $('k-bytt').hidden=s==='start';$('k-bytt').textContent=s==='inn'?'Ny her? Lag en konto':'Har du konto? Logg inn';
}
const travel=b=>{for(const e of $('inn').querySelectorAll('button'))e.disabled=b};
const LOGO={google:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 019.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 000 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>'};
async function med(provider){
  if(/^#eske-[\w-]+$/.test(location.hash))lagret(sessionStorage,'mål',location.hash);travel(true);
  const{error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+'/'}});if(error){travel(false);$('k-feil').textContent=feil(error)}
}
// ---- Robot-sjekk (Cloudflare Turnstile): bare når konfig.js har captcha-nøkkel. Hvert token brukes én gang.
let capT='',capW,capV=[];
function capLast(){
  if(!C.captcha||$('cap-js'))return;
  window.capKlar=()=>{capW=turnstile.render('#k-cap',{sitekey:C.captcha,appearance:'interaction-only',callback:t=>{capT=t;capV.splice(0).forEach(f=>f(t))},'expired-callback':()=>{capT=''},'error-callback':()=>{capT=''}})};
  const s=document.createElement('script');s.id='cap-js';s.async=true;s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=capKlar';document.head.append(s);
}
const capToken=()=>!C.captcha?Promise.resolve(undefined):capT?Promise.resolve(capT):new Promise(f=>{$('k-feil').textContent='Et øyeblikk – sjekker at du ikke er en robot …';capV.push(f);setTimeout(()=>f(''),15000)});
const capBrukt=()=>{capT='';if(capW!==undefined)window.turnstile?.reset(capW)};
const capFeil=()=>{travel(false);$('k-feil').textContent='Robot-sjekken ble ikke ferdig. Last siden på nytt og prøv igjen.'};
async function gjest(){
  if(/^#eske-[\w-]+$/.test(location.hash))lagret(sessionStorage,'mål',location.hash);travel(true);$('k-feil').textContent='';
  const captchaToken=await capToken();if(captchaToken==='')return capFeil();$('k-feil').textContent='';
  let r;try{r=await sb.auth.signInAnonymously({options:{captchaToken}})}catch(x){r={error:x}}
  capBrukt();travel(false);if(r.error)return void($('k-feil').textContent=feil(r.error));apne(r.data.user)
}
$('k-valg').onclick=e=>{const s=e.target.closest('button')?.dataset.steg;if(s){vis(s);($('k-med').querySelector('button')||$('k-e')).focus()}};
$('k-med').onclick=e=>{const p=e.target.closest('button')?.dataset.med;if(p)med(p)};
$('k-gjest').onclick=gjest;
const spSync=()=>document.querySelectorAll('#k-sprak [data-sprak]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sprak===(window.JP?.inn.sprak||'nb')));spSync();
$('k-sprak').onclick=e=>{const v=e.target.closest('[data-sprak]')?.dataset.sprak;if(v&&window.JP){JP.sett('sprak',v);spSync()}};
window.tommyEkstra={faq:[
 ['lagres','Hvor lagres pynten, og hva lagres om meg?','Pynten og bildene lagres i huset ditt, og bare de som er med i huset, ser dem. Om deg lagres bare kallenavnet, nissen du valgte og e-posten hvis du logget inn med den. Gjester har ingen e-post. Du kan slette kontoen din i <b>Nissehuset</b> øverst.<br><br><b>Hvem lagrer hva?</b> Supabase lagrer kontoen, pynten og bildene på servere i Stockholm (EU). Cloudflare Turnstile sjekker at det er et menneske som logger inn, uten informasjonskapsler for reklame. Vercel leverer selve nettsiden. Appen har ingen sporing og ingen reklame.'],
 ['inviter','Hvordan blir familien med?','Trykk på <b>Nissehuset</b> øverst. Der står koden til huset. Send koden til familien. De velger <b>Fortsett som gjest</b> eller logger inn, og skriver koden under <b>Bli med</b>.'],
 ['bilde','Hvordan legger jeg inn pynt med bilde?','Åpne <b>Samlingen</b> og trykk <b>Ta bilde</b>. Ta bilde av pynten og gi den et navn. Ingenting lagres før du godkjenner det.']],
 sider:[['x:konto','Nissehuset','Kontoen din, huset og koden til familien']],hus:()=>hjem.find(h=>h.id===aktivt)?.navn||'',gjor:id=>{if(id==='konto')$('b-konto').click()}};
$('k-tommy').onclick=()=>{const t=$('k-tips'),vis=t.hidden;t.hidden=!vis;$('k-tommy').setAttribute('aria-expanded',vis)};
$('k-bytt').onclick=()=>vis(steg==='inn'?'ny':'inn');
$('kf').onsubmit=async e=>{
  e.preventDefault();const email=$('k-e').value.trim(),s=steg;$('k-feil').textContent='';travel(true);let r;
  const captchaToken=await capToken();if(captchaToken==='')return capFeil();$('k-feil').textContent='';
  try{r=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/',captchaToken}})}catch(x){r={error:x}}
  capBrukt();travel(false);if(r.error)return void($('k-feil').textContent=feil(r.error));
  vis('post',`Vi har sendt en lenke til ${email}. Trykk på den for å ${s==='ny'?'fullføre nissekontoen':'logge inn'}. Lenken virker en liten stund.`);
};
// ---- Hjem: last profil + medlemskap, og vis oppsett hvis det trengs
let valgtAvatar='rod',valgtNavn='';
const SLAG={ned:['Pakket ned','📦'],opp:['Funnet fram','🎄'],scan:['Scannet','📸'],lagt:['Lagt til','✨']};
const KLASS=(o,n)=>{if(!o)return n.photo?'scan':'lagt';if(n.photo&&n.photo!==o.photo)return'scan';if(n.out===false&&n.box&&(o.out!==false||o.box!==n.box))return'ned';if(n.out===true&&o.out!==true)return'opp';return null};
async function lastHjem(){
  const uid=bruker.id;
  const[{data:pr},{data:ms}]=await Promise.all([
    sb.from('profil').select('avatar,navn,aktivt_hjem').eq('user_id',uid).maybeSingle(),
    sb.from('medlem').select('rolle,hjem:hjem_id(id,navn,adresse,kode)').eq('user_id',uid)]);
  hjem=(ms||[]).map(m=>({...m.hjem,rolle:m.rolle})).filter(h=>h.id);valgtAvatar=pr?.avatar||'rod';valgtNavn=pr?.navn||'';
  aktivt=hjem.find(h=>h.id===pr?.aktivt_hjem)?.id||hjem[0]?.id||null;
}
function visAvatarvalg(container,valgt){
  container.innerHTML=AVATARER.map(([k])=>`<button type="button" class="av-knapp${k===valgt?' valgt':''}" data-av="${k}" aria-pressed="${k===valgt}" aria-label="Nisse med ${avatarAv(k)[2]} lue">${tegn(fargeAv(k),46)}</button>`).join('');
}
function visOppsett(){
  $('k-kort').hidden=true;$('oppsett').hidden=false;$('inn').hidden=false;document.body.classList.add('ute');
  visAvatarvalg($('o-avatar'),valgtAvatar);$('o-kallenavn').value=valgtNavn;if(INV()&&!$('o-kode').value)$('o-kode').value=INV();
  $('o-liste').innerHTML=hjem.length?`<p class="pk-tips">Du er med i ${hjem.length} av 3 hjem. Legg til ett til, eller gå videre.</p>`:'';
  $('o-feil').textContent='';$('o-fortsett').hidden=!hjem.length;$('o-navn').focus?.();
}
$('o-avatar')?.addEventListener('click',e=>{const k=e.target.closest('[data-av]')?.dataset.av;if(k){valgtAvatar=k;visAvatarvalg($('o-avatar'),k)}});
$('o-kallenavn')?.addEventListener('input',e=>valgtNavn=e.target.value.trim().slice(0,40));
$('ko-kallenavn')?.addEventListener('change',async e=>{valgtNavn=e.target.value.trim().slice(0,40);navnTopp();await lagreAvatar()});
async function lagreAvatar(){try{await sb.from('profil').upsert({user_id:bruker.id,avatar:valgtAvatar,navn:valgtNavn||null})}catch{}}
$('o-lag')?.addEventListener('click',async()=>{
  const navn=$('o-navn').value.trim();if(!navn)return void($('o-feil').textContent='Gi huset et navn.');
  $('o-lag').disabled=true;$('o-feil').textContent='';await lagreAvatar();
  const{data,error}=await sb.rpc('lag_hjem',{p_navn:navn,p_adresse:$('o-adresse').value.trim()});$('o-lag').disabled=false;
  if(error)return void($('o-feil').textContent=feil(error));aktivt=data;await lastHjem();startApp();
});
$('o-bli')?.addEventListener('click',async()=>{
  const kode=$('o-kode').value.trim();if(!kode)return void($('o-feil').textContent='Skriv invitasjonskoden.');
  $('o-bli').disabled=true;$('o-feil').textContent='';await lagreAvatar();
  const{data,error}=await sb.rpc('bli_med',{p_kode:kode});$('o-bli').disabled=false;
  if(error)return void($('o-feil').textContent=feil(error));invFerdig();aktivt=data;await lastHjem();startApp();
});
$('o-fortsett')?.addEventListener('click',async()=>{await lagreAvatar();startApp()});
// ---- Skylagring, delt per hjem. Samme grensesnitt som appen bruker.
function sky(hjemId,uid){
  const M={},subs={},ko={},urls=new Map;let vent=0,runde=0,signert=0;const T=()=>sb.from('pynt');
  const si=c=>{if(ko[c])return;ko[c]=1;setTimeout(()=>{ko[c]=0;const s={metadata:{fromCache:false},docs:[...M[c]].map(([id,d])=>({id,data:()=>d}))};subs[c]?.forEach(f=>f(s))})};
  async function lenker(m){
    if(Date.now()-signert>432e5){urls.clear();signert=Date.now()}
    const n=[...m.values()].map(d=>d.photo).filter(p=>p&&!urls.has(p));
    for(let i=0;i<n.length;i+=200){const{data}=await sb.storage.from('bilder').createSignedUrls(n.slice(i,i+200).map(p=>hjemId+'/'+p),86400);data?.forEach(x=>{if(x.signedUrl)urls.set(x.path.split('/')[1],x.signedUrl)})}
  }
  async function hent(c){
    const r=runde,m=new Map;
    for(let a=0;;a+=1000){const{data,error}=await T().select('id,data').eq('hjem_id',hjemId).eq('samling',c).order('id').range(a,a+999);if(error)throw error;data.forEach(x=>m.set(x.id,x.data));if(data.length<1000)break}
    if(c==='items')await lenker(m);if(M[c]&&(vent||r!==runde))return;M[c]=m;si(c);
  }
  async function lagre(c,id,d){
    const old=M[c].get(id),slag=d&&c==='items'?KLASS(old,d):null;d?M[c].set(id,d):M[c].delete(id);si(c);vent++;runde++;
    try{const{error}=d?await T().upsert({hjem_id:hjemId,samling:c,id,data:d,endret_av:uid,endret:new Date().toISOString()},{onConflict:'hjem_id,samling,id'}):await T().delete().eq('hjem_id',hjemId).eq('samling',c).eq('id',id);if(error)throw error;if(slag)sb.from('aktivitet').insert({hjem_id:hjemId,user_id:uid,slag}).then(()=>{},()=>{})}
    catch(e){old?M[c].set(id,old):M[c].delete(id);si(c);throw e}finally{vent--}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const c in M)hent(c).catch(()=>{})});
  const B=()=>sb.storage.from('bilder'),ting={
    db:{collection:c=>({onSnapshot(f,no){(subs[c]??=[]).push(f);hent(c).catch(no)}}),doc:k=>{const[c,id]=k.split('/');return{set:d=>lagre(c,id,d),delete:()=>lagre(c,id,null)}}},
    assets:{async upload(b){const id=crypto.randomUUID(),{error}=await B().upload(hjemId+'/'+id,b,{contentType:'image/jpeg'});if(error)throw{code:/exceeded|quota/i.test(error.message)?'quota_or_state':'upload_failed'};urls.set(id,URL.createObjectURL(b));return{id}},async delete(id){await B().remove([hjemId+'/'+id])}},
    downloads:{async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}}};
  return{use:async k=>ting[k]||null,bilde:id=>urls.get(id)||''};
}
let oppe='',appLastet=false;
async function apne(u){
  if(oppe)return;oppe=u.id;bruker=u;
  $('k-feil').textContent='';try{await lastHjem()}catch{oppe='';$('k-feil').textContent='Fikk ikke kontakt. Sjekk nettforbindelsen.';return}
  if(!aktivt||!lagret(localStorage,'avatar-satt-'+u.id))return visOppsett();
  startApp();
}
function startApp(){
  $('oppsett')&&($('oppsett').hidden=true);lagret(localStorage,'avatar-satt-'+bruker.id,'1');
  window.claude=sky(aktivt,bruker.id);
  const m=lagret(sessionStorage,'mål');lagret(sessionStorage,'mål',null);if(m)history.replaceState(null,'','/'+m);else if(location.search)history.replaceState(null,'','/'+location.hash);
  if(!appLastet){appLastet=true;const s=document.createElement('script');s.src='js/app.js';s.onload=()=>{document.body.classList.remove('ute');$('inn').hidden=true};s.onerror=()=>{appLastet=false;vis('start');$('k-feil').textContent='Siden lot seg ikke laste. Prøv igjen.'};document.body.append(s)}
  else{document.body.classList.remove('ute');$('inn').hidden=true}
  $('b-konto').hidden=false;$('b-kapp').hidden=false;visKonto();$('b-konto-fig').innerHTML=tegn(fargeAv(valgtAvatar),30);
  if(INV()){if(hjem.some(h=>h.kode===INV()))invFerdig();else setTimeout(()=>{$('b-konto').click();$('ko-legg').click();$('kn-kode').value=INV();$('ko-feil').textContent='Du er invitert til et hus. Trykk «Bli med».'},300)}
}
// ---- Kontodialog: avatar, hjem, invitasjonskode, bytte/forlate, logg ut, slett
// Kallenavnet står under nissen i topplinja
const navnTopp=()=>{$('b-konto-navn').textContent=valgtNavn||'Nissehuset';$('b-konto').setAttribute('aria-label',valgtNavn?'Nissehuset: kontoen til '+valgtNavn:'Nissehuset: kontoen din')};
function visKonto(){navnTopp();
  $('ko-avatar').innerHTML=tegn(fargeAv(valgtAvatar),52);$('b-konto-fig').innerHTML=tegn(fargeAv(valgtAvatar),30);
  $('ko-e').textContent=bruker.email||(bruker.is_anonymous?'Gjest – ikke lagret ennå':'Innlogget');
  $('ko-gjest').hidden=!bruker.is_anonymous;
  $('ko-hjem').innerHTML=hjem.map(h=>`<div class="hj-rad${h.id===aktivt?' na':''}"><div><b translate="no">${esc(h.navn)}</b>${h.adresse?`<small>${esc(h.adresse)}</small>`:''}<span class="kode">Kode: <b translate="no">${esc(h.kode)}</b></span><span class="hj-del"><button data-kopi="${esc(h.kode)}">Kopier</button><button data-del="${esc(h.kode)}" data-navn="${esc(h.navn)}">Del invitasjon</button></span></div><div class="hj-akt">${h.id===aktivt?'<span class="namerke">Aktivt</span>':`<button data-bytt="${h.id}">Bytt hit</button>`}<button class="plain" data-forlat="${h.id}">Forlat</button></div></div>`).join('')||'<p class="pk-tips">Du har ingen hjem ennå.</p>';
  $('ko-legg').hidden=hjem.length>=3;
}
$('b-konto').onclick=()=>{$('ko-sl').hidden=true;$('ko-ny').hidden=true;$('ko-feil').textContent='';$('ko-kallenavn').value=valgtNavn;visAvatarvalg($('ko-avatarvalg'),valgtAvatar);$('konto').showModal()};
$('ko-lukk').onclick=()=>$('konto').close();
$('ko-avatarvalg').addEventListener('click',async e=>{const k=e.target.closest('[data-av]')?.dataset.av;if(!k)return;valgtAvatar=k;visAvatarvalg($('ko-avatarvalg'),k);$('ko-avatar').innerHTML=tegn(fargeAv(k),52);$('b-konto-fig').innerHTML=tegn(fargeAv(k),30);await lagreAvatar()});
$('ko-hjem').addEventListener('click',async e=>{
  const bytt=e.target.closest('[data-bytt]')?.dataset.bytt,forlat=e.target.closest('[data-forlat]')?.dataset.forlat,kopi=e.target.closest('[data-kopi]')?.dataset.kopi,dl=e.target.closest('[data-del]');
  const sagt=t=>{const f=$('ko-feil');f.textContent=window.JP?JP.t(t):t;f.classList.add('ok');clearTimeout(f.tid);f.tid=setTimeout(()=>{f.classList.remove('ok');f.textContent=''},5000)};
  if(kopi){try{await navigator.clipboard.writeText(kopi);sagt('Koden er kopiert.')}catch{sagt('Klarte ikke å kopiere. Skriv koden av.')}return}
  if(dl){await del(`Bli med i nissehuset «${dl.dataset.navn}» i Christ-Mess?, så har vi oversikt over julepynten sammen. Koden er ${dl.dataset.del}.`,location.origin+'/?kode='+encodeURIComponent(dl.dataset.del),sagt);return}
  if(bytt){e.target.disabled=true;await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:bytt});location.reload()}
  if(forlat){if(!confirm('Forlate dette hjemmet? Du mister tilgang til pynten der.'))return;const{error}=await sb.rpc('forlat',{p_hjem:forlat});if(error){$('ko-feil').textContent=feil(error);return}location.reload()}
});
$('ko-legg').onclick=()=>{$('ko-ny').hidden=false;$('ko-feil').textContent='';$('kn-navn').focus()};
$('kn-lag').onclick=async()=>{const navn=$('kn-navn').value.trim();if(!navn)return void($('ko-feil').textContent='Gi huset et navn.');$('kn-lag').disabled=true;const{data,error}=await sb.rpc('lag_hjem',{p_navn:navn,p_adresse:$('kn-adresse').value.trim()});$('kn-lag').disabled=false;if(error)return void($('ko-feil').textContent=feil(error));await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:data});location.reload()};
$('kn-bli').onclick=async()=>{const kode=$('kn-kode').value.trim();if(!kode)return void($('ko-feil').textContent='Skriv koden.');$('kn-bli').disabled=true;const{data,error}=await sb.rpc('bli_med',{p_kode:kode});$('kn-bli').disabled=false;if(error)return void($('ko-feil').textContent=feil(error));invFerdig();await sb.from('profil').upsert({user_id:bruker.id,aktivt_hjem:data});location.reload()};
$('ko-ut').onclick=async()=>{await sb.auth.signOut({scope:'local'});location.replace('/')};
$('ko-slett').onclick=()=>{$('ko-sl').hidden=false;$('ko-ja').focus()};
$('ko-ja').onclick=async()=>{
  $('ko-ja').disabled=true;const B=sb.storage.from('bilder');
  try{
    for(const h of hjem){const{count}=await sb.from('medlem').select('user_id',{count:'exact',head:true}).eq('hjem_id',h.id);if(count!==1)continue;
      for(;;){const{data,error}=await B.list(h.id,{limit:500});if(error)throw error;if(!data.length)break;const r=await B.remove(data.map(f=>h.id+'/'+f.name));if(r.error)throw r.error;if(!r.data?.length)throw 0}}
    const{error}=await sb.rpc('slett_meg');if(error)throw error;await sb.auth.signOut({scope:'local'});location.replace('/');
  }catch{$('ko-feil').textContent='Kontoen ble ikke slettet helt. Prøv igjen.';$('ko-ja').disabled=false}
};
// ---- Kappleiken: stilling mellom medlemmene, og familiens oppsett (premie + utfordringer) ----
let kl={utfordringer:['ned','opp','scan'],premie:'',fra:null,til:null};
const innafor=t=>{const d=String(t).slice(0,10);return(!kl.fra||d>=kl.fra)&&(!kl.til||d<=kl.til)};
const navnAv=(id,p)=>p?.navn||(id===bruker.id?(bruker.email?.split('@')[0]||'Du'):'Nisse');
async function visKappleik(){
  const H=aktivt;$('kp-feil').textContent='';$('kp-stilling').innerHTML='<p class="pk-tips">Henter stillingen …</p>';
  let ms,akt,klr;
  try{[{data:ms},{data:akt},{data:klr}]=await Promise.all([
    sb.from('medlem').select('user_id').eq('hjem_id',H),
    sb.from('aktivitet').select('user_id,slag,tid').eq('hjem_id',H),
    sb.from('kappleik').select('premie,utfordringer,fra,til').eq('hjem_id',H).maybeSingle()])}
  catch{$('kp-stilling').innerHTML='';$('kp-feil').textContent='Fikk ikke kontakt. Prøv igjen.';return}
  kl=klr||{utfordringer:['ned','opp','scan'],premie:'',fra:null,til:null};
  const ids=(ms||[]).map(m=>m.user_id);
  const{data:prs}=await sb.from('profil').select('user_id,avatar,navn').in('user_id',ids);
  const prof=Object.fromEntries((prs||[]).map(p=>[p.user_id,p])),utf=kl.utfordringer||[];
  const tall={};ids.forEach(i=>tall[i]={ned:0,opp:0,scan:0,lagt:0,sum:0});
  (akt||[]).filter(a=>innafor(a.tid)).forEach(a=>{const t=tall[a.user_id];if(!t)return;t[a.slag]=(t[a.slag]||0)+1;if(utf.includes(a.slag))t.sum++});
  const rang=ids.map(i=>({i,p:prof[i],t:tall[i]})).sort((x,y)=>y.t.sum-x.t.sum),led=rang[0]?.t.sum||0;
  $('kp-premie-vis').innerHTML=kl.premie?`🏆 Premie: <b>${esc(kl.premie)}</b>`:'<span class="pk-tips">Ingen premie valgt ennå – familien bestemmer!</span>';
  $('kp-per').textContent=kl.fra||kl.til?`Teller ${kl.fra?'fra '+kl.fra:''}${kl.til?' til '+kl.til:''}`.trim():'Teller alt som er registrert';
  $('kp-stilling').innerHTML=rang.map((r,n)=>`<div class="kp-rad${n===0&&led>0?' leder':''}"><span class="kp-nr">${n===0&&led>0?'👑':n+1}</span><span class="kp-fig">${tegn(fargeAv(r.p?.avatar),40)}</span><div class="kp-navn"><b translate="no">${esc(navnAv(r.i,r.p))}</b><small>${utf.map(k=>`${SLAG[k][1]} ${r.t[k]}`).join('   ')}</small></div><span class="kp-sum">${r.t.sum}</span></div>`).join('')||'<p class="pk-tips">Ingen medlemmer ennå.</p>';
  $('kp-premie').value=kl.premie||'';$('kp-fra').value=kl.fra||'';$('kp-til').value=kl.til||'';
  [...$('kp-utf').querySelectorAll('input')].forEach(c=>c.checked=utf.includes(c.value));
}
$('b-kapp').onclick=()=>{$('kp-opp').hidden=true;$('kapp').showModal();visKappleik()};
$('kp-lukk').onclick=()=>$('kapp').close();
$('kp-endre').onclick=()=>{$('kp-opp').hidden=!$('kp-opp').hidden};
$('kp-lagre').onclick=async()=>{
  const utfordringer=[...$('kp-utf').querySelectorAll('input:checked')].map(c=>c.value);
  if(!utfordringer.length)return void($('kp-feil').textContent='Velg minst én utfordring.');
  $('kp-lagre').disabled=true;$('kp-feil').textContent='';
  const{error}=await sb.from('kappleik').upsert({hjem_id:aktivt,premie:$('kp-premie').value.trim()||null,utfordringer,fra:$('kp-fra').value||null,til:$('kp-til').value||null,endret:new Date().toISOString()});
  $('kp-lagre').disabled=false;if(error)return void($('kp-feil').textContent=feil(error));$('kp-opp').hidden=true;visKappleik();
};
(async()=>{
  vis('start');if(!sb){$('k-valg').hidden=true;$('k-gjest').hidden=true;$('k-t').textContent='Innloggingen er ikke koblet til ennå.';return}
  const{data}=await sb.auth.getSession();if(data.session)return apne(data.session.user);
  capLast();
  try{const r=await fetch(C.url+'/auth/v1/settings',{headers:{apikey:C.key}});if(!r.ok)throw 0;const x=(await r.json()).external||{};kilder=['google'].filter(k=>x[k]);epost=x.email!==false}catch{epost=true;$('k-feil').textContent='Fikk ikke kontakt. Sjekk nettforbindelsen.'}
  $('k-med').innerHTML=kilder.map(k=>`<button type="button" data-med="${k}">${LOGO[k]}Fortsett med Google</button>`).join('');
  if(INV())$('k-t').textContent='Du er invitert til et nissehus! Fortsett som gjest eller logg inn, så fyller jeg ut koden for deg.';
  const q=new URLSearchParams(location.search);
  if(q.has('error')||q.has('error_code'))$('k-feil').textContent=q.get('error')==='access_denied'&&!q.has('error_code')?'Innloggingen ble avbrutt.':'Lenken er brukt eller utløpt. Be om en ny.';
})();
}
