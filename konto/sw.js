// Christ-Mess? som app: henter alltid nyeste versjon fra nettet, og viser siste kjente versjon når nettet er borte.
// Bare egne filer mellomlagres. Innlogging og pynt (Supabase) går alltid rett til nettet.
const LAGER='christ-mess-v1',MAPPER=/^\/(css|js|img|audio)\//;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==LAGER)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range'))return;
  const side=q.mode==='navigate';if(!side&&!MAPPER.test(u.pathname))return;
  e.respondWith((async()=>{try{const s=await fetch(q);if(s.ok&&s.status===200&&s.type==='basic'){const k=s.clone();caches.open(LAGER).then(c=>c.put(side?'/':q,k))}return s}
    catch(f){const c=await caches.match(side?'/':q);if(c)return c;throw f}})())});
