const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),P=path.resolve(__dirname,'../nett'),o=__dirname+'/ut/',LIB={'jsQR.min.js':'jsqr/dist/jsQR.js','qrcode.min.js':'qrcode-generator/qrcode.js'};fs.mkdirSync(o,{recursive:true});const hdr=JSON.parse(fs.readFileSync(P+'/vercel.json')).headers[0].headers;
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=P+(u==='/'?'/index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}hdr.forEach(h=>r.setHeader(h.key,h.value));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(u==='/js/konfig.js'?"window.JULEPYNT={url:'https://demo.supabase.co',key:'offentlig'}":fs.readFileSync(f))});
const ok=(n,v)=>{console.log(v?'ok  ':'FEIL',n);if(!v)process.exitCode=1};
// Felles nett-oppsett: lokal server med ekte sikkerhets-headere + falsk Supabase. Brukes av innlogging.js og familien/brukertest.js.
module.exports=async(port=8123)=>{await new Promise(f=>srv.listen(port,f));const b=await chromium.launch(),base=`http://localhost:${port}/`;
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
if(p==='/auth/v1/logout')return J(204);if(p==='/auth/v1/user'&&m==='PUT'&&body.email){if(DB.users[body.email])return er(422,'email_exists');DB.koble={uid,email:body.email};return J(200,{...ses(Object.values(DB.users).find(z=>z.id===uid)).user,new_email:body.email})}
if(p==='/auth/v1/user/identities/authorize'){if(!DB.manuell)return er(422,'manual_linking_disabled');return J(200,{url:base+'?code=abc'})}
if(p==='/auth/v1/user')return J(200,ses(Object.values(DB.users).find(z=>z.id===uid)).user);
// --- profil
if(p==='/rest/v1/profil'){if(m==='GET'){const inv=sp.get('user_id')||'';if(inv.startsWith('in.')){const ids=inv.slice(3).replace(/[()"]/g,'').split(',').filter(Boolean);return J(200,ids.map(i=>DB.profiles.get(i)).filter(Boolean).map(pr=>({user_id:pr.user_id,avatar:pr.avatar,navn:pr.navn||null})))}const pr=DB.profiles.get(uid)||null;return J(200,/object/.test(hh.accept||'')?pr:(pr?[pr]:[]))}const cur=DB.profiles.get(uid)||{user_id:uid,avatar:null,aktivt_hjem:null};DB.profiles.set(uid,{...cur,...body});return J(201)}
// --- medlem
if(p==='/rest/v1/medlem'){if(m==='HEAD')return J(200,'',{'content-range':'*/'+DB.members.filter(x=>x.hjem_id===eqv('hjem_id')).length});if(m==='GET'){if(/select=user_id/.test(u.search)){const h=eqv('hjem_id');return J(200,erMed(uid,h)?DB.members.filter(x=>x.hjem_id===h).map(x=>({user_id:x.user_id})):[])}return J(200,homesOf(uid).map(mm=>({rolle:mm.rolle,hjem:DB.homes.get(mm.hjem_id)})))}}
// --- aktivitet og kappleik
if(p==='/rest/v1/aktivitet'){const h=eqv('hjem_id')||body.hjem_id;if(m==='GET')return J(200,erMed(uid,h)?DB.akt.filter(a=>a.hjem_id===h).map(a=>({user_id:a.user_id,slag:a.slag,tid:a.tid})):[]);if(!erMed(uid,body.hjem_id))return er(403,'rls');DB.akt.push({hjem_id:body.hjem_id,user_id:body.user_id,slag:body.slag,tid:new Date().toISOString()});return J(201)}
if(p==='/rest/v1/kappleik'){const h=eqv('hjem_id')||body.hjem_id;if(m==='GET'){const k=DB.kapp.get(h)||null;return J(200,/object/.test(hh.accept||'')?k:(k?[k]:[]))}if(!erMed(uid,body.hjem_id))return er(403,'rls');DB.kapp.set(body.hjem_id,{hjem_id:body.hjem_id,premie:body.premie,utfordringer:body.utfordringer,fra:body.fra,til:body.til});return J(201)}
// --- rpc
if(p==='/rest/v1/hjem'&&m==='PATCH'){const h=DB.homes.get(eqv('id'));if(!h||h.laget_av!==uid)return J(200,[]);if(Object.keys(body).some(k=>k!=='hus')||!['bolig1','bolig2','hytte1','hytte2','smaa1','smaa2'].includes(body.hus))return er(400,'42501');h.hus=body.hus;return J(204)}
if(p==='/rest/v1/rpc/lag_hjem'){if(homesOf(uid).length>=3)return er(400,'P0001');const id=`00000000-0000-4000-9000-${String(++nr).padStart(12,'0')}`,kode='KODE'+(++hk);DB.homes.set(id,{id,navn:body.p_navn,adresse:body.p_adresse||null,kode,laget_av:uid});DB.members.push({hjem_id:id,user_id:uid,rolle:'eier'});DB.profiles.set(uid,{...(DB.profiles.get(uid)||{user_id:uid,avatar:null}),aktivt_hjem:id});return J(200,id)}
if(p==='/rest/v1/rpc/bli_med'){const h=[...DB.homes.values()].find(x=>x.kode===String(body.p_kode).trim().toUpperCase());if(!h)return er(400,'P0002');if(!erMed(uid,h.id)){if(homesOf(uid).length>=3)return er(400,'P0001');DB.members.push({hjem_id:h.id,user_id:uid,rolle:'medlem'})}DB.profiles.set(uid,{...(DB.profiles.get(uid)||{user_id:uid,avatar:null}),aktivt_hjem:h.id});return J(200,h.id)}
if(p==='/rest/v1/rpc/forlat'){DB.members=DB.members.filter(x=>!(x.user_id===uid&&x.hjem_id===body.p_hjem));if(!DB.members.some(x=>x.hjem_id===body.p_hjem)){DB.homes.delete(body.p_hjem);[...DB.rows.keys()].filter(k=>k.startsWith(body.p_hjem+'|')).forEach(k=>DB.rows.delete(k))}const pr=DB.profiles.get(uid);if(pr&&pr.aktivt_hjem===body.p_hjem){pr.aktivt_hjem=homesOf(uid)[0]?.hjem_id||null}return J(200,null)}
if(p==='/rest/v1/rpc/slett_meg'){for(const mm of homesOf(uid)){if(DB.members.filter(x=>x.hjem_id===mm.hjem_id).length===1){DB.homes.delete(mm.hjem_id);[...DB.rows.keys()].filter(k=>k.startsWith(mm.hjem_id+'|')).forEach(k=>DB.rows.delete(k))}}DB.members=DB.members.filter(x=>x.user_id!==uid);DB.profiles.delete(uid);for(const k in DB.users)if(DB.users[k].id===uid)delete DB.users[k];return J(200,null)}
// --- pynt (delt per hjem)
if(p==='/rest/v1/pynt'){const h=eqv('hjem_id')||body.hjem_id;if(m==='HEAD')return J(200,'',{'content-range':'*/'+[...DB.rows.keys()].filter(k=>k.startsWith(h+'|')).length});if(m==='GET')return J(200,erMed(uid,h)?[...DB.rows].filter(([k])=>k.startsWith(h+'|'+eqv('samling')+'|')).map(([k,d])=>({id:k.split('|')[2],data:d})):[]);if(!erMed(uid,body.hjem_id||h))return er(403,'rls');if(DB.nekt)return J(500,{message:'nei'});if(m==='DELETE'){DB.rows.delete([h,eqv('samling'),eqv('id')].join('|'));return J(204)}DB.rows.set([body.hjem_id,body.samling,body.id].join('|'),body.data);return J(201)}
// --- storage per hjem
if(p.startsWith('/storage/v1/object/list')){const pre=body.prefix||'';return J(200,[...DB.files.keys()].filter(k=>k.startsWith(pre)).map(k=>({name:k.split('/')[1]})))}
if(p.startsWith('/storage/v1/object/sign/bilder'))return J(200,body.paths.map(x=>({path:x,error:DB.files.has(x)?null:'x',signedURL:DB.files.has(x)?'/object/sign/fil/'+x+'?token=1':null})));
if(p.includes('/object/sign/fil/'))return r.fulfill({headers:H,contentType:'image/webp',body:fs.readFileSync(P+'/img/kule-red.webp')});
if(m==='DELETE'&&p==='/storage/v1/object/bilder'){const d=body.prefixes.filter(x=>DB.files.delete(x));return J(200,d.map(name=>({name})))}
if(m==='POST'&&p.startsWith('/storage/v1/object/bilder/')){DB.files.set(p.slice(26),1);return J(200,{Key:p,Id:'1'})}
console.log('UKJENT',m,p);J(404,{})};
const side=async(opt={},url='',c)=>{const{sprak,...o2}=opt;c??=await b.newContext({viewport:{width:1280,height:800},colorScheme:'dark',acceptDownloads:true,...o2});if(!c.jpSp){c.jpSp=1;await c.addInitScript(l=>{window.JP_STD={sprak:l}},sprak||'nb')}await c.route('https://demo.supabase.co/**',api);for(const f in LIB)await c.route('**/'+f,r=>r.fulfill({path:path.join(__dirname,'../node_modules',LIB[f]),contentType:'text/javascript'}));const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/Content Security|undefined/i.test(m.text())&&console.log('KONSOLL',m.text().slice(0,200)));await p.goto(base+url);await p.waitForTimeout(500);p.c=c;return p};
const inne=p=>p.waitForFunction(()=>!document.body.classList.contains('ute')).then(()=>true,()=>false);
const lenke=async p=>{await p.goto(base+'?code=abc');await p.waitForTimeout(400)};
return{b,base,DB,side,inne,lenke,ok,o,homesOf,erMed,ny,P,close:async()=>{await b.close();srv.close()}}};
