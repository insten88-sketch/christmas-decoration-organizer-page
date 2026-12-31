// Modulregisteret (fase 15): hvert kort én gang, ett område, begge målformer, og alle sider i appen er registrert
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../';let feil=0;const ok=(n,v)=>{console.log(v?'ok  ':'FEIL',n);if(!v)feil++};
const w={};vm.runInNewContext(fs.readFileSync(R+'js/moduler.js','utf8'),{window:w});const M=w.MODULER;
ok('registeret lastes som window.MODULER',!!M&&Array.isArray(M.MOD)&&Array.isArray(M.OMR));
const ids=M.MOD.map(m=>m.id),K=Array.from({length:64},(_,i)=>'K'+String(i+1).padStart(2,'0')),N=Array.from({length:7},(_,i)=>'N0'+(i+1));
ok('K01–K64 og N01–N07 står én gang hver, og ingen andre',ids.length===71&&new Set(ids).size===71&&[...K,...N].every(k=>ids.includes(k)));
ok('sju innholdsområder i fast rekkefølge, pluss fast ramme og felles verktøy',M.OMR.map(o=>o.id).join('')==='PAMUVFNRX'&&M.OMR.filter(o=>o.innhold).length===7&&M.OMR.map(o=>o.nb).slice(0,7).join(' · ')==='Pynt og lager · Plan og gaver · Mat og bakst · Musikk og moro · Verksted · Familie og minner · Nærmiljø');
const O=new Set(M.OMR.map(o=>o.id));ok('hvert kort hører til ett kjent område',M.MOD.every(m=>O.has(m.omr)));
ok('hvert område og hvert kort har navn på bokmål og nynorsk',[...M.OMR,...M.MOD].every(m=>typeof m.nb==='string'&&m.nb.trim()&&typeof m.nn==='string'&&m.nn.trim()));
ok('nynorskformene er ulike der ordet skal bøyes',M.navn('K05','nn')==='Samlinga'&&M.navn('K29','nn')==='Juleverkstad'&&M.navn('K27','nn')==='Jukeboksen og julesongar'&&M.OMR.find(o=>o.id==='A').nn==='Plan og gåver');
ok('status er aktiv, planlagt, pause eller kandidat',M.MOD.every(m=>['aktiv','planlagt','pause','kandidat'].includes(m.status)));
ok('K01–K29 er aktive, K30–K52 planlagt, Engelsk (K47) på pause, K53–K64 kandidater',
 K.slice(0,29).every(k=>M.mod(k).status==='aktiv')&&K.slice(29,52).filter(k=>k!=='K47').every(k=>M.mod(k).status==='planlagt')&&M.mod('K47').status==='pause'&&K.slice(52).every(k=>M.mod(k).status==='kandidat'));
ok('hvem som ser dataene er oppgitt for alle',M.MOD.every(m=>['ingen','privat','hus','delt','apen'].includes(m.data)));
ok('bare Nærmiljø er åpent for alle, og Nærmiljø er alltid åpent',M.MOD.every(m=>(m.data==='apen')===(m.omr==='N')));
ok('nøyaktig kostnadsmodulene K42, K43, K48 og K49 er merket',M.MOD.filter(m=>m.kost).map(m=>m.id).join()==='K42,K43,K48,K49');
// Kortkartet fra syntesen F15-06
const F={P:'K01 K02 K04 K05 K06 K07 K08 K09 K10 K11 K14 K63 K64',A:'K16 K30 K31 K32 K54 K55 K56 K61 N07',M:'K33 K35',U:'K27 K39 K40 K41 K42 K43',V:'K29 K44',F:'K36 K37 K38 K53 K57',N:'K58 K59 K60',
 R:'K15 K18 K19 K20 K21 K22 K23 K24 K26 K45 K46 K47 K52 N01 N02 N04 N06',X:'K03 K12 K13 K17 K25 K28 K34 K48 K49 K50 K51 K62 N03 N05'};
const galt=Object.entries(F).flatMap(([o,l])=>l.split(' ').filter(k=>M.mod(k)?.omr!==o));
ok('hvert kort ligger i området syntesen anbefaler'+(galt.length?' – avvik: '+galt:''),!galt.length&&Object.values(F).join(' ').split(' ').length===71);
ok('handlelista (K12) og matlista (K34) bor på samme side',M.mod('K12').side==='handle'&&M.mod('K34').side==='handle');
// Sidene appen har i dag
const app=fs.readFileSync(R+'js/app.js','utf8'),html=fs.readFileSync(R+'index.html','utf8');
const VW=(app.match(/VW=\[([^\]]*)\]/)||[])[1].match(/'([a-z]+)'/g).map(s=>s.slice(1,-1));
const GO=[...new Set([...(html+app).matchAll(/data-go="([a-z]+)"/g)].map(x=>x[1]))];
const sider=new Set(M.MOD.filter(m=>m.status==='aktiv').map(m=>m.side).filter(Boolean));
ok('alle sidene i appen ('+VW.join(', ')+') har en aktiv modul',VW.length>=8&&VW.every(v=>sider.has(v)));
ok('alle menylenkene (data-go) peker på en registrert side',GO.length>0&&GO.every(g=>sider.has(g)));
ok('ingen modul peker på en side som ikke finnes',M.MOD.every(m=>!m.side||VW.includes(m.side)));
ok('søk på søkeord og begge målformer finner modulen',M.finn('Jukeboksen')[0]?.id==='K27'&&M.finn('qr').some(m=>m.id==='K09')&&M.finn('samlinga')[0]?.id==='K05'&&M.finn('  ').length===0);
ok('hjelperne iOmr og forSide svarer riktig',M.iOmr('N').length===3&&M.forSide('handle').map(m=>m.id).join()==='K11,K12,K34'&&M.mod('K99')===null);
ok('registeret er låst mot endring underveis',Object.isFrozen(M)&&Object.isFrozen(M.MOD)&&Object.isFrozen(M.MOD[0]));
ok('registeret lastes før app.js i index.html',html.indexOf('js/moduler.js')>0&&html.indexOf('js/moduler.js')<html.indexOf('js/app.js'));
if(feil)process.exitCode=1;
