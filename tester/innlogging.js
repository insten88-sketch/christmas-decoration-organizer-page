const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),P=path.resolve(__dirname,'../nett'),o=__dirname+'/ut/',LIB={'jsQR.min.js':'jsqr/dist/jsQR.js','qrcode.min.js':'qrcode-generator/qrcode.js'};fs.mkdirSync(o,{recursive:true});const hdr=JSON.parse(fs.readFileSync(P+'/vercel.json')).headers[0].headers;
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=P+(u==='/'?'/index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}hdr.forEach(h=>r.setHeader(h.key,h.value));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(u==='/js/konfig.js'?"window.JULEPYNT={url:'https://demo.supabase.co',key:'offentlig'}":fs.readFileSync(f))});
const ok=(n,v)=>{console.log(v?'ok  ':'FEIL',n);if(!v)process.exitCode=1};
(async()=>{await new Promise(f=>srv.listen(8123,f));const b=await chromium.launch(),base='http://localhost:8123/';
const DB={users:{},homes:new Map,members:[],profiles:new Map,rows:new Map,files:new Map,akt:[],kapp:new Map,ext:{google:true,email:true},anon:true,nede:false,pending:null};let nr=0,hk=0;
const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const ses=u=>({access_token:b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:u.id,exp:Math.floor(Date.now()/1000)+3600,aud:'authenticated',role:'authenticated'})+'.c2ln',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r'+u.id,user:{id:u.id,email:u.email||null,is_anonymous:!!u.anon,aud:'authenticated',app_metadata:{},user_metadata:{}}});
const ny=(email,anon)=>{const u={id:`00000000-0000-4000-8000-${String(++nr).padStart(12,'0')}`,email,anon:!!anon};DB.users[email||('anon'+nr)]=u;return u};
const homesOf=uid=>DB.members.filter(m=>m.user_id===uid);
const erMed=(uid,h)=>DB.members.some(m=>m.user_id===uid&&m.hjem_id===h);
const api=async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),p=u.pathname,hh=q.headers(),H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'content-range'},J=(s,x,extra)=>r.fulfill({status:s,headers:{...H,...extra,'content-type':'application/json'},body:x===undefined?'':JSON.stringify(x)});
if(m==='OPTIONS')return J(200,{});if(DB.nede)return r.abort();let body={};try{body=q.postDataJSON()||{}}catch{}if(body.gotrue_meta_security)DB.cap=body.gotrue_meta_security.captcha_token;
const uid=(()=>{try{return JSON.parse(Buffer.from(hh.authorization.split('.')[1],'base64url')).sub}catch{}})();const er=(s,c)=>J(s,{code:c,error_code:c,message:c,msg:c});
const sp=u.searchParams,eqv=k=>sp.get(k)?.replace(/^eq\./,'');
// --- auth
if(p==='/auth/v1/settings')return J(200,{external:DB.ext});
if(p==='/auth/v1/otp'){if(DB.ext.email===false)return er(422,'signup_disabled');const us=DB.users[body.email]||ny(body.email);DB.pending={email:us.email};return J(200,{})}
if(p==='/auth/v1/signup'){if(!body.email){if(!DB.anon)return er(422,'anonymous_provider_disabled');return J(200,ses(ny(null,true)))}const us=DB.users[body.email]||ny(body.email);DB.pending={email:us.email};return J(200,{id:us.id,email:us.email,identities:[{}]})}
if(p==='/auth/v1/authorize'){DB.pending={google:1};return r.fulfill({contentType:'text/html',body:`<p>g</p><script>location='${u.searchParams.get('redirect_to')}?code=abc'</script>`})}
if(p==='/auth/v1/token'){const g=sp.get('grant_type');
  if(g==='pkce'){const pe=DB.pending;DB.pending=null;const us=pe?.google?(DB.users['g@x.no']||ny('g@x.no')):DB.users[pe?.email]||ny('x@x.no');return J(200,ses(us))}
  const f=Object.values(DB.users).find(z=>'r'+z.id===body.refresh_token);if(!f)return er(400,'invalid_grant');return J(200,ses(f))}
if(p==='/auth/v1/logout')return J(204);if(p==='/auth/v1/user')return J(200,ses(Object.values(DB.users).find(z=>z.id===uid)).user);
// --- profil
if(p==='/rest/v1/profil'){if(m==='GET'){const inv=sp.get('user_id')||'';if(inv.startsWith('in.')){const ids=inv.slice(3).replace(/[()"]/g,'').split(',').filter(Boolean);return J(200,ids.map(i=>DB.profiles.get(i)).filter(Boolean).map(pr=>({user_id:pr.user_id,avatar:pr.avatar,navn:pr.navn||null})))}const pr=DB.profiles.get(uid)||null;return J(200,/object/.test(hh.accept||'')?pr:(pr?[pr]:[]))}const cur=DB.profiles.get(uid)||{user_id:uid,avatar:'pepper',aktivt_hjem:null};DB.profiles.set(uid,{...cur,...body});return J(201)}
// --- medlem
if(p==='/rest/v1/medlem'){if(m==='HEAD')return J(200,'',{'content-range':'*/'+DB.members.filter(x=>x.hjem_id===eqv('hjem_id')).length});if(m==='GET'){if(/select=user_id/.test(u.search)){const h=eqv('hjem_id');return J(200,erMed(uid,h)?DB.members.filter(x=>x.hjem_id===h).map(x=>({user_id:x.user_id})):[])}return J(200,homesOf(uid).map(mm=>({rolle:mm.rolle,hjem:DB.homes.get(mm.hjem_id)})))}}
// --- aktivitet og kappleik
if(p==='/rest/v1/aktivitet'){const h=eqv('hjem_id')||body.hjem_id;if(m==='GET')return J(200,erMed(uid,h)?DB.akt.filter(a=>a.hjem_id===h).map(a=>({user_id:a.user_id,slag:a.slag,tid:a.tid})):[]);if(!erMed(uid,body.hjem_id))return er(403,'rls');DB.akt.push({hjem_id:body.hjem_id,user_id:body.user_id,slag:body.slag,tid:new Date().toISOString()});return J(201)}
if(p==='/rest/v1/kappleik'){const h=eqv('hjem_id')||body.hjem_id;if(m==='GET'){const k=DB.kapp.get(h)||null;return J(200,/object/.test(hh.accept||'')?k:(k?[k]:[]))}if(!erMed(uid,body.hjem_id))return er(403,'rls');DB.kapp.set(body.hjem_id,{hjem_id:body.hjem_id,premie:body.premie,utfordringer:body.utfordringer,fra:body.fra,til:body.til});return J(201)}
// --- rpc
if(p==='/rest/v1/rpc/lag_hjem'){if(homesOf(uid).length>=3)return er(400,'P0001');const id=`00000000-0000-4000-9000-${String(++nr).padStart(12,'0')}`,kode='KODE'+(++hk);DB.homes.set(id,{id,navn:body.p_navn,adresse:body.p_adresse||null,kode,laget_av:uid});DB.members.push({hjem_id:id,user_id:uid,rolle:'eier'});DB.profiles.set(uid,{...(DB.profiles.get(uid)||{user_id:uid,avatar:'pepper'}),aktivt_hjem:id});return J(200,id)}
if(p==='/rest/v1/rpc/bli_med'){const h=[...DB.homes.values()].find(x=>x.kode===String(body.p_kode).trim().toUpperCase());if(!h)return er(400,'P0002');if(!erMed(uid,h.id)){if(homesOf(uid).length>=3)return er(400,'P0001');DB.members.push({hjem_id:h.id,user_id:uid,rolle:'medlem'})}DB.profiles.set(uid,{...(DB.profiles.get(uid)||{user_id:uid,avatar:'pepper'}),aktivt_hjem:h.id});return J(200,h.id)}
if(p==='/rest/v1/rpc/forlat'){DB.members=DB.members.filter(x=>!(x.user_id===uid&&x.hjem_id===body.p_hjem));if(!DB.members.some(x=>x.hjem_id===body.p_hjem)){DB.homes.delete(body.p_hjem);[...DB.rows.keys()].filter(k=>k.startsWith(body.p_hjem+'|')).forEach(k=>DB.rows.delete(k))}const pr=DB.profiles.get(uid);if(pr&&pr.aktivt_hjem===body.p_hjem){pr.aktivt_hjem=homesOf(uid)[0]?.hjem_id||null}return J(200,null)}
if(p==='/rest/v1/rpc/slett_meg'){for(const mm of homesOf(uid)){if(DB.members.filter(x=>x.hjem_id===mm.hjem_id).length===1){DB.homes.delete(mm.hjem_id);[...DB.rows.keys()].filter(k=>k.startsWith(mm.hjem_id+'|')).forEach(k=>DB.rows.delete(k))}}DB.members=DB.members.filter(x=>x.user_id!==uid);DB.profiles.delete(uid);for(const k in DB.users)if(DB.users[k].id===uid)delete DB.users[k];return J(200,null)}
// --- pynt (delt per hjem)
if(p==='/rest/v1/pynt'){const h=eqv('hjem_id')||body.hjem_id;if(m==='GET')return J(200,erMed(uid,h)?[...DB.rows].filter(([k])=>k.startsWith(h+'|'+eqv('samling')+'|')).map(([k,d])=>({id:k.split('|')[2],data:d})):[]);if(!erMed(uid,body.hjem_id||h))return er(403,'rls');if(DB.nekt)return J(500,{message:'nei'});if(m==='DELETE'){DB.rows.delete([h,eqv('samling'),eqv('id')].join('|'));return J(204)}DB.rows.set([body.hjem_id,body.samling,body.id].join('|'),body.data);return J(201)}
// --- storage per hjem
if(p.startsWith('/storage/v1/object/list')){const pre=body.prefix||'';return J(200,[...DB.files.keys()].filter(k=>k.startsWith(pre)).map(k=>({name:k.split('/')[1]})))}
if(p.startsWith('/storage/v1/object/sign/bilder'))return J(200,body.paths.map(x=>({path:x,error:DB.files.has(x)?null:'x',signedURL:DB.files.has(x)?'/object/sign/fil/'+x+'?token=1':null})));
if(p.includes('/object/sign/fil/'))return r.fulfill({headers:H,contentType:'image/webp',body:fs.readFileSync(P+'/img/kule-red.webp')});
if(m==='DELETE'&&p==='/storage/v1/object/bilder'){const d=body.prefixes.filter(x=>DB.files.delete(x));return J(200,d.map(name=>({name})))}
if(m==='POST'&&p.startsWith('/storage/v1/object/bilder/')){DB.files.set(p.slice(26),1);return J(200,{Key:p,Id:'1'})}
console.log('UKJENT',m,p);J(404,{})};
const side=async(opt={},url='',c)=>{c??=await b.newContext({viewport:{width:1280,height:800},colorScheme:'dark',acceptDownloads:true,...opt});await c.route('https://demo.supabase.co/**',api);for(const f in LIB)await c.route('**/'+f,r=>r.fulfill({path:path.join(__dirname,'../node_modules',LIB[f]),contentType:'text/javascript'}));const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/Content Security|undefined/i.test(m.text())&&console.log('KONSOLL',m.text().slice(0,200)));await p.goto(base+url);await p.waitForTimeout(500);p.c=c;return p};
const inne=p=>p.waitForFunction(()=>!document.body.classList.contains('ute')).then(()=>true,()=>false);
const lenke=async p=>{await p.goto(base+'?code=abc');await p.waitForTimeout(400)};
// 1) registrering -> engangslenke -> oppsett
let p=await side();ok('start: registrer, logg inn og gjest',/Registrer deg/.test(await p.innerText('#k-valg'))&&/gjest/i.test(await p.innerText('#k-valg')));await p.waitForTimeout(600);await p.screenshot({path:o+'l-start.png'});
await p.click('[data-steg=ny]');ok('Google, ikke Facebook, ikke passord',/Google/.test(await p.innerText('#k-med'))&&!/Facebook/i.test(await p.innerText('#inn'))&&!await p.isVisible('#k-p'));
await p.fill('#k-e','a@x.no');await p.click('#k-ok');await p.waitForSelector('text=Sjekk e-posten');ok('e-post: engangslenke',true);
await lenke(p);await p.waitForSelector('#oppsett:visible');ok('oppsett vises etter lenke (ikke appen)',!await inne(p)&&await p.isVisible('#o-avatar'));await p.waitForTimeout(300);await p.screenshot({path:o+'l-oppsett.png'});
await p.click('#o-avatar [data-av=rod]');await p.fill('#o-kallenavn','Mamma');await p.fill('#o-navn','Hjemme hos A');await p.fill('#o-adresse','Lauvåsvegen 1');await p.click('#o-lag');ok('lager hus -> appen åpnes',await inne(p)&&await p.isVisible('#bar'));
const hjemA=[...DB.homes.keys()][0],kodeA=DB.homes.get(hjemA).kode;ok('avatar lagret',DB.profiles.get(DB.users['a@x.no'].id).avatar==='rod');
await p.click('#nav [data-go=pakk]');await p.waitForTimeout(400);await p.click('#newbox');await p.waitForTimeout(400);await p.click('#pre button >> nth=0');await p.click('#pre button >> nth=1');await p.waitForTimeout(500);ok('pynt lagret på hjemmet',[...DB.rows.keys()].every(k=>k.startsWith(hjemA+'|'))&&DB.rows.size===3);
await p.click('#how-cam');await p.setInputFiles('#up1',__dirname+'/lapp12.jpg');await p.waitForSelector('.cand');await p.fill('.cand [data-f=name]','Halmbukk');await p.click('.cand [data-ok]');await p.waitForTimeout(900);ok('bilde i hjemmets mappe',DB.files.size===1&&[...DB.files.keys()][0].startsWith(hjemA+'/'));await p.click('#lclose');
await p.click('#shut');for(let i=0;i<3;i++)await p.click('#b-ok');await p.waitForSelector('[data-hjem]');await p.click('[data-hjem]');
await p.reload();ok('fortsatt innlogget, hopper over oppsett',await inne(p));await p.click('#nav [data-go=samling]');await p.waitForTimeout(600);ok('data hentes',await p.locator('.card').count()===3);
// 2) ANNEN bruker blir med via kode -> DELT pynt
let g=await side();await g.click('[data-steg=inn]');await g.click('[data-med=google]');await g.waitForSelector('#oppsett:visible');ok('ny bruker får oppsett',await g.isVisible('#o-kode'));
await g.fill('#o-kallenavn','Pappa');await g.fill('#o-kode',kodeA);await g.click('#o-bli');ok('blir med i huset via kode',await inne(g));await g.click('#nav [data-go=samling]');await g.waitForTimeout(600);ok('DELT: ser As pynt',await g.locator('.card').count()===3);
await g.click('#nav [data-go=handle]');await g.waitForTimeout(300);await g.fill('#h-text','Nye lys');await g.click('#hf .go');await g.waitForTimeout(500);ok('andre kan legge til i samme hjem',[...DB.rows.values()].some(d=>d.text==='Nye lys'));
await p.reload();await p.click('#nav [data-go=handle]');await p.waitForTimeout(600);ok('A ser det den andre la til',/Nye lys/.test(await p.innerText('#shop')));
// 2b) KAPPLEIKEN: aktivitet logges, stilling vises, familien velger premie/utfordringer
ok('A sin aktivitet er logget',DB.akt.filter(a=>a.user_id===DB.users['a@x.no'].id).length>=3);
await g.click('#nav [data-go=pakk]');await g.waitForTimeout(400);await g.click('#newbox');await g.waitForTimeout(400);await g.click('#pre button >> nth=0');await g.waitForTimeout(500);ok('B logger egen aktivitet',DB.akt.some(a=>a.user_id===DB.users['g@x.no'].id));
await p.click('#nav [data-go=hjem]');await p.waitForTimeout(250);await p.click('#b-kapp');await p.waitForSelector('#kp-stilling .kp-rad');await p.waitForTimeout(300);await p.screenshot({path:o+'l-kapp.png'});
ok('stilling: to medlemmer med kallenavn og leder',await p.locator('#kp-stilling .kp-rad').count()===2&&/Mamma/.test(await p.innerText('#kp-stilling'))&&/Pappa/.test(await p.innerText('#kp-stilling'))&&/👑/.test(await p.innerText('#kp-stilling')));
await p.click('#kp-endre');await p.waitForSelector('#kp-opp:visible');await p.fill('#kp-premie','Velge julefilmen');await p.uncheck('#kp-utf input[value=scan]');await p.click('#kp-lagre');await p.waitForTimeout(500);
ok('familien lagret premie og utfordringer',DB.kapp.get(hjemA)?.premie==='Velge julefilmen'&&!DB.kapp.get(hjemA).utfordringer.includes('scan'));
ok('premie vises i kappleiken',/Velge julefilmen/.test(await p.innerText('#kp-premie-vis')));await p.click('#kp-lukk');
// 3) kontodialog: avatar, kode, bytte, maks 3, forlat
await p.click('#nav [data-go=hjem]');await p.waitForTimeout(300);await p.click('#b-konto');await p.waitForTimeout(300);ok('kontodialog viser hjem og kode',/Kode:/.test(await p.innerText('#ko-hjem'))&&new RegExp(kodeA).test(await p.innerText('#ko-hjem')));await p.screenshot({path:o+'l-konto.png'});
await p.click('#ko-avatarvalg [data-av=gronn]');await p.waitForTimeout(200);ok('bytter avatar i konto',DB.profiles.get(DB.users['a@x.no'].id).avatar==='gronn');
await p.click('#ko-legg');await p.fill('#kn-navn','Hytta');await Promise.all([p.waitForNavigation(),p.click('#kn-lag')]);await inne(p);ok('nytt hjem opprettet og aktivt',homesOf(DB.users['a@x.no'].id).length===2);
await p.click('#nav [data-go=samling]');await p.waitForTimeout(500);ok('nytt hjem er tomt (egen pynt)',await p.locator('.card').count()===0);
const u=DB.users['a@x.no'].id;
// maks 3: lag ett til (=3), fjerde skjuler knappen
await p.click('#nav [data-go=hjem]');await p.waitForTimeout(250);await p.click('#b-konto');await p.waitForTimeout(200);await p.click('#ko-legg');await p.fill('#kn-navn','Mormor');await Promise.all([p.waitForNavigation(),p.click('#kn-lag')]);await inne(p);ok('tre hjem',homesOf(u).length===3);
await p.click('#nav [data-go=hjem]');await p.waitForTimeout(250);await p.click('#b-konto');await p.waitForTimeout(200);ok('legg-til skjult ved tre hjem',!await p.isVisible('#ko-legg'));
// bytt tilbake til hjemme hos A
await Promise.all([p.waitForNavigation(),p.click(`#ko-hjem [data-bytt="${hjemA}"]`)]);await inne(p);await p.click('#nav [data-go=samling]');await p.waitForTimeout(500);ok('bytte hjem henter det hjemmets pynt',await p.locator('.card').count()===4);
// logg ut
await p.click('#nav [data-go=hjem]');await p.waitForTimeout(200);await p.click('#b-konto');await p.click('#ko-ut');await p.waitForSelector('#k-valg');ok('logg ut',!await p.isVisible('#bar'));
// 4) gjest
let gj=await side();await gj.click('#k-gjest');await gj.waitForSelector('#oppsett:visible');ok('gjest -> oppsett',true);await gj.c.close();
DB.anon=false;let ga=await side();await ga.click('#k-gjest');await ga.waitForSelector('#k-feil:not(:empty)');ok('gjest avskrudd forklares',/skrudd på/.test(await ga.innerText('#k-feil')));DB.anon=true;await ga.c.close();
// 4b) robot-sjekk: med captcha-nøkkel sendes Turnstile-token med (falsk Turnstile, ekte CSP)
const cap=async()=>{const c=await b.newContext({viewport:{width:1280,height:800}});await c.route('**/js/konfig.js',r=>r.fulfill({contentType:'text/javascript',body:"window.JULEPYNT={captcha:'test',url:'https://demo.supabase.co',key:'offentlig'}"}));await c.route('https://challenges.cloudflare.com/**',r=>r.fulfill({contentType:'text/javascript',body:"window.turnstile={n:0,render(e,o){this.o=o;setTimeout(()=>o.callback('tok'+ ++this.n),50);return'w'},reset(){setTimeout(()=>this.o.callback('tok'+ ++this.n),50)}};capKlar()"}));DB.cap=null;return side({},'',c)};
let pc=await cap();await pc.click('#k-gjest');await pc.waitForSelector('#oppsett:visible');ok('robot-sjekk: gjest sender token',DB.cap==='tok1');await pc.c.close();
pc=await cap();await pc.click('[data-steg=ny]');await pc.fill('#k-e','c@x.no');await pc.click('#k-ok');await pc.waitForSelector('text=Sjekk e-posten');ok('robot-sjekk: e-postlenke sender token',DB.cap==='tok1');await pc.c.close();
ok('uten nøkkel: ingen token',(await(async()=>{DB.cap='x';const q=await side();await q.click('#k-gjest');await q.waitForSelector('#oppsett:visible');await q.c.close();return DB.cap===undefined||DB.cap===null})()));
// 5) bare det som er koblet til, mobil, uten nett, avbrutt, utløpt
DB.ext={google:false,email:true};let pe=await side({viewport:{width:375,height:667}});await pe.click('[data-steg=ny]');ok('bare det som er koblet til',!await pe.isVisible('#k-med')&&await pe.isVisible('#kf'));DB.ext={google:true,email:true};await pe.c.close();
let pm=await side({viewport:{width:375,height:720},colorScheme:'light'});await pm.waitForTimeout(600);await pm.screenshot({path:o+'l-mob1.png'});await pm.click('[data-steg=ny]');await pm.waitForTimeout(300);await pm.screenshot({path:o+'l-mob2.png'});ok('bredde mobil',await pm.evaluate(()=>document.documentElement.scrollWidth)<=375);await pm.c.close();
DB.nede=true;let pn=await side();ok('uten nett: forklares',/kontakt/.test(await pn.innerText('#k-feil')));DB.nede=false;await pn.c.close();
let pa=await side({},'?error=access_denied');ok('avbrutt innlogging',/avbrutt/.test(await pa.innerText('#k-feil')));await pa.c.close();
let px=await side({},'?error_code=otp_expired&error=access_denied');ok('utløpt lenke',/utløpt|brukt/.test(await px.innerText('#k-feil')));await px.c.close();
await b.close();srv.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,600));process.exit(1)})
