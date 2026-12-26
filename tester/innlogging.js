const fs=require('fs'),path=require('path');
(async()=>{const{b,base,DB,side,inne,lenke,ok,o,homesOf,erMed,ny,P,close}=await require('./nett.js')();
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
await close()})().catch(e=>{console.log('STOPP',e.message.slice(0,600));process.exit(1)})
