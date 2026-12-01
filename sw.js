/* Service worker: la app funciona sin conexión y se actualiza sola. */
const V='ac-1.16.0';
const BASE=['./','index.html','geo.json','manifest.webmanifest','icono.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k.startsWith('ac-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const SCOPE=new URL(self.registration.scope).pathname;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('Authorization'))return;const u=new URL(r.url);
  if(u.origin===location.origin){if(!u.pathname.startsWith(SCOPE))return;
    if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')){
      e.respondWith(fetch(r.url,{cache:'no-store'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));}return res;}).catch(()=>caches.match('index.html')));return;}
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})));return;}
  if(u.hostname==='cdnjs.cloudflare.com'){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})));}
});
