{ // Innlogging og skylagring for nettversjonen. Appen (app.js) lastes først når noen er logget inn.
const $=i=>document.getElementById(i),C=window.JULEPYNT||{},root=document.documentElement;
const lagret=(s,k,v)=>{try{if(v===undefined)return s.getItem(k);v===null?s.removeItem(k):s.setItem(k,v)}catch{return null}};
root.dataset.t=lagret(localStorage,'lys')||(matchMedia('(prefers-color-scheme:dark)').matches?'natt':'dag');
const sb=C.url&&C.key?supabase.createClient(C.url,C.key,{auth:{flowType:'pkce'}}):null;
const FEIL={invalid_credentials:'Feil e-post eller passord.',email_not_confirmed:'Bekreft e-postadressen først. Lenken ligger i innboksen din.',weak_password:'Velg et lengre eller mindre vanlig passord.',same_password:'Velg et annet passord enn det gamle.',over_email_send_rate_limit:'Det er sendt for mange e-poster nå. Vent litt og prøv igjen.',over_request_rate_limit:'For mange forsøk. Vent litt og prøv igjen.',email_address_invalid:'E-postadressen ser ikke riktig ut.',signup_disabled:'Registrering er stengt akkurat nå.'};
const feil=e=>FEIL[e?.code]||(e?.name==='AuthRetryableFetchError'?'Fikk ikke kontakt. Sjekk nettforbindelsen.':'Noe gikk galt. Prøv igjen.');
// steg: [overskrift, tekst, knapp, felt]
const STEG={start:['Julepynten vår','Pakk ned, finn fram, og ha orden på julepynten år etter år.'],ny:['Registrer deg','Det er gratis, og pynten din er bare synlig for deg.','Registrer deg','ep'],inn:['Logg inn','Velkommen tilbake!','Logg inn','ep'],glemt:['Glemt passord','Skriv e-posten din, så sender vi en lenke.','Send lenke','e'],nytt:['Nytt passord','Velg et nytt passord til kontoen.','Lagre passordet','p'],post:['Sjekk e-posten','']};
let steg='',kilder=[],epost=false;
function vis(s,tekst){
  steg=s;const[h,t,k,f='']=STEG[s];$('k-h').textContent=h;$('k-t').textContent=tekst||t;$('k-valg').hidden=s!=='start';$('k-feil').textContent='';
  const to=s==='ny'||s==='inn';$('k-med').hidden=!to||!kilder.length;$('k-eller').hidden=!to||!kilder.length||!epost;$('kf').hidden=!f||to&&!epost;
  for(const[x,i]of[['e','k-e'],['p','k-p']]){const p=$(i);p.closest('label').hidden=!f.includes(x);p.disabled=!f.includes(x)}
  $('k-p').autocomplete=s==='inn'?'current-password':'new-password';$('k-p').minLength=s==='inn'?1:8;$('k-pt').hidden=s==='inn';$('k-ok').textContent=k||'';
  $('k-glemt').hidden=s!=='inn'||!epost;$('k-bytt').hidden=s==='start'||s==='nytt';$('k-bytt').textContent=s==='inn'?'Ny her? Registrer deg':'Har du konto? Logg inn';
}
const travel=b=>{for(const e of $('inn').querySelectorAll('button'))e.disabled=b};
const LOGO={google:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 019.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 000 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 10-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.32 0 2.69.24 2.69.24v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0024 12z"/></svg>'};
async function med(provider){ // hele siden går til Google/Facebook og kommer tilbake hit
  if(/^#eske-[\w-]+$/.test(location.hash))lagret(sessionStorage,'mål',location.hash);travel(true);
  const{error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+'/'}});if(error){travel(false);$('k-feil').textContent=feil(error)}
}
$('k-valg').onclick=e=>{const s=e.target.closest('button')?.dataset.steg;if(s){vis(s);($('k-med').querySelector('button')||$('k-e')).focus()}};
$('k-med').onclick=e=>{const p=e.target.closest('button')?.dataset.med;if(p)med(p)};
$('k-bytt').onclick=()=>vis(steg==='inn'?'ny':'inn');$('k-glemt').onclick=()=>{vis('glemt');$('k-e').focus()};
$('kf').onsubmit=async e=>{
  e.preventDefault();const email=$('k-e').value.trim(),password=$('k-p').value,til={emailRedirectTo:location.origin+'/'},s=steg;$('k-feil').textContent='';travel(true);let r;
  try{
    if(s==='ny')r=await sb.auth.signUp({email,password,options:til});
    else if(s==='inn')r=await sb.auth.signInWithPassword({email,password});
    else if(s==='glemt')r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/?nytt'});
    else r=await sb.auth.updateUser({password});
  }catch(x){r={error:x}}
  travel(false);if(r.error)return void($('k-feil').textContent=feil(r.error));$('k-p').value='';
  // Samme svar enten adressen er kjent eller ikke, så ingen kan sjekke hvem som har konto
  if(s==='ny'&&!r.data.session)return vis('post',`Vi har sendt en lenke til ${email}. Trykk på den for å fullføre. Har du allerede konto, kan du logge inn.`);
  if(s==='glemt')return vis('post',`Finnes det en konto for ${email}, kommer det en lenke dit om litt.`);
  const u=r.data.session?.user||r.data.user;if(u)apne(u);
};
// ---- Skylagring med samme grensesnitt som appen allerede bruker
function sky(uid){
  const M={},subs={},ko={},urls=new Map;let vent=0,runde=0,signert=0;const T=()=>sb.from('pynt');
  const si=c=>{if(ko[c])return;ko[c]=1;setTimeout(()=>{ko[c]=0;const s={metadata:{fromCache:false},docs:[...M[c]].map(([id,d])=>({id,data:()=>d}))};subs[c]?.forEach(f=>f(s))})};
  async function lenker(m){
    if(Date.now()-signert>432e5){urls.clear();signert=Date.now()}
    const n=[...m.values()].map(d=>d.photo).filter(p=>p&&!urls.has(p));
    for(let i=0;i<n.length;i+=200){const{data}=await sb.storage.from('bilder').createSignedUrls(n.slice(i,i+200).map(p=>uid+'/'+p),86400);data?.forEach(x=>{if(x.signedUrl)urls.set(x.path.split('/')[1],x.signedUrl)})}
  }
  async function hent(c){
    const r=runde,m=new Map;
    for(let a=0;;a+=1000){const{data,error}=await T().select('id,data').eq('user_id',uid).eq('samling',c).order('id').range(a,a+999);if(error)throw error;data.forEach(x=>m.set(x.id,x.data));if(data.length<1000)break}
    if(c==='items')await lenker(m);if(M[c]&&(vent||r!==runde))return;M[c]=m;si(c);
  }
  async function lagre(c,id,d){
    const old=M[c].get(id);d?M[c].set(id,d):M[c].delete(id);si(c);vent++;runde++;
    try{const{error}=d?await T().upsert({user_id:uid,samling:c,id,data:d}):await T().delete().eq('user_id',uid).eq('samling',c).eq('id',id);if(error)throw error}
    catch(e){old?M[c].set(id,old):M[c].delete(id);si(c);throw e}finally{vent--}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const c in M)hent(c).catch(()=>{})});
  const B=()=>sb.storage.from('bilder'),ting={
    db:{collection:c=>({onSnapshot(f,no){(subs[c]??=[]).push(f);hent(c).catch(no)}}),doc:k=>{const[c,id]=k.split('/');return{set:d=>lagre(c,id,d),delete:()=>lagre(c,id,null)}}},
    assets:{async upload(b){const id=crypto.randomUUID(),{error}=await B().upload(uid+'/'+id,b,{contentType:'image/jpeg'});if(error)throw{code:/exceeded|quota/i.test(error.message)?'quota_or_state':'upload_failed'};urls.set(id,URL.createObjectURL(b));return{id}},async delete(id){await B().remove([uid+'/'+id])}},
    downloads:{async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}}};
  return{use:async k=>ting[k]||null,bilde:id=>urls.get(id)||''};
}
let oppe='';
function apne(u){
  if(oppe)return;oppe=u.id;window.claude=sky(u.id);
  const m=lagret(sessionStorage,'mål');lagret(sessionStorage,'mål',null);if(m)history.replaceState(null,'','/'+m);else if(location.search)history.replaceState(null,'','/'+location.hash);
  const s=document.createElement('script');s.src='js/app.js';s.onload=()=>{document.body.classList.remove('ute');$('inn').hidden=true};s.onerror=()=>{vis('start');$('k-feil').textContent='Siden lot seg ikke laste. Prøv igjen.'};document.body.append(s);
  $('b-konto').hidden=false;$('ko-e').textContent=u.email||'Innlogget';
}
$('b-konto').onclick=()=>{$('ko-sl').hidden=true;$('ko-feil').textContent='';$('konto').showModal()};$('ko-lukk').onclick=()=>$('konto').close();
$('ko-ut').onclick=async()=>{await sb.auth.signOut({scope:'local'});location.replace('/')};
$('ko-slett').onclick=()=>{$('ko-sl').hidden=false;$('ko-ja').focus()};
$('ko-ja').onclick=async()=>{
  $('ko-ja').disabled=true;const B=sb.storage.from('bilder');
  try{
    for(;;){const{data,error}=await B.list(oppe,{limit:500});if(error)throw error;if(!data.length)break;const r=await B.remove(data.map(f=>oppe+'/'+f.name));if(r.error)throw r.error;if(!r.data?.length)throw 0}
    const{error}=await sb.rpc('slett_meg');if(error)throw error;await sb.auth.signOut({scope:'local'});location.replace('/');
  }catch{$('ko-feil').textContent='Kontoen ble ikke slettet helt. Prøv igjen.';$('ko-ja').disabled=false}
};
(async()=>{
  vis('start');if(!sb){$('k-valg').hidden=true;$('k-t').textContent='Innloggingen er ikke koblet til ennå.';return}
  const q=new URLSearchParams(location.search),nytt=q.has('nytt');
  const{data}=await sb.auth.getSession();if(data.session)return nytt?vis('nytt'):apne(data.session.user);
  try{const r=await fetch(C.url+'/auth/v1/settings',{headers:{apikey:C.key}});if(!r.ok)throw 0;const x=(await r.json()).external||{};kilder=['google','facebook'].filter(k=>x[k]);epost=x.email!==false}catch{epost=true;$('k-feil').textContent='Fikk ikke kontakt. Sjekk nettforbindelsen.'}
  $('k-med').innerHTML=kilder.map(k=>`<button type="button" data-med="${k}">${LOGO[k]}Fortsett med ${k==='google'?'Google':'Facebook'}</button>`).join('');
  if(q.has('error')||q.has('error_code')){vis('inn');$('k-feil').textContent=q.get('error')==='access_denied'&&!q.has('error_code')?'Innloggingen ble avbrutt.':'Lenken er brukt eller utløpt. Prøv igjen.'}
  else if(q.has('code'))vis('inn','E-posten er bekreftet. Logg inn for å fortsette.');
})();
}
