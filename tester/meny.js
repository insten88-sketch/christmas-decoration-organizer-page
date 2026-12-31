// Ny hovedmeny (fase 15, steg 2): «Som før» er standard. «Ny» er Hjem · Innhold · Lister · Søk, og «Ny med linse» har Nisselinsa i midten.
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');const S=(p,f,a)=>p.evaluate(f,a),T=p=>S(p,()=>[...document.querySelectorAll('#nav button')].filter(b=>b.getClientRects().length).map(b=>b.textContent+(b.hasAttribute('aria-current')?'*':'')).join(' · '));
const mob={viewport:{width:390,height:844},hasTouch:true,isMobile:true};
let p=await mk(mob,{data,sprak:'nn'});await p.waitForTimeout(800);
ok('standard er menyen som før, med søk i topplinja',await T(p)==='Heim* · Pakk ned · Linse · Finn fram · Samling'&&await S(p,()=>!document.documentElement.dataset.meny&&document.getElementById('b-sok').getClientRects().length>0));
await p.click('#b-hm');await p.waitForTimeout(250);
ok('menyen har valget Hovudmeny med Som før markert',await S(p,()=>document.getElementById('hm-ml').textContent==='Hovudmeny'&&[...document.querySelectorAll('#hm-meny button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join()==='Som før*,Ny,Ny med linse'));
await p.click('#hm-meny [data-meny=ny]');await p.waitForTimeout(200);await p.click('#hm-x');await p.waitForTimeout(250);
ok('Ny gir Heim · Innhald · Lister · Søk, og søket forsvinn frå topplinja på mobil',await T(p)==='Heim* · Innhald · Lister · Søk'&&await S(p,()=>document.documentElement.dataset.meny==='ny'&&!document.getElementById('b-sok').getClientRects().length));
ok('knappane nedst er minst 48 px høge og har tekst',await S(p,()=>[...document.querySelectorAll('#nav button')].every(b=>b.getBoundingClientRect().height>=48&&b.querySelector('span').textContent.trim())));
await p.click('#nav [data-go=innhold]');await p.waitForTimeout(400);
const omr=await S(p,()=>[...document.querySelectorAll('#omr h2')].map(h=>h.textContent).join(' · '));
ok('Innhald viser bare områda som har noko i seg: '+omr,omr==='Pynt og lager · Plan og gåver · Musikk og moro · Verkstad');
ok('namna kjem frå registeret i rett målform',await S(p,()=>{const t=document.getElementById('omr').innerText;return['Samlinga','Eskjer','Merkelappar til eskjer','Julesongar','Juleverkstad','Nedteljing og merkedagar'].every(x=>t.includes(x))&&!/lagar|Juleverksted/.test(t)}));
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
await S(p,()=>JP.null());await p.waitForTimeout(200);ok('«Tilbakestill» gir menyen som før',(await T(p)).startsWith('Heim · Pakk ned · Linse'));
await p.context().close();
// PC: søket står i topplinja, ikkje i menyen
p=await mk({viewport:{width:1280,height:800}},{data,sprak:'nn'});await p.waitForTimeout(700);await S(p,()=>JP.sett('meny','ny'));await p.waitForTimeout(200);
ok('på PC er menyen Heim · Innhald · Lister, og søket står i topplinja',await T(p)==='Heim* · Innhald · Lister'&&await S(p,()=>document.getElementById('b-sok').getClientRects().length>0));
await p.context().close();
// Lenke til brukartestar: ?meny=ny
p=await mk(mob,{data,sprak:'nn',hash:'?meny=ny'});
await p.waitForTimeout(700);ok('lenka ?meny=ny slår på den nye menyen',(await T(p)).startsWith('Heim* · Innhald'));await p.context().close();
await b.close()})();
