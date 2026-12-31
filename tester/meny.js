// Hovedmenyen (fase 15, steg 2 og 3): «Ny» er standard, og Hjem viser Nisselinsa og alle sju områda. «Som før» er eit val. «Ny» er Hjem · Innhold · Lister · Søk, og «Ny med linse» har Nisselinsa i midten.
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a),T=p=>S(p,()=>[...document.querySelectorAll('#nav button')].filter(b=>b.getClientRects().length).map(b=>b.textContent+(b.hasAttribute('aria-current')?'*':'')).join(' · '));
const mob={viewport:{width:390,height:844},hasTouch:true,isMobile:true};
let p=await mk(mob,{data,sprak:'nn',meny:'std'});await p.waitForTimeout(800);
const HUB=()=>S(p,()=>[...document.querySelectorAll('#mods button')].map(b=>b.querySelector('b').textContent).join(' · '));
ok('standard er den nye menyen: Heim · Innhald · Lister · Søk',await T(p)==='Heim* · Innhald · Lister · Søk'&&await S(p,()=>document.documentElement.dataset.meny==='ny'));
ok('Heim viser Nisselinsa og alle sju områda: '+await HUB(),await HUB()==='Nisselinsa · Pynt og lager · Plan og gåver · Mat og bakst · Musikk og moro · Verkstad · Familie og minne · Nærmiljø');
ok('område utan noko ferdig seier kva som kjem',await S(p,()=>[...document.querySelectorAll('#mods small')].some(x=>x.textContent==='Kjem: Julemat, Julebakst')));
ok('karusellen har Jukeboksen og Juleverkstaden',await S(p,()=>{const t=document.getElementById('kar-spor').innerText;return t.includes('Jukeboksen')&&/Juleverksta(d|den)/.test(t)}));
await p.click('#mods [data-go=jukeboks]');await p.waitForTimeout(300);ok('Musikk og moro opnar Jukeboksen',await S(p,()=>document.body.dataset.v==='jukeboks'));
await S(p,()=>go('hjem'));await p.waitForTimeout(200);await p.click('#mods [data-go=verksted]');await p.waitForTimeout(300);ok('Verkstad opnar Juleverkstaden',await S(p,()=>document.body.dataset.v==='verksted'));
await S(p,()=>go('hjem'));await p.waitForTimeout(200);await p.click('#mods [data-omr=M]');await p.waitForTimeout(400);
ok('Mat og bakst opnar Innhald ved området, med fokus på overskrifta',await S(p,()=>document.body.dataset.v==='innhold'&&document.activeElement?.id==='omr-M'));
ok('planlagde modular står med «Kjem» og kan ikkje opnast',await S(p,()=>{const l=[...document.querySelectorAll('#omr-M ~ .m-kom')];return l.length===2&&l.every(b=>b.getAttribute('aria-disabled')==='true'&&b.querySelector('.m-chip').textContent==='Kjem')}));
await p.locator('#omr-M ~ .m-kom').first().scrollIntoViewIfNeeded();await p.locator('#omr-M ~ .m-kom').first().dispatchEvent('click');await p.waitForTimeout(400);{const t=await S(p,()=>document.getElementById('toast').textContent);ok('trykk på ein planlagd modul gir ei kort melding: '+t,/^Julemat (kjem|kommer) snart/.test(t))}
ok('Nærmiljø viser idear når ingenting er planlagt',await S(p,()=>[...document.querySelectorAll('#omr-N ~ .m-kom .m-chip')].length===3&&document.querySelector('#omr-N ~ .m-kom .m-chip').textContent==='Idé'));
await S(p,()=>go('hjem'));await p.waitForTimeout(200);await p.click('#mods [data-lens=ny]');await p.waitForTimeout(400);ok('Nisselinsa-flisa opnar linsa',await S(p,()=>document.getElementById('lens').open));
await S(p,()=>document.getElementById('lens').close());await p.waitForTimeout(250);
await p.click('#b-hm');await p.waitForTimeout(250);await p.click('#hm-g-sett summary');await p.waitForTimeout(200);
ok('menyen har valget Hovudmeny med Ny markert',await S(p,()=>document.getElementById('hm-ml').textContent==='Hovudmeny'&&[...document.querySelectorAll('#hm-meny button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join()==='Som før,Ny*,Ny med linse,Krans'));
await p.click('#hm-meny [data-meny=""]');await p.waitForTimeout(250);
ok('Som før gir den gamle menyen, med søk i topplinja og pynt-flisene på Heim',await T(p)==='Heim* · Pakk ned · Linse · Finn fram · Samling'&&await S(p,()=>!document.documentElement.dataset.meny&&document.getElementById('b-sok').getClientRects().length>0&&!document.getElementById('mods').classList.contains('hub')&&document.querySelectorAll('#mods img').length===6));
await p.click('#hm-meny [data-meny=ny]');await p.waitForTimeout(200);await p.click('#hm-x');await p.waitForTimeout(250);
ok('Ny gir Heim · Innhald · Lister · Søk, og søket forsvinn frå topplinja på mobil',await T(p)==='Heim* · Innhald · Lister · Søk'&&await S(p,()=>document.documentElement.dataset.meny==='ny'&&!document.getElementById('b-sok').getClientRects().length));
ok('knappane nedst er minst 48 px høge og har tekst',await S(p,()=>[...document.querySelectorAll('#nav button')].every(b=>b.getBoundingClientRect().height>=48&&b.querySelector('span').textContent.trim())));
await p.click('#nav [data-go=innhold]');await p.waitForTimeout(400);
const omr=await S(p,()=>[...document.querySelectorAll('#omr h2')].map(h=>h.textContent).join(' · '));
ok('Innhald viser alle sju områda: '+omr,omr==='Pynt og lager · Plan og gåver · Mat og bakst · Musikk og moro · Verkstad · Familie og minne · Nærmiljø');
ok('namna kjem frå registeret i rett målform',await S(p,()=>{const t=document.getElementById('omr').innerText;return['Samlinga','Eskjer','Merkelappar til eskjer','Jukeboksen og julesongar','Juleverkstad','Nedteljing og merkedagar'].every(x=>t.includes(x))&&!/lagar|Juleverksted/.test(t)}));
ok('Nisselinsa har ein stor raud knapp først i Pynt og lager',await S(p,()=>{const k=document.querySelector('#omr-P + .o-linse');return!!k&&k.classList.contains('go')&&k.dataset.lens==='ny'&&k.getBoundingClientRect().height>=48}));
ok('Innhald er markert i menyen',(await T(p)).includes('Innhald*'));
// Kvar modul leier til rett side
const gar=await S(p,()=>[...document.querySelectorAll('#omr [data-go]')].map(b=>b.dataset.go));let alle=true;
for(const g of[...new Set(gar)]){await S(p,()=>go('innhold'));await p.waitForTimeout(150);await p.click(`#omr [data-go=${g}] >> nth=0`);await p.waitForTimeout(250);if(await S(p,()=>document.body.dataset.v)!==g)alle=false}
ok('kvar modul i Innhald opnar sida si ('+[...new Set(gar)].join(', ')+')',alle&&gar.length>=10);
ok('Innhald lyser framleis når du er i Samlinga',(await S(p,()=>{go('samling')}),await p.waitForTimeout(250),(await T(p)).includes('Innhald*')));
await S(p,()=>go('innhold'));await p.waitForTimeout(200);await p.click('#omr [data-inn=nedt]');await p.waitForTimeout(300);
ok('Nedteljing og merkedagar opnar nedteljinga',await S(p,()=>document.getElementById('nedt').open));await S(p,()=>document.getElementById('nedt').close());
await p.click('#omr [data-inn=ord]');await p.waitForTimeout(300);ok('Ordboka til linsa opnar ordboka',await S(p,()=>document.getElementById('ord').open));await S(p,()=>document.getElementById('ord').close());
await p.click('#nav [data-go=handle]');await p.waitForTimeout(300);
ok('Lister opnar handlelista og er markert',await S(p,()=>document.body.dataset.v)==='handle'&&(await T(p)).includes('Lister*'));
await p.click('#nav [data-sok]');await p.waitForTimeout(300);
ok('Søk opnar søket med markøren i feltet',await S(p,()=>!document.getElementById('sok').hidden&&document.activeElement.id==='s-q'&&document.querySelector('#nav [data-sok]').getAttribute('aria-expanded')==='true'));
await p.fill('#s-q','seriar');await p.waitForTimeout(250);
ok('søket finn modular frå registeret (seriar → Samlinga)',await S(p,()=>[...document.querySelectorAll('#s-res [data-s]')].some(b=>b.dataset.s==='v:samling'&&b.textContent.includes('Seriar'))));
await p.fill('#s-q','julesong');await p.waitForTimeout(250);
ok('kvar side kjem berre éin gong i treffa',await S(p,()=>{const k=[...document.querySelectorAll('#s-res [data-s]')].map(b=>b.dataset.s);return k.includes('v:jukeboks')&&new Set(k).size===k.length}));
await p.click('#nav [data-sok]');await p.waitForTimeout(200);ok('nytt trykk på Søk lukkar søket',await S(p,()=>document.getElementById('sok').hidden));
await p.click('#nav [data-sok]');await p.waitForTimeout(200);await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok('Escape lukkar søket og gir fokus tilbake til Søk nedst',await S(p,()=>document.getElementById('sok').hidden&&document.activeElement.matches('#nav [data-sok]')));
await S(p,()=>JP.sett('meny','nyB'));await p.waitForTimeout(200);
ok('Ny med linse har Linse i midten',await T(p)==='Heim · Innhald · Linse · Lister* · Søk'&&await S(p,()=>document.querySelector('#nav button:nth-child(3)').dataset.lens==='ny'));
await p.click('#nav [data-lens=ny]');await p.waitForTimeout(400);ok('Linse nedst opnar Nisselinsa',await S(p,()=>document.getElementById('lens').open));
await p.reload();await p.waitForTimeout(900);
ok('valet blir hugsa etter omlasting',await T(p)!==''&&(await T(p)).startsWith('Heim · Innhald · Linse'));
await S(p,()=>JP.sett('sprak','nb'));await S(p,()=>go('innhold'));await p.waitForTimeout(300);
ok('på bokmål står det Hjem · Innhold, Samlingen og Pynt og lager',(await T(p)).startsWith('Hjem · Innhold*')&&await S(p,()=>{const t=document.getElementById('omr').innerText;return t.includes('Samlingen')&&t.includes('Juleverksted')&&!t.includes('Samlinga')}));
await S(p,()=>JP.sett('sprak','nn'));await p.waitForTimeout(200);ok('tilbake til nynorsk teiknar Innhald på nytt',await S(p,()=>document.getElementById('omr').innerText.includes('Samlinga')));
await S(p,()=>JP.null());await p.waitForTimeout(200);ok('«Tilbakestill» gir den nye menyen',(await T(p)).replace(/\*/g,'').startsWith('Heim · Innhald · Lister'));
await p.context().close();
// PC: søket står i topplinja, ikkje i menyen
p=await mk({viewport:{width:1280,height:800}},{data,sprak:'nn',meny:'std'});await p.waitForTimeout(700);await S(p,()=>JP.sett('meny','ny'));await p.waitForTimeout(200);
ok('på PC er menyen Heim · Innhald · Lister, og søket står i topplinja',await T(p)==='Heim* · Innhald · Lister'&&await S(p,()=>document.getElementById('b-sok').getClientRects().length>0));
await p.context().close();
// Lenke til brukartestar: ?meny=ny
p=await mk(mob,{data,sprak:'nn',meny:'std',hash:'?meny=ny'});
await p.waitForTimeout(700);ok('lenka ?meny=ny slår på den nye menyen',(await T(p)).startsWith('Heim* · Innhald'));await p.context().close();
// Kransmenyen: dreibar julekrans nederst på midten, med Innhald i midten
p=await mk(mob,{data,sprak:'nn',meny:'krans'});await p.waitForTimeout(800);
const KS=()=>S(p,()=>({vis:getComputedStyle(document.getElementById('krans')).display!=='none',nav:document.getElementById('nav').getClientRects().length>0,kuler:[...document.querySelectorAll('.kr-kule')].map(b=>b.getAttribute('aria-label')).join(','),topp:document.getElementById('kr-navn').textContent,midt:document.querySelector('.kr-midt').textContent,sok:document.getElementById('b-sok').getClientRects().length>0,v:document.body.dataset.v}));
let k=await KS();
ok('Krans: julekransen er menyen på mobil, bunnmenyen er borte og søket ligg i topplinja',k.vis&&!k.nav&&k.sok);
ok('Krans: åtte julekuler med Heim øvst og Innhald i midten: '+k.kuler,k.kuler==='Heim,Nisselinsa,Pakk ned,Finn fram,Samling,Handlelista,Jukeboksen,Juleverkstaden'&&k.topp==='Heim'&&k.midt==='Innhald');
ok('Krans: kransen står midt nedst på skjermen, med midtknappen i sentrum',await S(p,()=>{const r=document.getElementById('krans').getBoundingClientRect(),m=document.querySelector('.kr-midt').getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<1&&Math.abs(m.left+m.width/2-(r.left+r.width/2))<1&&Math.abs(m.top+m.height/2-(r.top+r.height/2))<1&&innerHeight-r.bottom>=10&&innerHeight-r.bottom<=30}));
ok('Krans: kulene er minst 44 px breie',await S(p,()=>[...document.querySelectorAll('.kr-kule')].every(b=>b.getBoundingClientRect().width>=44)));
await p.click('.kr-kule[aria-label=Samling]');await p.waitForTimeout(700);k=await KS();
ok('Krans: trykk på Samling-kula opnar Samlinga og dreier kula opp på toppen',k.v==='samling'&&k.topp==='Samling'&&await S(p,()=>document.querySelector('.kr-kule[aria-label=Samling]').hasAttribute('aria-current')));
{const r=await p.locator('#kr-hjul').boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=r.width*.42;await p.mouse.move(cx+R,cy);await p.mouse.down();for(let i=1;i<=10;i++){const a=i*9*Math.PI/180;await p.mouse.move(cx+R*Math.cos(a),cy+R*Math.sin(a));await p.waitForTimeout(25)}await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(700)}
k=await KS();ok('Krans: dra ein kvart runde dreier kransen to hakk, utan å opne noko: '+k.topp,k.v==='samling'&&k.topp==='Pakk ned');
await p.focus('.kr-kule[aria-label=Heim]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(500);k=await KS();ok('Krans: piltastane dreier kransen',k.topp==='Finn fram');
await S(p,()=>scrollTo(0,300));await p.waitForTimeout(150);await S(p,()=>scrollTo(0,700));await p.waitForTimeout(400);
ok('Krans: når du blar nedover, krympar kransen til berre midtknappen',await S(p,()=>document.getElementById('krans').classList.contains('liten')&&getComputedStyle(document.querySelector('.kr-hjul')).pointerEvents==='none'));
await S(p,()=>scrollTo(0,0));await p.waitForTimeout(400);ok('Krans: og kjem att når du er øvst',await S(p,()=>!document.getElementById('krans').classList.contains('liten')));
await p.click('.kr-midt');await p.waitForTimeout(500);k=await KS();ok('Krans: midtknappen opnar Innhald',k.v==='innhold'&&await S(p,()=>document.querySelector('.kr-midt').hasAttribute('aria-current')));
await p.context().close();
p=await mk(mob,{data,sprak:'nn',meny:'std'});await p.waitForTimeout(600);ok('Krans: kransen syner ikkje med standardmenyen',await S(p,()=>getComputedStyle(document.getElementById('krans')).display==='none'));await p.context().close();
await b.close()})();
