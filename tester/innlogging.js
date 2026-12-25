const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),P=path.resolve(__dirname,'../nett'),o=__dirname+'/ut/',LIB={'jsQR.min.js':'jsqr/dist/jsQR.js','qrcode.min.js':'qrcode-generator/qrcode.js'};fs.mkdirSync(o,{recursive:true});const hdr=JSON.parse(fs.readFileSync(P+'/vercel.json')).headers[0].headers;
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=P+(u==='/'?'/index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}hdr.forEach(h=>r.setHeader(h.key,h.value));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(u==='/js/konfig.js'?"window.JULEPYNT={url:'https://demo.supabase.co',key:'offentlig'}":fs.readFileSync(f))});
const ok=(n,v)=>{console.log(v?'ok  ':'FEIL',n);if(!v)process.exitCode=1};
(async()=>{await new Promise(f=>srv.listen(8123,f));const b=await chromium.launch(),base='http://localhost:8123/';
const DB={users:{},rows:new Map,files:new Map,ext:{google:true,email:true},anon:true,nede:false,pending:null};let nr=0;const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const ses=u=>({access_token:b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:u.id,exp:Math.floor(Date.now()/1000)+3600,aud:'authenticated',role:'authenticated'})+'.c2ln',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r'+u.id,user:{id:u.id,email:u.email||null,is_anonymous:!!u.anon,aud:'authenticated',app_metadata:{},user_metadata:{}}});
const ny=(email,anon)=>{const u={id:`00000000-0000-4000-8000-${String(++nr).padStart(12,'0')}`,email,anon:!!anon};if(email)DB.users[email]=u;else DB.users['anon'+nr]=u;return u};
const api=async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),p=u.pathname,H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'*'},J=(s,x)=>r.fulfill({status:s,headers:{...H,'content-type':'application/json'},body:x===undefined?'':JSON.stringify(x)});
if(m==='OPTIONS')return J(200,{});if(DB.nede)return r.abort();let body={};try{body=q.postDataJSON()||{}}catch{}
const uid=(()=>{try{return JSON.parse(Buffer.from(q.headers().authorization.split('.')[1],'base64url')).sub}catch{}})();const er=(s,c)=>J(s,{code:c,error_code:c,msg:c});
if(p==='/auth/v1/settings')return J(200,{external:DB.ext});
if(p==='/auth/v1/otp'){if(DB.ext.email===false)return er(422,'signup_disabled');const u=DB.users[body.email]||ny(body.email);DB.pending={type:'email',email:u.email};return J(200,{})}
if(p==='/auth/v1/signup'){if(!body.email){if(!DB.anon)return er(422,'anonymous_provider_disabled');return J(200,ses(ny(null,true)))}const u=DB.users[body.email]||ny(body.email);DB.pending={type:'email',email:u.email};return J(200,{id:u.id,email:u.email,identities:[{}]})}
if(p==='/auth/v1/authorize'){DB.pending={type:'google'};return r.fulfill({contentType:'text/html',body:`<p>${u.searchParams.get('provider')}</p><script>location='${u.searchParams.get('redirect_to')}?code=abc'</script>`})}
if(p==='/auth/v1/token'){const g=u.searchParams.get('grant_type');
  if(g==='pkce'){const pe=DB.pending;DB.pending=null;const u2=pe?.type==='google'?(DB.users['g@x.no']||ny('g@x.no')):DB.users[pe?.email]||ny('x@x.no');return J(200,ses(u2))}
  const f=Object.values(DB.users).find(z=>'r'+z.id===body.refresh_token);if(!f)return er(400,'invalid_grant');return J(200,ses(f))}
if(p==='/auth/v1/logout')return J(204);if(p==='/auth/v1/user'){const f=Object.values(DB.users).find(z=>z.id===uid);return J(200,ses(f).user)}
if(p==='/rest/v1/rpc/slett_meg'){for(const k in DB.users)if(DB.users[k].id===uid)delete DB.users[k];for(const k of DB.rows.keys())if(k.startsWith(uid))DB.rows.delete(k);return J(204)}
if(p==='/rest/v1/pynt'){const s=u.searchParams,e=k=>s.get(k)?.replace(/^eq\./,'');if(m==='GET')return J(200,[...DB.rows].filter(([k])=>k.startsWith(uid+'|'+e('samling')+'|')).map(([k,d])=>({id:k.split('|')[2],data:d})));if(DB.nekt)return J(500,{message:'nei'});if(m==='DELETE'){DB.rows.delete([uid,e('samling'),e('id')].join('|'));return J(204)}DB.rows.set([body.user_id,body.samling,body.id].join('|'),body.data);return J(201)}
if(p.startsWith('/storage/v1/object/list'))return J(200,[...DB.files.keys()].filter(k=>k.startsWith(uid)).map(k=>({name:k.split('/')[1]})));
if(p.startsWith('/storage/v1/object/sign/bilder'))return J(200,body.paths.map(x=>({path:x,error:DB.files.has(x)?null:'x',signedURL:DB.files.has(x)?'/object/sign/fil/'+x+'?token=1':null})));
if(p.includes('/object/sign/fil/'))return r.fulfill({headers:H,contentType:'image/webp',body:fs.readFileSync(P+'/img/kule-red.webp')});
if(m==='DELETE'&&p==='/storage/v1/object/bilder'){const d=body.prefixes.filter(x=>DB.files.delete(x));return J(200,d.map(name=>({name})))}
if(m==='POST'&&p.startsWith('/storage/v1/object/bilder/')){DB.files.set(p.slice(26),1);return J(200,{Key:p,Id:'1'})}
console.log('UKJENT',m,p);J(404,{})};
const side=async(opt={},url='',c)=>{c??=await b.newContext({viewport:{width:1280,height:800},colorScheme:'dark',acceptDownloads:true,...opt});await c.route('https://demo.supabase.co/**',api);for(const f in LIB)await c.route('**/'+f,r=>r.fulfill({path:path.join(__dirname,'../node_modules',LIB[f]),contentType:'text/javascript'}));const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/Content Security|undefined/i.test(m.text())&&console.log('KONSOLL',m.text().slice(0,200)));await p.goto(base+url);await p.waitForTimeout(500);p.c=c;return p};
const inne=p=>p.waitForFunction(()=>!document.body.classList.contains('ute')).then(()=>true,()=>false);
let p=await side();ok('start: registrer, logg inn og gjest',/Registrer deg/.test(await p.innerText('#k-valg'))&&/Fortsett som gjest/.test(await p.innerText('#k-valg'))&&!await p.isVisible('#bar'));await p.waitForTimeout(700);await p.screenshot({path:o+'l-start.png'});
await p.click('[data-steg=ny]');ok('Google, ikke Facebook',/Google/.test(await p.innerText('#k-med'))&&!/Facebook/i.test(await p.innerText('#inn')));ok('ingen passordfelt',!await p.isVisible('#k-p'));await p.waitForTimeout(300);await p.screenshot({path:o+'l-ny.png'});
await p.fill('#k-e','a@x.no');await p.click('#k-ok');await p.waitForSelector('text=Sjekk e-posten');ok('e-post: engangslenke sendt',true);
await p.goto(base+'?code=abc');ok('lenken logger inn',await inne(p)&&await p.isVisible('#bar'));
await p.click('#nav [data-go=pakk]');await p.waitForTimeout(400);await p.click('#newbox');await p.waitForTimeout(400);await p.click('#pre button >> nth=0');await p.click('#pre button >> nth=1');await p.waitForTimeout(500);ok('lagret i skyen',DB.rows.size===3);
await p.click('#how-cam');ok('linse uten Claude-tekst',!/Claude/.test(await p.innerText('#lens')));await p.setInputFiles('#up1',__dirname+'/lapp12.jpg');await p.waitForSelector('.cand');await p.fill('.cand [data-f=name]','Halmbukk');await p.click('.cand [data-ok]');await p.waitForTimeout(900);ok('bilde lagret i egen mappe',DB.files.size===1&&[...DB.files.keys()][0].startsWith(DB.users['a@x.no'].id+'/'));await p.click('#lclose');
await p.click('#shut');for(let i=0;i<3;i++)await p.click('#b-ok');await p.waitForSelector('[data-hjem]');const boks=[...DB.rows.keys()].find(k=>/boxes/.test(k)).split('|')[2];await p.click('[data-hjem]');
await p.reload();ok('fortsatt innlogget etter omlasting',await inne(p));await p.click('#nav [data-go=samling]');await p.waitForTimeout(600);ok('data og bilde hentes',await p.locator('.card').count()===3&&await p.locator('.card img').evaluateAll(a=>a.length===1&&a[0].naturalWidth>0));
DB.nekt=true;await p.click('.card');await p.fill('#i-name','Endret');await p.click('#fi .go');await p.waitForTimeout(700);ok('feilet lagring rulles tilbake',!/Endret/.test(await p.innerText('#album'))&&/ikke lagret/.test(await p.innerText('#toast')));DB.nekt=false;
// annen bruker via Google, med QR-lenke
let g=await side({},'#eske-'+boks);await g.click('[data-steg=inn]');await g.click('[data-med=google]');ok('Google-innlogging',await inne(g));await g.waitForTimeout(500);ok('QR-lenke overlever innlogging, men andres eske er skjult',/Fant ikke eska/.test(await g.innerText('#toast'))&&!/code=/.test(g.url()));await g.click('#nav [data-go=samling]');await g.waitForTimeout(400);ok('ny bruker starter tomt',await g.locator('.card').count()===0);
let q=await side({},'#eske-'+boks,p.c);ok('eieren åpner eska fra QR',await q.waitForSelector('#dv .rows').then(()=>true));await q.close();
await p.click('#nav [data-go=hjem]');await p.waitForTimeout(400);await p.click('#b-konto');await p.waitForTimeout(400);await p.screenshot({path:o+'l-konto.png'});await p.click('#ko-ut');await p.waitForSelector('#k-valg');ok('logg ut',DB.rows.size===4&&!await p.isVisible('#bar'));
// gjest
let gj=await side();await gj.click('#k-gjest');ok('gjeste-innlogging',await inne(gj));await gj.click('#b-konto');await gj.waitForTimeout(200);ok('gjest får beskjed om å lagre',await gj.isVisible('#ko-gjest')&&/Gjest/.test(await gj.innerText('#ko-e')));await gj.c.close();
// gjest avskrudd i prosjektet
DB.anon=false;let ga=await side();await ga.click('#k-gjest');await ga.waitForSelector('#k-feil:not(:empty)');ok('gjest avskrudd forklares',/skrudd på/.test(await ga.innerText('#k-feil')));DB.anon=true;await ga.c.close();
// bare det som er koblet til
DB.ext={google:false,email:true};let pe=await side({viewport:{width:375,height:667}});await pe.click('[data-steg=ny]');ok('bare det som er koblet til, vises',!await pe.isVisible('#k-med')&&await pe.isVisible('#kf'));DB.ext={google:true,email:true};await pe.c.close();
// slett konto (gjennom e-postbrukeren igjen)
await p.click('[data-steg=inn]');await p.fill('#k-e','a@x.no');await p.click('#k-ok');await p.waitForSelector('text=Sjekk e-posten');await p.goto(base+'?code=abc');await inne(p);await p.click('#b-konto');await p.click('#ko-slett');await p.click('#ko-ja');await p.waitForSelector('#k-valg:visible');ok('slett konto: alt borte',!DB.users['a@x.no']&&DB.rows.size===0&&DB.files.size===0);
// mobil + lys
let pm=await side({viewport:{width:375,height:720},colorScheme:'light'});await pm.waitForTimeout(700);await pm.screenshot({path:o+'l-mob1.png'});await pm.click('[data-steg=ny]');await pm.waitForTimeout(300);await pm.screenshot({path:o+'l-mob2.png'});ok('bredde mobil',await pm.evaluate(()=>document.documentElement.scrollWidth)<=375);await pm.c.close();
// uten nett og avbrutt
DB.nede=true;let pn=await side();ok('uten nett: forklares',/kontakt/.test(await pn.innerText('#k-feil')));DB.nede=false;await pn.c.close();
let pa=await side({},'?error=access_denied');ok('avbrutt innlogging',/avbrutt/.test(await pa.innerText('#k-feil')));await pa.c.close();
let px=await side({},'?error_code=otp_expired&error=access_denied');ok('utløpt lenke forklares',/utløpt|brukt/.test(await px.innerText('#k-feil')));await px.c.close();
await b.close();srv.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
