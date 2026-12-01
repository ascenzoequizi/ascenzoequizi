// Lets Nim-Gir install to a home screen and open offline. The page always tries the network first,
// so a new version on GitHub shows up straight away. Pictures in img/ never change (new art gets a new
// file name), so they come straight from the cache after the first visit.
const CACHE='nimgir-v41';
const IMG='nimgir-img';
const FILES=['./','index.html','config.js','manifest.webmanifest','favicon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==IMG).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(u.pathname.indexOf('/img/')>=0){
    e.respondWith(caches.open(IMG).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok) c.put(e.request,res.clone());return res;}))));
    return;
  }
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
