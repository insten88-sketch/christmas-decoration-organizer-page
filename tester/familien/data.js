// Tomtebo: Tomte-familiens pynt, slik den står 2. juledag (det meste er framme).
// Samme format som tester/data.js. Notatene sier hvem som eier eller har laget tingen.
const d={};let n=0;
const B=(no,code,kat,place,x={})=>d['boxes/b'+no]={no,code,kat,name:'',place,note:'',early:false,closed:true,...x};
const I=(name,room,kat,box,x={})=>d['items/t'+(++n)]={name,room,kat,qty:1,box:box||'',note:'',out:true,lost:false,photo:'',...x};
B(1,'TRE 1','tre','Loftet',{early:true,note:'Åpnes først: stjerna og kulene'});
B(2,'TRE 2','tre','Loftet');
B(3,'NISSE 1','nisse','Loftet',{name:'Bestemors nisser',note:'Skjørt! Silkepapir rundt hver nisse'});
B(4,'LYS 1','lys','Boden',{note:'Bestefar sjekker lysene før de pakkes'});
B(5,'KRYBBE 1','krybbe','Loftet',{name:'Oldefars julekrybbe'});
B(6,'UTE 1','ute','Garasjen');
B(7,'KJØKKEN 1','kjokken','Kjøkkenskapet');
// Juletrepynt
I('Trestjerne','Stue','tre','b1',{note:'Batteri AA'});
I('Røde julekuler','Stue','tre','b1',{qty:24});
I('Rosa julekuler','Stue','tre','b2',{qty:30,note:'Tante kjøpte dem på mellomjulssalget 2025'});
I('Heklede stjerner','Stue','tre','b2',{qty:12,note:'Bestemor heklet dem'});
I('Pepperkakehjerte fra skolen','Stue','tre','b2',{note:'Bror laget det i 3. klasse'});
I('Glitterlenke','Stue','tre','b1',{broken:true});
// Nisser og figurer
I('Nissefar og nissemor','Stue','nisse','b3',{note:'Fra bestemors mor, 1962'});
I('Papirnisse','Gang','nisse','b3',{note:'Bror laget den'});
I('Halmbukk','Gang','nisse','b3');
// Lys
I('Lyslenke ute','Ute','lys','b4',{note:'20 meter',fix:true});
I('Adventsstjerne','Stue','lys','b4',{broken:true,note:'Vinduet mot vegen'});
I('Elektrisk lysestake','Kjøkken','lys','b4');
I('LED-slynge','Søsters rom','lys','b4');
// Resten
I('Julekrybbe i tre','Stue','krybbe','b5',{note:'Oldefar snekret den',out:false});
I('Utelykter','Ute','ute','b6',{qty:2});
I('Pepperkakeboks','Kjøkken','kjokken','b7');
I('Julebordløper','Stue','stoff','');
I('Eukalyptuskrans','Gang','krans','',{note:'Tantes'});
I('Adventskalender med luker','Stue','miks','');
d['shop/s1']={text:'Lyspærer til lyslenka ute'};
d['shop/s2']={text:'Nye esker'};
module.exports=d;
