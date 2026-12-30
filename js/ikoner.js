// Ikonpakke for rom, lagringsplasser og esketyper. Samme strek som menyikonene: 24×24, rund strek, ingen fyll.
var IK={
 rom:{
  'Stue':'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12.5a1.5 1.5 0 0 1 3 0V15h12v-2.5a1.5 1.5 0 0 1 3 0V18H3z"/><path d="M5 18v2M19 18v2"/>',
  'Kjøkken':'<path d="M5 10h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M3 10h2M19 10h2M9.5 7c0-1.2 1-1.3 1-2.5M13.5 7c0-1.2 1-1.3 1-2.5"/>',
  'Spisestue':'<circle cx="12.5" cy="12" r="4.5"/><path d="M4 4v4.5a1.5 1.5 0 0 0 3 0V4M5.5 10v10M20.5 4c-1.4.8-2 3-2 6h2v10"/>',
  'Gang':'<path d="M7 21V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V21M4 21h16M14 12.5h.01"/>',
  'Soverom':'<path d="M3 5v14M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-8v6M5.5 12h2"/>',
  'Barnerom':'<circle cx="12" cy="13.5" r="6"/><circle cx="7" cy="7.5" r="2"/><circle cx="17" cy="7.5" r="2"/><path d="M10.5 12.5h.01M13.5 12.5h.01M11 16c.6.5 1.4.5 2 0"/>',
  'Bad':'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M6 12V6.5a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
  'Kontor':'<path d="M4 4h16v11H4zM9 20h6M12 15v5"/>',
  'Veranda':'<path d="M3 12h18M5 12v8M9.5 12v8M14.5 12v8M19 12v8M3 20h18M12 12V8M12 8c0-2.2 1.6-3.5 3.5-3.5 0 2.2-1.6 3.5-3.5 3.5zM12 9c0-1.8-1.3-3-3-3 0 1.8 1.3 3 3 3z"/>',
  'Ute':'<path d="M12 3l5 6h-2.5l3.5 4.5h-2.5L19 18H5l3.5-4.5H6L9.5 9H7zM12 18v3"/>',
  'Annet':'<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M9.5 15h.01M12 15h.01M14.5 15h.01"/>'
 },
 plass:{
  loft:'<path d="M3 19L12 5l9 14zM9.5 14.5h5V19h-5z"/>',
  kjeller:'<path d="M3 7h4v4h4v4h4v4h6M17 4v6M14.5 7.5L17 10l2.5-2.5"/>',
  bod:'<path d="M4 20V10l8-6 8 6v10zM9 20v-6h6v6M9 14l6 6M15 14l-6 6"/>',
  garasje:'<path d="M3 20V10l9-6 9 6v10M6 20v-8h12v8M6 15h12M6 18h12"/>',
  skap:'<path d="M5 3h14v16H5zM12 3v16M10 10v2M14 10v2M6.5 19v2M17.5 19v2"/>',
  trapp:'<path d="M3 21h18M3 21v-4h4v-4h4V9h4V5h6v16"/>',
  seng:'<path d="M3 4v11M3 11h18v4M21 15V9.5a2 2 0 0 0-2-2h-8V11M7 18h10v3H7z"/>',
  hylle:'<path d="M4 3v18M20 3v18M4 9h16M4 15h16M4 21h16M7 9V6h3v3M13 15v-4h3v4"/>',
  uthus:'<path d="M3 21V10l4-5h10l4 5v11zM3 10h18M9 21v-6h6v6"/>',
  annet:'<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>'
 },
 eske:{
  plast:'<path d="M3 7h18v3H3zM4.5 10l1.2 10h12.6l1.2-10M10 13.5h4"/>',
  papp:'<path d="M3 7.5L12 4l9 3.5v10L12 21l-9-3.5zM3 7.5l9 3.5 9-3.5M12 11v10M7.5 5.8l9 3.5"/>',
  seng:'<path d="M2 8.5h20v8H2zM2 11.5h20M9 14h6"/><circle cx="6" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',
  kurv:'<path d="M4 10h16l-1.5 10h-13zM7 10c0-4 2.2-6 5-6s5 2 5 6M5.5 14h13M6 17h12M12 10v10"/>',
  orig:'<path d="M4 4h16v16H4zM7.5 7h9v9h-9z"/><circle cx="12" cy="12.2" r="2.2"/><path d="M12 10V8.8"/>',
  annet:'<path d="M7 8h10l2 12H5zM9 8V6.5a3 3 0 0 1 6 0V8"/>'
 }
};
// Esketyper med navn og vanlige størrelser i cm (lengde, bredde, høyde). Størrelsene er bare utgangspunkt, alle mål kan endres.
var ESKER=[
 ['plast','Plastboks',[['Liten',[40,30,20]],['Middels',[60,40,30]],['Stor',[80,50,40]]]],
 ['papp','Pappeske',[['Liten',[40,30,30]],['Middels',[50,40,40]],['Stor',[60,40,50]]]],
 ['seng','Rulleboks under senga',[['Lav',[80,50,15]],['Middels',[90,50,18]],['Høy',[100,60,22]]]],
 ['kurv','Kurv',[['Liten',[30,20,15]],['Middels',[40,30,25]],['Stor',[50,40,30]]]],
 ['orig','Egen emballasje',[]],
 ['annet','Annen',[]]
];
// Lagringsplassen gjenkjennes på ord i det dere skriver, f.eks. «loftet, til venstre for luka».
var PLASS_ORD=[[/loft/,'loft'],[/kjeller/,'kjeller'],[/bod|\bbua\b|\bbu\b/,'bod'],[/garasj/,'garasje'],[/sk[aå]p|garderob/,'skap'],[/trapp/,'trapp'],[/seng/,'seng'],[/hyll|reol/,'hylle'],[/uthus|stabbur|låve|fjøs|anneks/,'uthus']];
function ikSvg(p,k){return'<svg class="ik'+(k?' '+k:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
function ikRom(r){return ikSvg(IK.rom[r]||IK.rom.Annet,'ik-rom')}
function plassAv(t){t=String(t||'').toLowerCase();for(const[r,k]of PLASS_ORD)if(r.test(t))return k;return'annet'}
function ikPlass(t){return ikSvg(IK.plass[plassAv(t)],'ik-plass')}
function ikEske(t){return ikSvg(IK.eske[t]||IK.eske.annet,'ik-eske')}
