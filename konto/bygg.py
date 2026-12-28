# Lager nettversjonen i nett/ av den samme appen som ligger i Claude, pluss innlogging
import os,re,shutil
K=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(K);U=os.path.join(A,'nett')
def les(*p):return open(os.path.join(*p),encoding='utf8').read()
def ed(s,*rs):
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
    return s
for d in('css','img','audio'):shutil.copytree(os.path.join(A,d),os.path.join(U,d),dirs_exist_ok=True)
os.makedirs(os.path.join(U,'js'),exist_ok=True)
for f,t in(('personvern.html','personvern.html'),('manifest.webmanifest','manifest.webmanifest'),('sw.js','sw.js'),('konto.js','js/konto.js'),('hus3d.js','js/hus3d.js'),('konto.css','css/konto.css')):shutil.copy(os.path.join(K,f),os.path.join(U,t))
shutil.copytree(os.path.join(K,'nisser'),os.path.join(U,'img/nisser'),dirs_exist_ok=True)
shutil.copy(os.path.join(A,'js/tilpass.js'),os.path.join(U,'js/tilpass.js'))
shutil.copy(os.path.join(A,'vercel.json'),os.path.join(U,'vercel.json'))
shutil.copy(os.path.join(A,'node_modules/@supabase/supabase-js/dist/umd/supabase.js'),os.path.join(U,'js/supabase.js'))
if not os.path.exists(os.path.join(U,'js/konfig.js')):shutil.copy(os.path.join(K,'konfig.js'),os.path.join(U,'js/konfig.js'))
# Delingsbilde og lenkeforhåndsvisning (Open Graph). Forsidebildet til Claude-versjonen trengs ikke på nettet.
OG='''<meta name="description" content="Hold orden på julepynten: pakk ned, merk eskene og finn alt igjen neste jul.">
<meta property="og:type" content="website"><meta property="og:site_name" content="Christ-Mess?"><meta property="og:title" content="Christ-Mess?"><meta property="og:description" content="Hold orden på julepynten: pakk ned, merk eskene og finn alt igjen neste jul."><meta property="og:url" content="https://julepynten.vercel.app/"><meta property="og:locale" content="nb_NO">
<meta property="og:image" content="https://julepynten.vercel.app/img/merke/delingsbilde-1200x630.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Tommy Tomte jubler under logoen Christ-Mess?"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#f5ecdd"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Christ-Mess?">'''
h=les(A,'index.html');h=re.sub(r'<meta name="claude:search"[^>]*>',lambda m:OG,h);h=ed(h,('<link rel="artifact-thumbnail" href="img/merke/delingsbilde-1200x630.jpg">',''))
h=ed(h,('<link rel="stylesheet" href="css/app.css">','<link rel="stylesheet" href="css/app.css"><link rel="stylesheet" href="css/konto.css">'),('<body data-v="hjem">','<body data-v="hjem" class="ute">\n'+les(K,'inn.html')),
 ('<p class="fot">','<p class="fot"><button class="plain" id="b-kapp" hidden>🏆 Kappleiken</button>'),('aria-label="Lukk menyen">×</button></div>','aria-label="Lukk menyen">×</button></div><button id="b-konto" hidden data-lukk aria-label="Min konto"><b id="b-konto-fig" aria-hidden="true"></b><span id="b-konto-navn">Min konto</span><span class="m-pil" aria-hidden="true">›</span></button>'),('Hjelp fra Tommy Tomte<span class="m-pil" aria-hidden="true">›</span></button>','Hjelp fra Tommy Tomte<span class="m-pil" aria-hidden="true">›</span></button><a class="m-rad" href="/personvern.html" target="_blank" rel="noopener">Personvern<span class="m-pil" aria-hidden="true">›</span></a>'),('<script src="js/app.js"></script>','<script src="js/supabase.js"></script><script src="js/konfig.js"></script><script src="js/hus3d.js"></script><script src="js/konto.js"></script>'),
 ('Bilder sendes til Claude for gjenkjenning og bruker litt av kvoten din. Autoskann sender 3 til 5 bilder i én omgang, ikke selve videoen. Bare det du godkjenner, blir lagret.','Bare det du godkjenner, blir lagret.'),('<p id="idlet"></p>','<p id="idlet">Ta bilde av pynten og skriv hva det er. Automatisk gjenkjenning kommer senere.</p>'))
j=ed(les(A,'js/app.js'),("?'/_blob/'+i.photo:''","?window.claude.bilde(i.photo):''"),("const HOME='https://claude.ai/artifact/73mwoBaTMUZAeb84MJN1qL'","const HOME=location.origin+'/'"),("stream=null,blind=''","stream=null,blind='images_unavailable'"),
 ("'Pek på pynten, så kjenner jeg den igjen'","'Ta bilde av pynten'"),("Pek kameraet på pynten, så kjenner Tommy den igjen og foreslår navn og kategori. Du godkjenner alt før det lagres.","Ta bilde av pynten og gi den navn og kategori. Automatisk gjenkjenning kommer senere."),(", så foreslår jeg navn og kategori.'"," og gi den et navn.'"),("QR-kode: pek på den, så åpner eska seg selv. Tusjkode: ta bilde av den med den røde knappen.","QR-kode: pek på den, så åpner eska seg selv. Tusjkode: skriv den under."))
open(os.path.join(U,'index.html'),'w',encoding='utf8').write(h);open(os.path.join(U,'js/app.js'),'w',encoding='utf8').write(j);print('bygd',U)
