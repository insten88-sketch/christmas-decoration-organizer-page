// Forsiden teller riktig ned til julaften (24. desember)
(async()=>{const{b,mk,ok}=await require('./h.js')(),data=require('./data.js');
const fall=[['2026-12-05T10:00:00','19 dager til julaften'],['2026-12-23T10:00:00','1 dag til julaften'],['2026-12-24T08:00:00','I dag er det julaften'],['2026-12-25T08:00:00','364 dager til julaften'],['2027-11-24T08:00:00','30 dager til julaften']];
for(const[dato,vent]of fall){const p=await mk({},{data,dato});await p.waitForFunction(()=>document.getElementById('when').textContent.length>0);const w=await p.innerText('#when');ok(dato.slice(0,10)+' → «'+w+'»',w.includes(vent));await p.context().close()}
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,200));process.exit(1)})
