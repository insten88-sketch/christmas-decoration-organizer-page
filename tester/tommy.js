// Tommy Tomte: dukker opp, snakker, bytter replikk, gjemmer seg i dialoger, respekterer rolig modus
(async()=>{const{b,mk,ok,o}=await require('./h.js')(),data=require('./data.js');const S=(p,f)=>p.evaluate(f);
const txt=p=>p.innerText('#tbt');
let p=await mk({},{tommy:true,data});
await p.waitForSelector('#tommy:not(.vekk)',{timeout:8000});ok('Tommy kommer fram når siden er klar',true);
await p.waitForFunction(()=>{const e=document.getElementById('tbub');return e&&!e.hidden&&/Tommy/.test(e.textContent)});ok('hilser når han dukker opp',true);
await p.click('#tbub');ok('boblen lukkes når man trykker på den',await p.isHidden('#tbub'));
await p.click('#tknapp');await p.waitForSelector('#tbub:visible');const t1=await txt(p);ok('trykk gir en replikk',t1.length>0);
await p.click('#tknapp');await p.waitForFunction(a=>{const e=document.getElementById('tbt');return e.textContent&&e.textContent!==a},t1);ok('nytt trykk gir ny replikk',(await txt(p))!==t1);
await p.screenshot({path:o+'tommy.png'});
await p.click('#nav [data-lens]');await p.waitForSelector('#lens[open]');await p.waitForFunction(()=>document.getElementById('tommy').classList.contains('vekk'));ok('gjemmer seg når linsa er åpen',true);
await p.click('#lclose');await p.waitForFunction(()=>!document.getElementById('tommy').classList.contains('vekk'));ok('kommer tilbake når dialogen lukkes',true);
// slipper klikk gjennom overalt unntatt på selve figuren/boblen
let m=await mk({viewport:{width:375,height:740},hasTouch:true,isMobile:true},{tommy:true,data});await m.waitForSelector('#tommy:not(.vekk)');
const pe=await S(m,()=>getComputedStyle(document.getElementById('tommy')).pointerEvents),peb=await S(m,()=>getComputedStyle(document.getElementById('tknapp')).pointerEvents);
ok('står ikke i veien for knappene bak seg',pe==='none'&&peb==='auto');
// rolig modus: ingen animasjon, men han svarer fortsatt
let r=await mk({reducedMotion:'reduce'},{tommy:true,data});await r.waitForSelector('#tommy:not(.vekk)');await r.click('#tknapp');await r.waitForSelector('#tbub:visible');ok('rolig modus: svarer uten animasjon',(await r.innerText('#tbt')).length>0);
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,300));process.exit(1)})
